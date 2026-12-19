const AUTOMATION_SETTINGS = 'automation/settings.json';
const AUTOMATION_ARTICLES = 'automation/stories.json';
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();
const editionDay = (date = new Date()) => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(date);
const dayKey = day => 'automation/imports/' + day + '.json';
const automationError = (error, status) => json({ error }, status);
const base64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const bytes = text => Uint8Array.from(atob(text), char => char.charCodeAt(0));

async function automationKey(env) {
  if (!env.DESI_AUTOMATION_KEY) throw new Error('Missing encryption key');
  return crypto.subtle.importKey('raw', bytes(env.DESI_AUTOMATION_KEY), 'AES-GCM', false, ['encrypt', 'decrypt']);
}

async function encryptXToken(token, env) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await automationKey(env);
  const ciphertext = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, textEncoder.encode(token));
  return { iv: base64(iv), ciphertext: base64(ciphertext) };
}

async function decryptXToken(settings, env) {
  const key = await automationKey(env);
  const result = await crypto.subtle.decrypt({
    name: 'AES-GCM', iv: bytes(settings.iv),
  }, key, bytes(settings.ciphertext));
  return textDecoder.decode(result);
}

async function readObject(bucket, name) {
  const item = await bucket.get(name);
  return item ? item.json() : null;
}

function writeObject(bucket, name, data, previous) {
  const options = previous === undefined ? undefined : {
    onlyIf: previous ? { etagMatches: previous.etag } : { etagDoesNotMatch: '*' },
  };
  return bucket.put(name, JSON.stringify(data), options);
}

async function editArticles(bucket, edit) {
  for (let i = 0; i < 4; i++) {
    const previous = await bucket.get(AUTOMATION_ARTICLES);
    const stories = previous ? await previous.json() : [];
    const result = edit(stories);
    if (result instanceof Response) return result;
    if (await writeObject(bucket, AUTOMATION_ARTICLES, stories, previous)) return json(result);
  }
  return automationError('The review queue changed. Try again.', 409);
}

function independentSource(href) {
  if (!sourceLink(href)) return false;
  const host = new URL(href).hostname.toLowerCase();
  return !/(^|\.)(x\.com|twitter\.com|t\.co|facebook\.com|instagram\.com|threads\.net)$/.test(host);
}

function canonicalSource(href) {
  const url = new URL(href);
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (/^utm_|^(fbclid|gclid)$/i.test(key)) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  return url.toString();
}

