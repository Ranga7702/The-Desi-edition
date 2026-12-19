const newsPhotoLimit = 650 * 1024;
const newsPhotoKey = /^[a-f0-9]{64}$/;
const newsPhotoObject = key => `news-photos/${key}.jpg`;

function jpegDimensions(data) {
  if (data[0] !== 0xff || data[1] !== 0xd8 || data.at(-2) !== 0xff || data.at(-1) !== 0xd9) return null;
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
  let offset = 2;
  while (offset + 3 < data.length && data[offset++] === 0xff) {
    while (data[offset] === 0xff) offset++;
    const marker = data[offset++];
    if (marker === 0xda || marker === 0xd9 || offset + 2 > data.length) return null;
    const length = view.getUint16(offset);
    if (length < 2 || offset + length > data.length) return null;
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      if (length < 8) return null;
      return { height: view.getUint16(offset + 3), width: view.getUint16(offset + 5) };
    }
    offset += length;
  }
  return null;
}

async function uploadNewsPhoto(request, bucket) {
  if (request.method !== 'PUT') return automationError('Use PUT to upload a story photo.', 405);
  if (request.headers.get('Origin') || request.headers.get('Content-Type') !== 'image/jpeg' || !request.body) {
    return automationError('Upload a JPEG from the scheduled editorial service.', 400);
  }
  const reader = request.body.getReader();
  const buffer = new Uint8Array(newsPhotoLimit);
  let length = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    if (length + value.length > buffer.length) {
      await reader.cancel();
      return automationError('Keep the JPEG under 650 KiB.', 413);
    }
    buffer.set(value, length);
    length += value.length;
  }
  const photo = buffer.subarray(0, length);
  const dimensions = jpegDimensions(photo);
  if (!dimensions || dimensions.width < 800 || dimensions.height < 420
    || dimensions.width > 2400 || dimensions.height > 2400) {
    return automationError('Use a JPEG between 800–2400 pixels wide and 420–2400 pixels high.', 400);
  }
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', photo));
  const key = Array.from(hash, byte => byte.toString(16).padStart(2, '0')).join('');
  await bucket.put(newsPhotoObject(key), photo, {
    onlyIf: { etagDoesNotMatch: '*' },
    customMetadata: { width: String(dimensions.width), height: String(dimensions.height) },
  });
  return json({ key, ...dimensions });
}

async function serveNewsPhoto(path, bucket, head) {
  const key = /^\/news-photo\/([a-f0-9]{64})\.jpg$/.exec(path)?.[1];
  if (!key || !bucket) return new Response(null, { status: 404 });
  const photo = await (head ? bucket.head(newsPhotoObject(key)) : bucket.get(newsPhotoObject(key)));
  if (!photo) return new Response(null, { status: 404 });
  return new Response(head ? null : photo.body, { headers: {
    'Content-Type': 'image/jpeg', 'Content-Length': String(photo.size), ETag: photo.httpEtag,
    'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff',
  } });
}

const containsTelugu = value => /[\u0c00-\u0c7f]/u.test(value);
const discoveryPublisher = /(^|\.)(indiatimes\.com|thehindu\.com|hindustantimes\.com|indianexpress\.com|financialexpress\.com|newindianexpress\.com|tribuneindia\.com|freepressjournal\.in|mid-day\.com)$/i;

function publicNewsCitation(href) {
  return sourceLink(href) && !discoveryPublisher.test(new URL(href).hostname.replace(/\.$/, ''));
}

