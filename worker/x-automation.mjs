const AUTOMATION_SETTINGS = 'automation/settings.json';
const AUTOMATION_ARTICLES = 'automation/stories.json';
const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();
const editionDay = () => new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
}).format(new Date());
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

async function normalizeDrafts(items, imported) {
  if (!Array.isArray(items) || items.length > 5) return null;
  const knownPostUrls = new Set(imported.posts.map(post => post.url));
  const output = [];
  for (const item of items) {
    if (!Number.isInteger(item?.cat) || item.cat < 0 || item.cat > 2
      || !validBilingualText(item.title, 240) || !validBilingualText(item.summary, 900)
      || !validBilingualText(item.why, 600) || !Array.isArray(item.sources)
      || item.sources.length < 1 || item.sources.length > 5
      || !item.sources.every(source => Array.isArray(source) && source.length === 2
        && boundedText(source[0], 120) && independentSource(source[1]))
      || !Array.isArray(item.xPosts) || item.xPosts.length < 1 || item.xPosts.length > 20
      || !item.xPosts.every(href => knownPostUrls.has(href))) return null;
    output.push({
      id: await articleKey(item.sources[0][1]), cat: item.cat,
      title: item.title.map(text => text.trim()),
      summary: item.summary.map(text => text.trim()),
      why: item.why.map(text => text.trim()),
      sources: item.sources.map(([name, href]) => [name.trim(), canonicalSource(href)]),
      xPosts: [...new Set(item.xPosts)], status: 'review', createdOn: imported.day,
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

async function automationApi(request, url, env) {
  // Sites protects this service endpoint at the owner-private gateway.
  if (!env.BUCKET) return automationError('Automation storage is unavailable.', 503);
  const path = url.pathname.slice('/api/automation/'.length);
  if (path === 'drafts' && request.method === 'GET') {
    const rows = await readObject(env.BUCKET, AUTOMATION_ARTICLES);
    return json({ stories: (rows ?? []).slice(0, 30).map(({ id, title, status }) => ({ id, title, status })) });
  }
  if (request.method !== 'POST') return automationError('Use POST to update the editorial queue.', 405);
  if (request.headers.get('Origin') || !isJsonRequest(request)) {
    return automationError('Use the scheduled editorial service.', 403);
  }
  if (path === 'import') return importDailyPosts(env);
  if (path !== 'drafts') return automationError('Automation route not found.', 404);

  let payload;
  try {
    payload = await readSmallJson(request, 65536);
  } catch {
    return automationError('Send a valid draft batch.', 400);
  }
  if (payload?.day !== editionDay()) return automationError('Use today’s import date.', 400);
  const imported = await readObject(env.BUCKET, dayKey(payload.day));
  if (imported?.status !== 'imported') return automationError('Import X posts before saving drafts.', 409);
  const articles = await normalizeDrafts(payload.drafts, imported);
  if (!articles) return automationError('Supply bilingual drafts with fact sources and their X lead links.', 400);
  return editArticles(env.BUCKET, rows => {
    const inserted = [];
    const seen = new Set(rows.map(row => row.id));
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
    const articles = await readObject(bucket, AUTOMATION_ARTICLES);
    const run = await readObject(bucket, dayKey(editionDay()));
    return json({
      configured: Boolean(settings?.accounts?.length),
      accounts: settings?.accounts ?? [],
      pending: (articles ?? []).filter(article => article.status === 'review').slice(0, 30),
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
  const status = { publish: 'published', dismiss: 'dismissed' }[payload?.action];
  if (!['published', 'dismissed'].includes(status) || !/^x-[a-f0-9]{32}$/.test(payload?.id ?? '')) {
    return automationError('Choose a valid draft.', 400);
  }
  return editArticles(bucket, stories => {
    const article = stories.find(row => row.id === payload.id);
    if (!article) return automationError('Draft not found.', 404);
    if (article.status === status) return { id: article.id, status };
    if (article.status !== 'review') return automationError('This draft was already reviewed.', 409);
    article.status = status;
    if (status === 'published') article.publishedOn = editionDay();
    return { id: article.id, status };
  });
}

async function publishedAutomationStories(env) {
  const rows = env.BUCKET ? await readObject(env.BUCKET, AUTOMATION_ARTICLES) : null;
  return json({ stories: (rows ?? []).filter(article => article.status === 'published')
    .sort((first, second) => second.publishedOn.localeCompare(first.publishedOn))
    .slice(0, 50).map(({ id, cat, title, summary, why, sources, publishedOn }) =>
      ({ id, cat, title, summary, why, sources, publishedOn })) });
}