async function articleKey(href) {
  const hash = await crypto.subtle.digest('SHA-256', textEncoder.encode(canonicalSource(href)));
  return 'x-' + [...new Uint8Array(hash)].slice(0, 16).map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function validBilingualText(value, limit) {
  return Array.isArray(value) && value.length === 2 && value.every(entry => boundedText(entry, limit));
}

const isRegional = article => article.cat === 2 || article.cat === 3;

function validStoryBody(body) {
  return Array.isArray(body) && body.length === 2 && body.every(paragraphs =>
    Array.isArray(paragraphs) && paragraphs.length >= 3 && paragraphs.length <= 7
    && paragraphs.every(paragraph => boundedText(paragraph, 1400))
    && paragraphs.join('\n').length <= 4400)
    && body[0].every(paragraph => /[a-z]/i.test(paragraph))
    && body[1].every(paragraph => /[\u0c00-\u0c7f]/u.test(paragraph));
}

async function normalizeDrafts(items, day, imported) {
  if (!Array.isArray(items) || items.length > 5) return null;
  const knownPostUrls = new Set((imported?.posts ?? []).map(post => post.url));
  const output = [];
  for (const item of items) {
    const xPosts = item?.xPosts ?? [];
    if (!Number.isInteger(item?.cat) || item.cat < 0 || item.cat > 3
      || !validBilingualText(item.title, 240) || !validBilingualText(item.summary, 900)
      || !validBilingualText(item.why, 600) || !Array.isArray(item.sources)
      || item.sources.length < 1 || item.sources.length > 5
      || !item.sources.every(source => Array.isArray(source) && source.length === 2
        && boundedText(source[0], 120) && independentSource(source[1]))
      || (item.body !== undefined && !validStoryBody(item.body))
      || !Array.isArray(xPosts) || xPosts.length > 20
      || !xPosts.every(href => knownPostUrls.has(href))) return null;
    output.push({
      id: await articleKey(item.sources[0][1]), cat: item.cat,
      title: item.title.map(text => text.trim()),
      summary: item.summary.map(text => text.trim()),
      why: item.why.map(text => text.trim()),
      ...(item.body && { body: item.body.map(paragraphs => paragraphs.map(text => text.trim())) }),
      sources: item.sources.map(([name, href]) => [name.trim(), canonicalSource(href)]),
      xPosts: [...new Set(xPosts)], status: 'review', createdOn: day,
      location: item.cat === 1 ? storyLocation(item.location) : null,
    });
  }
  return output;
}

async function importDailyPosts(env) {
  const bucket = env.BUCKET;
  const settings = await readObject(bucket, AUTOMATION_SETTINGS);
  if (!settings?.accounts?.length) {
    return automationError('Save the X token and accounts in Editorial Desk → Daily X automation.', 409);
  }
  const day = editionDay();
  const key = dayKey(day);
  const previous = await bucket.get(key);
  const prior = previous ? await previous.json() : null;
  if (prior?.status === 'imported') return json(prior);
  if (prior?.status === 'running' && Date.now() - prior.startedAt < 120000) {
    return automationError('An import is already running. Try again in two minutes.', 409);
  }

  let token;
  try {
    token = env.X_BEARER_TOKEN?.trim() || await decryptXToken(settings, env);
  } catch {
    return automationError('Save a new X token in the Editorial Desk.', 409);
  }
  const claim = await writeObject(bucket, key, { day, status: 'running', startedAt: Date.now() }, previous);
  if (!claim) return automationError('An import is already running. Try again in two minutes.', 409);
  const since = new Date(Date.now() - 27 * 3600 * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z');
  const result = await searchXPosts(token, settings.accounts, since);
  if (result instanceof Response) {
    const problem = await result.clone().json();
    await writeObject(bucket, key, { day, status: 'failed', error: problem.error }, claim);
    return result;
  }
  const imported = { day, status: 'imported', posts: result.posts };
  if (!await writeObject(bucket, key, imported, claim)) return automationError('The import has changed. Retry.', 409);
  return json(imported);
}

function validServiceProof(request, env) {
  const provided = request.headers.get('X-Desi-Editorial-Key');
  const expected = env.DESI_EDITOR_SERVICE_PROOF;
  if (!provided || !expected || provided.length !== 64 || expected.length !== 64) return false;
  let mismatch = 0;
  for (let i = 0; i < expected.length; i++) mismatch |= provided.charCodeAt(i) ^ expected.charCodeAt(i);
  return mismatch === 0;
}

async function automationApi(request, url, env) {
  if (!validServiceProof(request, env)) return automationError('Editorial service access is required.', 403);
  if (!env.BUCKET) return automationError('Automation storage is unavailable.', 503);
  const path = url.pathname.slice('/api/automation/'.length);
  if (path === 'verification') return verifyDrafts(request, env);
  if (path === 'photo') return uploadNewsPhoto(request, env.BUCKET);
  if (path === 'publication-status' && request.method === 'GET') {
    return env.DB ? json(await hourlyPublicationStatus(env)) : automationError('Publication storage is unavailable.', 503);
  }
  if (path === 'publication-attempt') return recordPublicationAttempt(request, env);
  if (path === 'drafts' && request.method === 'GET') {
    const [indexed, legacy] = await Promise.all([
      indexedStories(env.DB, [0, 1, 2, 3], 60), readObject(env.BUCKET, AUTOMATION_ARTICLES),
    ]);
    const summary = ({ id, title, status }) => ({ id, title, status });
    return json({ day: editionDay(), stories: [...indexed.map(summary), ...(legacy ?? []).slice(0, 60).map(summary)] });
  }
  if (request.method !== 'POST') return automationError('Use POST to update the editorial queue.', 405);
  if (request.headers.get('Origin') || !isJsonRequest(request)) {
    return automationError('Use the scheduled editorial service.', 403);
  }
  if (path === 'import') return importDailyPosts(env);
  const sourceReport = path === 'publish-source-reports';
  if (path !== 'drafts' && path !== 'publish' && !sourceReport) return automationError('Automation route not found.', 404);

  let payload;
  try {
    payload = await readSmallJson(request, 196608);
  } catch {
    return automationError('Send a valid draft batch.', 400);
  }
  if ((path === 'publish' || sourceReport) && Number.isSafeInteger(payload?.hour)) {
    const hour = currentNewsHour();
    if (payload.hour < hour - 1 || payload.hour > hour || payload.day !== editionDay(new Date(payload.hour * 3600000))) {
      return automationError('Use the edition date and hour returned for this run.', 400);
    }
  } else if (payload?.day !== editionDay()) return automationError('Use today’s edition date.', 400);
  const imported = await readObject(env.BUCKET, dayKey(payload.day));
  if (path === 'publish' || sourceReport) return publishScheduledStories(env, payload, imported, sourceReport);
  const articles = await normalizeDrafts(payload.drafts, payload.day, imported);
  if (!articles) return automationError('Supply bilingual drafts with reliable fact sources and any X leads used.', 400);
  const indexed = await findIndexedStories(env.DB, articles.map(article => article.id));
  return editArticles(env.BUCKET, rows => {
    const inserted = [];
    const seen = new Set([...indexed.keys(), ...rows.map(row => row.id)]);
    for (const article of articles) {
      if (seen.has(article.id)) continue;
      rows.unshift(article);
      seen.add(article.id);
      inserted.push(article.id);
    }
    return { inserted, received: articles.length };
  });
}

function isJsonRequest(request) {
  return /^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') ?? '');
}

async function editorAutomation(request, url, env) {
  const bucket = env.BUCKET;
  if (!bucket || !env.DESI_AUTOMATION_KEY) return automationError('Automation setup is unavailable.', 503);
  const settings = await readObject(bucket, AUTOMATION_SETTINGS);
  if (request.method === 'GET') {
    const run = await readObject(bucket, dayKey(editionDay()));
    return json({
      configured: Boolean(settings?.accounts?.length),
      accounts: settings?.accounts ?? [],
      run: run ? { status: run.status, count: run.posts?.length ?? 0, error: run.error } : null,
    });
  }
  if (request.method !== 'POST') return automationError('Use POST to update automation.', 405);
  if (request.headers.get('Origin') !== url.origin || !isJsonRequest(request)) {
    return automationError('Submit requests from the Editorial Desk.', 403);
  }
  let payload;
  try {
    payload = await readSmallJson(request, 4096);
  } catch {
    return automationError('The request is invalid or too large.', 400);
  }
  if (payload?.action === 'save-settings') {
    const accounts = parseXAccounts(payload.accounts);
    const token = typeof payload.token === 'string' ? payload.token.trim() : '';
    if (!accounts) return automationError('Enter 1–10 public X handles.', 400);
    if ((token && !isXToken(token)) || (!token && !settings?.ciphertext && !env.X_BEARER_TOKEN)) {
      return automationError('Enter a valid app-only X Bearer Token.', 400);
    }
    const encrypted = token ? await encryptXToken(token, env) : settings ?? {};
    await writeObject(bucket, AUTOMATION_SETTINGS, { ...encrypted, accounts });
    return json({ configured: true, accounts });
  }
  return actOnDraft(env, payload);
}

async function actOnDraft(env, payload) {
  const action = payload?.action;
  if (!['approve', 'publish', 'dismiss', 'unpublish'].includes(action)
    || !/^x-[a-f0-9]{32}$/.test(payload?.id ?? '')) return automationError('Choose a valid draft.', 400);
  if (action === 'approve' && !boundedText(payload.note, 700)) {
    return automationError('Add a short note about the sources you checked.', 400);
  }

  const indexed = await indexedStoryAction(env.DB, payload.id, action);
  if (indexed) return indexed;
  return editArticles(env.BUCKET, stories => {
    const item = stories.find(row => row.id === payload.id);
    if (!item) return automationError('Draft not found.', 404);
    if (action === 'publish' && item.status === 'approved') {
      item.status = 'published';
      item.publishedOn = editionDay();
    } else if (action === 'unpublish' && item.status === 'published') {
      item.status = 'approved';
      delete item.publishedOn;
    } else if (action === 'approve' && ['review', 'needs-review'].includes(item.status)) {
      item.status = 'approved';
      item.verification = { by: 'editor', decision: 'approve', note: payload.note.trim(), checkedAt: new Date().toISOString() };
    } else if (action === 'dismiss' && ['review', 'needs-review', 'approved'].includes(item.status)) {
      item.status = 'dismissed';
    } else {
      return automationError('This action is unavailable for the current draft status.', 409);
    }
    return { id: item.id, status: item.status };
  });
}

async function reviewQueue(request, env) {
  if (request.method !== 'GET') return automationError('Use GET to load the approval queue.', 405);
  if (!env.BUCKET) return automationError('Editorial storage is unavailable.', 503);
  const categories = [0, 1, 2, 3];
  const [legacy, indexed, unpublished] = await Promise.all([
    readObject(env.BUCKET, AUTOMATION_ARTICLES), indexedStories(env.DB, categories, 15),
    indexedStories(env.DB, categories, 15, 0, false),
  ]);
  const rows = legacy ?? [];
  const queue = [...unpublished.map(article => ({ ...article, status: 'approved' })),
    ...rows.filter(article => ['review', 'approved', 'needs-review'].includes(article.status))];
  const published = [...indexed, ...rows.filter(article => article.status === 'published')].sort(archiveSort).slice(0, 15);
  return json({ queue, published });
}

async function verifyDrafts(request, env) {
  if (request.method === 'GET') {
    const rows = await readObject(env.BUCKET, AUTOMATION_ARTICLES) ?? [];
    return json({ drafts: rows.filter(row => row.status === 'review').reverse().slice(0, 15) });
  }
  if (request.method !== 'POST') return automationError('Use POST to save verification results.', 405);
  if (request.headers.get('Origin') || !isJsonRequest(request)) return automationError('Use the scheduled editorial service.', 403);
  let data;
  try {
    data = await readSmallJson(request, 48000);
  } catch {
    return automationError('Send valid verification results.', 400);
  }
  const reviews = data?.reviews;
  if (!Array.isArray(reviews) || reviews.length < 1 || reviews.length > 15 ||
    !reviews.every(review => /^x-[a-f0-9]{32}$/.test(review?.id ?? '')
      && ['approve', 'hold'].includes(review.decision) && boundedText(review.note, 700)
      && Array.isArray(review.sources) && review.sources.length <= 5 && review.sources.every(independentSource)
      && (review.decision !== 'approve' || review.sources.length > 0)
      && (review.destination === undefined ? review.featured === undefined
        : review.destination === 'homepage' && review.decision === 'approve' && typeof review.featured === 'boolean'))
    || new Set(reviews.map(review => review.id)).size !== reviews.length) {
    return automationError('Send one approval or hold per draft, with the sources checked and a note.', 400);
  }

  return editArticles(env.BUCKET, rows => {
    const pending = new Map(rows.map(row => [row.id, row]));
    const applied = [];
    const skipped = [];
    for (const review of reviews) {
      const draft = pending.get(review.id);
      const urls = [...new Set(review.sources.map(canonicalSource))];
      const approve = review.decision === 'approve';
      const homepage = review.destination === 'homepage';
      const complete = draft && validStoryBody(draft.body);
      const regional = complete && isRegional(draft);
      const publish = regional || homepage;
      if (draft?.status !== 'review'
        || (homepage && (!complete || isRegional(draft)))
        || (approve && !draft.sources.some(([, url]) => urls.includes(canonicalSource(url))))
        || (approve && publish && !draft.sources.every(([, url]) => urls.includes(canonicalSource(url))))) {
        skipped.push(review.id);
        continue;
      }
      draft.status = approve ? (publish ? 'published' : 'approved') : 'needs-review';
      draft.verification = {
        by: 'agent', decision: review.decision, note: review.note.trim(), sources: urls, checkedAt: new Date().toISOString(),
      };
      if (draft.status === 'published') {
        draft.publishedOn = editionDay();
        draft.publication = homepage ? 'homepage' : 'regional';
        if (homepage) draft.featured = review.featured;
      }
      applied.push({ id: draft.id, status: draft.status });
    }
    return { applied, skipped };
  });
}

// Preserve the locations of drafts created before the queue accepted location metadata.
const earlierStoryLocations = {
  'x-03264db6b59db4d188faa07d1d2c1b17': {state:'TX', metro:'houston'},
  'x-5c930ee9ae815a99ba9feead50e348c3': {state:'IL', metro:'chicago'},
};

function publicUsStory({ id, cat, title, summary, body, why, sources, publishedOn, publishedAt, location, featured, photo }) {
  return { id, cat, title, summary, body, why, publishedOn, publishedAt, featured,
    ...(sources && { sources }),
    ...(photo && { img: photo.file, imageLabel: regionalPhotoLabel(photo, regionalCopy.en),
      photo: [photo.description, photo.author, photo.sourceUrl, photo.license, photo.licenseUrl] }),
    location: storyLocation(location ?? earlierStoryLocations[id]) };
}

function publicTeaserStory({ id, cat, title, summary, publishedOn, publishedAt, location, featured, photo, regional }) {
  return { id, cat, title, summary, publishedOn, publishedAt, featured,
    ...(regional && { regional: true }),
    ...(photo && { img: photo.file, imageLabel: regionalPhotoLabel(photo, regionalCopy.en) }),
    location: storyLocation(location ?? earlierStoryLocations[id]) };
}

async function findPublishedStory(env, id) {
  const indexed = (await findIndexedStories(env.DB, [id])).get(id);
  const legacy = !indexed && env.BUCKET ? await readObject(env.BUCKET, AUTOMATION_ARTICLES) : null;
  return indexed ?? legacy?.find(article => article.status === 'published' && article.id === id);
}

const seedArticleMap = new Map([...editionStories, ...sampleStories, ...xHighlights].map(story => [story.id, story]));

async function publishedArticleById(request, url, env, id) {
  const session = await resolveAuthSession(request, env);
  if (!session.signedIn) {
    const nextUrl = '/article/' + encodeURIComponent(id);
    return json({ error: 'Sign in required to read the full article.', loginUrl: '/login?next=' + encodeURIComponent(nextUrl) }, 401);
  }
  const seed = seedArticleMap.get(id);
  if (seed) return json({ story: seed });
  if (!articleId.test(id)) return automationError('Story unavailable.', 404);
  const story = await findPublishedStory(env, id);
  if (!story) return automationError('Story unavailable.', 404);
  if (isRegional(story) && validStoryBody(story.body)) return json({ url: `/ap-ts/${id}` });
  return json({ story: publicUsStory(story) });
}

async function publishedAutomationStory(request, env, id) {
  const session = await resolveAuthSession(request, env);
  if (!session.signedIn) {
    const nextUrl = '/article/' + encodeURIComponent(id);
    return json({ error: 'Sign in required to read the full article.', loginUrl: '/login?next=' + encodeURIComponent(nextUrl) }, 401);
  }
  const story = await findPublishedStory(env, id);
  if (!story) return automationError('Story unavailable.', 404);
  if (isRegional(story) && validStoryBody(story.body)) return json({ url: `/ap-ts/${id}` });
  return json({ story: publicUsStory(story) });
}

async function publishedAutomationStories(request, env, query, previousETag) {
  const session = await resolveAuthSession(request, env);
  const serializeUs = session.signedIn ? publicUsStory : publicTeaserStory;
  const includeRegional = query.get('scope') === 'all';
  const rows = env.BUCKET ? await readObject(env.BUCKET, AUTOMATION_ARTICLES) : null;
  const published = (rows ?? []).filter(article => article.status === 'published');
  const regional = publishedRegionalStories(published);
  const regionalIds = new Set(regional.map(article => article.id));
  const homepage = published.filter(article => article.publication !== 'regional' && !regionalIds.has(article.id));
  const category = query.get('category');
  if (category === '0' || category === '1') {
    const cat = Number(category);
    const result = await archivedNewsPage(env.DB, [cat], homepage.filter(story => story.cat === cat), usNewsPageSize, Number(query.get('page')));
    return json({ ...result, stories: result.stories.map(serializeUs) });
  }
  if (!includeRegional) {
    const indexed = await indexedStories(env.DB, [0, 1], 50);
    return json({ stories: [...indexed, ...homepage].sort(archiveSort).slice(0, 50).map(serializeUs) });
  }
  const indexed = await Promise.all([0, 1, 2, 3].map(cat => indexedStories(env.DB, [cat], usNewsPageSize + 1)));
  const stories = [];
  const usMore = [];
  const photos = selectRegionalPhotos(regional);
  for (const [cat, entries] of indexed.entries()) {
    const legacy = (cat < 2 ? homepage : published).filter(story => story.cat === cat);
    const latest = [...entries, ...legacy].sort(archiveSort);
    if (cat < 2) usMore[cat] = latest.length > usNewsPageSize;
    for (const article of latest.slice(0, usNewsPageSize)) {
      if (!isRegional(article) || !validStoryBody(article.body)) {
        stories.push(serializeUs(article));
        continue;
      }
      const { id, title, summary, publishedOn, publishedAt, featured } = article;
      const photo = article.photo ?? photos.get(id);
      stories.push({ id, cat, title, summary, publishedOn, publishedAt, featured, regional: true, ...(photo && {
        img: photo.file, imageLabel: regionalPhotoLabel(photo, regionalCopy.en),
      }) });
    }
  }
  const body = JSON.stringify({ stories, usMore });
  const digest = await crypto.subtle.digest('SHA-256', textEncoder.encode((session.signedIn ? 'auth:' : 'anon:') + body));
  const etag = '"' + Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('') + '"';
  const headers = {
    'ETag': etag, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
  };
  if (previousETag === etag) return new Response(null, { status: 304, headers });
  return new Response(body, { headers: { ...headers, 'Content-Type': 'application/json' } });
}
