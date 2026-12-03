const scheduledEditionLimit = 70;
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

async function publishScheduledStories(bucket, payload, imported, sourceReport = false) {
  const { day, stories } = payload;
  const articles = await normalizeDrafts(stories, day, imported);
  if (!articles?.length || !articles.every((article, i) => {
    const story = stories[i];
    return validStoryBody(article.body) && [article.title, article.summary, article.why].every(pair => containsTelugu(pair[1]))
      && typeof story.featured === 'boolean' && (sourceReport || boundedText(story.verificationNote, 700))
      && (!story.location || (article.cat === 1 && article.location));
  })) return automationError(sourceReport ? 'Send up to five complete bilingual reports with source links.'
    : 'Send up to five complete bilingual, source-checked stories with photos.', 400);

  const photos = sourceReport ? [] : await Promise.all(stories.map(story => scheduledStoryPhoto(bucket, story.photo)));
  if (!sourceReport && photos.includes(null)) return automationError('Every story needs an uploaded photo, bilingual caption, and photo credit and license links.', 400);

  return editArticles(bucket, rows => {
    const existing = new Map(rows.map(article => [article.id, article]));
    const usedFiles = new Set(rows.flatMap(article => article.photo?.file ? [article.photo.file] : []));
    const usedOriginals = new Set([...rows.flatMap(article => article.photo ? [article.photo] : []),
      ...Object.values(regionalPhotos)].filter(photo => photo.sourceUrl).map(photo => canonicalSource(photo.sourceUrl)));
    let count = rows.filter(article => article.scheduledEdition === day).length;
    const published = [];
    const alreadyPublished = [];
    const skipped = [];
    for (const [i, article] of articles.entries()) {
      const prior = existing.get(article.id);
      const photo = photos[i];
      const original = photo && canonicalSource(photo.sourceUrl);
      const photoReused = photo && (usedFiles.has(photo.file) || usedOriginals.has(original));
      if (prior?.scheduledEdition === day && prior.status === 'published') {
        alreadyPublished.push(article.id);
      } else if (prior || count >= scheduledEditionLimit || photoReused) {
        const reason = prior ? 'existing-story' : count >= scheduledEditionLimit ? 'edition-full' : 'photo-already-used';
        skipped.push({ id: article.id, reason });
      } else {
        const { featured, verificationNote } = stories[i];
        Object.assign(article, {
          status: 'published', publishedOn: day, scheduledEdition: day,
          publication: isRegional(article) ? 'regional' : 'homepage', featured,
          ...(sourceReport ? { sourceReport: true } : {
            photo, verification: { by: 'automation', note: verificationNote.trim(), checkedAt: new Date().toISOString() },
          }),
        });
        rows.unshift(article);
        existing.set(article.id, article);
        if (photo) {
          usedFiles.add(photo.file);
          usedOriginals.add(original);
        }
        published.push({ id: article.id, cat: article.cat, url: isRegional(article) ? `/ap-ts/${article.id}` : `/#${article.id}` });
        count++;
      }
    }
    return { published, alreadyPublished, skipped, remaining: scheduledEditionLimit - count };
  });
}