async function scheduledStoryPhoto(bucket, photo) {
  if (typeof photo?.key !== 'string' || !newsPhotoKey.test(photo.key)
    || !['event', 'file', 'illustrative'].includes(photo.kind)
    || !validBilingualText(photo.description, 320) || !containsTelugu(photo.description[1])
    || !boundedText(photo.author, 180) || !sourceLink(photo.sourceUrl)
    || !boundedText(photo.license, 180) || !sourceLink(photo.licenseUrl)) return null;
  const stored = await bucket.head(newsPhotoObject(photo.key));
  if (!stored) return null;
  return {
    file: `news-photo/${photo.key}.jpg`, width: Number(stored.customMetadata.width),
    height: Number(stored.customMetadata.height), description: photo.description.map(value => value.trim()),
    author: photo.author.trim(), sourceUrl: photo.sourceUrl, license: photo.license.trim(), licenseUrl: photo.licenseUrl,
    kind: photo.kind, illustrative: photo.kind === 'illustrative',
  };
}

async function publishScheduledStories(env, payload, imported, sourceReport = false) {
  if (!env.DB) return automationError('Publication storage is unavailable.', 503);
  const { day, stories } = payload;
  const now = currentNewsHour();
  const hourly = !sourceReport || payload.hour !== undefined;
  const releaseTogether = sourceReport && !hourly && payload.releaseTogether === true;
  const batchLimit = releaseTogether ? 35 : 5;
  const hour = hourly ? (payload.hour ?? now) : null;
  if (hourly && (!Number.isInteger(hour) || hour < now - 1 || hour > now)) {
    return automationError('Use the hour returned by the publication status endpoint.', 400);
  }
  const articles = await normalizeDrafts(stories, day, imported, batchLimit);
  if (!articles?.length || !articles.every((article, i) => {
    const story = stories[i];
    return validStoryBody(article.body) && [article.title, article.summary, article.why].every(pair => containsTelugu(pair[1]))
      && typeof story.featured === 'boolean' && (sourceReport || boundedText(story.verificationNote, 700))
      && (!story.location || (article.cat === 1 && article.location));
  })) return automationError(releaseTogether ? `Send up to ${batchLimit} complete bilingual reports with source links.`
    : sourceReport ? 'Send up to five complete bilingual reports with source links.'
    : 'Send up to five complete bilingual, source-checked stories with photos.', 400);

  if (!sourceReport && articles.some(article => article.sources.some(([, href]) => !publicNewsCitation(href)))) {
    return automationError('Use public citations outside the ten discovery publishers.', 400);
  }

  const photos = await Promise.all(stories.map(story =>
    sourceReport && story.photo === undefined ? undefined : scheduledStoryPhoto(env.BUCKET, story.photo)));
  if (photos.includes(null)) return automationError('Supply a valid uploaded JPEG, bilingual caption, and photo credit and license links.', 400);

  const legacy = await readObject(env.BUCKET, AUTOMATION_ARTICLES) ?? [];
  const existing = new Map(legacy.map(article => [article.id, article]));
  const usedFiles = new Set(legacy.flatMap(article => article.photo?.file ? [article.photo.file] : []));
  const usedOriginals = new Set([...legacy.flatMap(article => article.photo ? [article.photo] : []),
    ...Object.values(regionalPhotos)].filter(photo => photo.sourceUrl).map(photo => canonicalSource(photo.sourceUrl)));
  const published = [];
  const alreadyPublished = [];
  const skipped = [];
  const pending = [];
  const publishedAt = Date.now();
  for (const [i, article] of articles.entries()) {
    const { id } = article;
    const prior = existing.get(id);
    const photo = photos[i];
    const original = photo ? canonicalSource(photo.sourceUrl) : null;
    if (prior?.scheduledEdition === day && prior.status === 'published') {
      alreadyPublished.push(id);
    } else if (prior || (photo && (usedFiles.has(photo.file) || usedOriginals.has(original)))) {
      skipped.push({ id, reason: prior ? 'existing-story' : 'photo-already-used' });
    } else {
      const { featured, verificationNote } = stories[i];
      Object.assign(article, {
        status: 'published', publishedOn: day, scheduledEdition: day,
        publication: isRegional(article) ? 'regional' : 'homepage', featured,
        ...(photo && { photo }),
        ...(sourceReport ? { sourceReport: true } : {
          verification: { by: 'automation', note: verificationNote.trim(), checkedAt: new Date(publishedAt).toISOString() },
        }),
      });
      pending.push({ article, original });
    }
  }
  const scope = hourly ? 'run_hour = ?' : 'edition_day = ? AND run_hour IS NULL';
  const slot = hourly ? hour : day;
  const legacySourceCount = hourly ? 0 : legacy.filter(article => article.sourceReport && article.scheduledEdition === day).length;
  const editionLimit = releaseTogether ? 105 : 70;
  const limit = hourly ? hourlyStoryLimit : Math.max(0, editionLimit - legacySourceCount);
  const countSql = `SELECT count(*) AS total FROM scheduled_news WHERE ${scope}`;
  if (releaseTogether) {
    const records = pending.map(({ article, original }) => ({
      id: article.id, category: article.cat, photoFile: article.photo?.file ?? null,
      photoOriginal: original, article: JSON.stringify(article),
    }));
    if (records.length !== articles.length || new Set(records.map(record => record.id)).size !== records.length) {
      return automationError('Each report in the edition release must be new and have its own source link.', 409);
    }
    // A single insert keeps the whole batch private if any report conflicts or the edition is full.
    const statement = env.DB.prepare(`WITH edition_batch AS (
      SELECT value->>'id' AS id, value->>'category' AS category, value->>'photoFile' AS photo_file,
        value->>'photoOriginal' AS photo_original, value->>'article' AS article FROM json_each(?)
      )
      INSERT INTO scheduled_news (id, category, edition_day, run_hour, published_at, photo_file, photo_original, article)
      SELECT id, category, ?, NULL, ?, photo_file, photo_original, article FROM edition_batch
      WHERE (${countSql}) <= ?
        AND NOT EXISTS (SELECT 1 FROM scheduled_news existing JOIN edition_batch draft ON existing.id = draft.id)
      RETURNING id`).bind(JSON.stringify(records), day, publishedAt, day, limit - records.length);
    const [{ results }, tally] = await env.DB.batch([statement, env.DB.prepare(countSql).bind(day)]);
    if (results.length !== articles.length) {
      return automationError('The edition release needs space for every report and must not contain published stories.', 409);
    }
    return json({
      published: articles.map(({ id, cat }) => ({ id, cat, url: isRegional({ cat }) ? `/ap-ts/${id}` : `/#${id}` })),
      alreadyPublished, skipped, hour, remaining: limit - tally.results[0].total,
    });
  }
  const insert = env.DB.prepare(`INSERT OR IGNORE INTO scheduled_news
    (id, category, edition_day, run_hour, published_at, photo_file, photo_original, article)
    SELECT ?, ?, ?, ?, ?, ?, ?, ? WHERE (${countSql}) < ? RETURNING id`);
  const countForSlot = env.DB.prepare(countSql).bind(slot);
  const results = await env.DB.batch([...pending.map(({ article, original }) => insert.bind(
    article.id, article.cat, day, hour, publishedAt, article.photo?.file ?? null, original, JSON.stringify(article), slot, limit,
  )), countForSlot]);
  const count = results.pop().results[0].total;
  const processed = new Set();
  for (const [i, { article }] of pending.entries()) {
    const { id, cat } = article;
    if (results[i].results.length) {
      published.push({ id, cat, url: isRegional(article) ? `/ap-ts/${id}` : `/#${id}` });
      processed.add(id);
      continue;
    }
    const prior = await env.DB.prepare('SELECT edition_day, visible FROM scheduled_news WHERE id = ?').bind(id).first();
    if (prior?.edition_day === day && prior.visible && !processed.has(id)) alreadyPublished.push(id);
    else if (!processed.has(id)) skipped.push({ id, reason: prior ? 'existing-story'
      : count >= limit ? (hourly ? 'hour-full' : 'edition-full') : 'photo-already-used' });
    processed.add(id);
  }
  return json({ published, alreadyPublished, skipped, hour, remaining: limit - count });
}
