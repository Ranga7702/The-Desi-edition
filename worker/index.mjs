import { accountPage, assets, regionalPhotos, reviewBatch } from './generated-assets.mjs';

const copy = {
  en: {
    title: 'Sign in',
    account: 'Your account',
    home: 'Back to the homepage',
    alternate: 'తెలుగు',
    prompt: 'Sign in with your ChatGPT account to access The Desi Edition.',
    signedIn: 'Signed in as',
    signIn: 'Continue with ChatGPT',
    signOut: 'Sign out',
  },
  te: {
    title: 'సైన్ ఇన్ చేయండి',
    account: 'మీ ఖాతా',
    home: 'ముఖపుటకు తిరిగి వెళ్లండి',
    alternate: 'English',
    prompt: 'ది దేశీ ఎడిషన్‌ను చూడటానికి మీ ChatGPT ఖాతాతో సైన్ ఇన్ చేయండి.',
    signedIn: 'ఈ ఖాతాతో సైన్ ఇన్ చేశారు',
    signIn: 'ChatGPTతో కొనసాగండి',
    signOut: 'సైన్ అవుట్ చేయండి',
  },
};

const escapeHtml = value => value.replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const birdPagePath = /^\/(bird|notes)(\/|\/[a-f0-9-]{36})?$/;

function renderAccount(request, url) {
  const lang = url.searchParams.get('lang') === 'te' ? 'te' : 'en';
  const labels = copy[lang];
  const signedIn = Boolean(request.headers.get('oai-authenticated-user-id'));
  const email = request.headers.get('oai-authenticated-user-email');
  const details = signedIn && email
    ? `<p>${labels.signedIn}<strong class="account-name">${escapeHtml(email)}</strong></p>`
    : signedIn ? '' : `<p>${labels.prompt}</p>`;
  const values = {
    LANG: lang,
    TITLE: signedIn ? labels.account : labels.title,
    HOME: labels.home,
    OTHER_LANG: lang === 'en' ? 'te' : 'en',
    LANG_LABEL: labels.alternate,
    LANG_LINK: lang === 'en' ? '/login?lang=te' : '/login',
    DETAILS: details,
    ACTION_HREF: signedIn ? '/signout-with-chatgpt' : '/signin-with-chatgpt',
    ACTION_LABEL: signedIn ? labels.signOut : labels.signIn,
  };
  return accountPage.replace(/{{([A-Z_]+)}}/g, (_, key) => values[key]);
}

function renderHomepageMasthead(body) {
  const day = editionDay();
  const label = new Intl.DateTimeFormat('en-US', {dateStyle:'long', timeZone:'UTC'}).format(new Date(day));
  return body.replace(/<a id="demo-edition-link"[^>]*>[^<]*<\/a>/, '')
    .replace(/<time id="edition-date" datetime="([^"]+)">[^<]*<\/time>/, (_, archiveDate) =>
      `<time id="edition-date" datetime="${day}" data-archive-date="${archiveDate}">${label}</time>`);
}

export default {
  fetch(request, env = {}) {
    const url = new URL(request.url);
    if (url.pathname === '/api/notes') return notesApi(request, url, env);
    if (url.pathname === '/api/analytics/view') return recordAnalyticsView(request, url, env);
    if (url.pathname === '/admin/analytics' || url.pathname === '/admin/analytics/') return serveAnalyticsDashboard(request, url, env);
    if (url.pathname.startsWith('/api/automation/')) return automationApi(request, url, env);
    if (url.pathname === '/api/published-stories' && request.method === 'GET') {
      return publishedAutomationStories(env, url.searchParams, request.headers.get('If-None-Match'));
    }
    const storyId = url.pathname.slice('/api/published-stories/'.length);
    if (url.pathname.startsWith('/api/published-stories/') && articleId.test(storyId) && request.method === 'GET') {
      return publishedAutomationStory(env, storyId);
    }
    if (url.pathname.startsWith('/api/editorial/')) return handleEditorial(request, url, env);
    const reviewPage = ['/editorial/review', '/editorial/review/', '/editorial-review.html'].includes(url.pathname);
    const isEditorial = reviewPage || ['/editorial', '/editorial/', '/editorial.html'].includes(url.pathname);
    if (isEditorial) {
      if (!signedIn(request)) return Response.redirect(new URL('/login', url), 302);
      if (!isEditor(request, env)) return new Response('Editorial access is required.', { status: 403 });
      url.pathname = reviewPage ? '/editorial-review.html' : '/editorial.html';
    }

    const { method } = request;
    if (method !== 'GET' && method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405, headers: { Allow: 'GET, HEAD' } });
    }

    const head = method === 'HEAD';
    if (url.pathname.startsWith('/note-photo/')) return serveNotePhoto(env, url.pathname.slice(12), head);
    if (url.pathname.startsWith('/note-document/')) return serveNoteDocument(env, url.pathname.slice(15), head);
    const birdPage = url.pathname.match(birdPagePath);
    if (birdPage) {
      if (birdPage[1] === 'bird' && birdPage[2] !== '/') return renderNotesPage(url, head);
      url.pathname = '/bird' + (birdPage[2] === '/' ? '' : birdPage[2] ?? '');
      return Response.redirect(url, 308);
    }
    if (url.pathname.startsWith('/news-photo/')) return serveNewsPhoto(url.pathname, env.BUCKET, head);
    if (url.pathname === '/ap-ts' || url.pathname.startsWith('/ap-ts/')) {
      return renderRegionalNews(url, env, head);
    }
    if (url.pathname === '/login' || url.pathname === '/login/') {
      return new Response(head ? null : renderAccount(request, url), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'private, no-store',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    const isDemoEdition = url.pathname === '/demo-edition' || url.pathname === '/demo-edition/';
    const isReader = url.pathname === '/' || url.pathname === '/index.html' || isDemoEdition;
    const asset = assets[isReader ? '/index.html' : url.pathname];
    if (!asset) return new Response(head ? null : 'Page not found', { status: 404 });

    const { contentType, content, binary } = asset;
    let body = binary ? Uint8Array.from(atob(content), char => char.charCodeAt(0)) : content;
    if (isDemoEdition) body = body.replace('<title>The Desi Edition</title>', '<title>Demo Edition | The Desi Edition</title>');
    else if (isReader) body = renderHomepageMasthead(body);
    return new Response(head ? null : body, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': isEditorial || isReader ? 'private, no-store'
          : url.pathname === '/note-places.json' ? 'public, max-age=86400' : 'private, max-age=300',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  },
};

const json = (data, status = 200) => Response.json(data, {
  status, headers: { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
});

const signedIn = request => Boolean(request.headers.get('oai-authenticated-user-id'));
function isEditor(request, env) {
  const email = request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase();
  return Boolean(signedIn(request) && email && email === env.DESI_EDITOR_EMAIL);
}
const boundedText = (value, max) => typeof value === 'string' && value.trim().length > 0 && value.length <= max;

function sourceLink(value) {
  if (!boundedText(value, 2048)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password;
  } catch {
    return false;
  }
}

async function readSmallJson(request, maxBytes) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Missing body');
  const decoder = new TextDecoder();
  let text = '';
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return JSON.parse(text + decoder.decode());
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new Error('Request too large');
    }
    text += decoder.decode(value, { stream: true });
  }
}

function validDraft(draft, sourceCount) {
  return boundedText(draft?.headline, 240)
    && boundedText(draft.why_it_matters, 1100)
    && boundedText(draft.script, 1200)
    && Array.isArray(draft.story) && draft.story.length >= 1 && draft.story.length <= 6
    && draft.story.every(sentence => boundedText(sentence?.text, 600)
      && Array.isArray(sentence.source_ids) && sentence.source_ids.length > 0
      && sentence.source_ids.length <= sourceCount
      && new Set(sentence.source_ids).size === sentence.source_ids.length
      && sentence.source_ids.every(id => Number.isInteger(id) && id >= 1 && id <= sourceCount));
}

async function handleEditorial(request, url, env) {
  if (!signedIn(request)) return json({ error: 'Sign in to use the Editorial Desk.' }, 401);
  if (!isEditor(request, env)) return json({ error: 'Editorial access is required.' }, 403);

  const path = url.pathname.slice('/api/editorial/'.length);
  if (path === 'review-batch' && request.method === 'GET') return json(reviewBatch);
  if (path === 'x-leads') return handleXLeads(request, url, env);
  if (path === 'automation') return editorAutomation(request, url, env);
  if (path === 'review') return reviewQueue(request, env);
  const configured = sourceLink(env.DESI_MODEL_URL) && Boolean(env.DESI_MODEL_TOKEN)
    && !/[?#]/.test(env.DESI_MODEL_URL);
  if (path === 'status' && request.method === 'GET') return json({ configured });
  if (path !== 'draft' && path !== 'audio') return json({ error: 'Editorial route not found.' }, 404);
  if (request.method !== 'POST') return json({ error: 'Use POST for this request.' }, 405);
  if (request.headers.get('Origin') !== url.origin
      || !/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') ?? '')) {
    return json({ error: 'Submit requests from the Editorial Desk.' }, 403);
  }
  if (!configured) return json({ error: 'Connect a model server before generating a draft or audio.' }, 503);

  let payload;
  try {
    payload = await readSmallJson(request, 65536);
  } catch {
    return json({ error: 'The request is invalid or too large.' }, 400);
  }
  const { language, evidence, text } = payload ?? {};
  if (language !== 'en' && language !== 'te') return json({ error: 'Choose English or Telugu.' }, 400);

  if (path === 'draft' && !(Array.isArray(evidence) && evidence.length >= 1 && evidence.length <= 20
      && evidence.every(entry => sourceLink(entry?.source) && boundedText(entry.fact, 600)))) {
    return json({ error: 'Add 1–20 facts with valid HTTPS source links.' }, 400);
  }
  if (path === 'audio' && !boundedText(text, 1200)) {
    return json({ error: 'Enter a script with up to 1,200 characters.' }, 400);
  }

  try {
    const endpoint = env.DESI_MODEL_URL.replace(/\/+$/, '') + '/' + path;
    const upstream = await fetch(endpoint, {
      method: 'POST',
      redirect: 'error',
      headers: { Authorization: 'Bearer ' + env.DESI_MODEL_TOKEN, 'Content-Type': 'application/json' },
      body: JSON.stringify(path === 'draft'
        ? { language, evidence: evidence.map(({ fact }, i) => ({ id: i + 1, fact: fact.trim() })) }
        : { language, text: text.trim() }),
      signal: AbortSignal.timeout(180000),
    });
    if (upstream.status === 429) return json({ error: 'The model server is busy. Try again shortly.' }, 429);
    if (!upstream.ok) return json({ error: 'The model server could not generate a result.' }, 502);

    if (path === 'draft') {
      const draft = await readSmallJson(upstream, 48000);
      if (!validDraft(draft, evidence.length)) {
        return json({ error: 'The draft came back with invalid citations or formatting. Try again.' }, 502);
      }
      return json(draft);
    }

    if (upstream.headers.get('Content-Type') !== 'audio/wav' || !upstream.body) {
      return json({ error: 'The model server returned invalid audio.' }, 502);
    }
    return new Response(upstream.body, {
      headers: { 'Content-Type': 'audio/wav', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' },
    });
  } catch (error) {
    const timeout = error?.name === 'TimeoutError';
    return json({ error: timeout ? 'The model took too long. Try a shorter draft or script.' : 'The model server did not return a usable result.' }, timeout ? 504 : 502);
  }
}

async function handleXLeads(request, url, env) {
  const storedToken = typeof env.X_BEARER_TOKEN === 'string' ? env.X_BEARER_TOKEN.trim() : '';
  if (request.method === 'GET') return json({ configured: Boolean(storedToken) });
  if (request.method !== 'POST') return json({ error: 'Use POST to search X.' }, 405);
  if (request.headers.get('Origin') !== url.origin
    || !/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type') ?? '')) {
    return json({ error: 'Submit requests from the Editorial Desk.' }, 403);
  }

  let payload;
  try {
    payload = await readSmallJson(request, 4096);
  } catch {
    return json({ error: 'The request is invalid or too large.' }, 400);
  }
  const accounts = parseXAccounts(payload?.accounts);
  if (!accounts) return json({ error: 'Enter up to 10 X handles separated by commas or spaces.' }, 400);
  const token = storedToken || (typeof payload.token === 'string' ? payload.token.trim() : '');
  if (!isXToken(token)) {
    return json({ error: 'Enter a valid app-only Bearer Token from the X Developer Console.' }, 400);
  }
  const result = await searchXPosts(token, accounts);
  return 'posts' in result ? json({ posts: result.posts.map(({ url, createdAt }) => ({ url, createdAt })) }) : result;
}

function parseXAccounts(value) {
  if (!boundedText(value, 200)) return null;
  const accounts = [...new Set(value.trim().toLowerCase().split(/[\s,]+/)
    .filter(Boolean).map(name => name.replace(/^@/, '')))];
  return accounts.length > 0 && accounts.length <= 10 && accounts.every(name => /^[a-z0-9_]{1,15}$/.test(name))
    ? accounts : null;
}

const isXToken = value => typeof value === 'string' && /^[a-zA-Z0-9._~+/%=-]{20,512}$/.test(value);

async function searchXPosts(token, accounts, startTime) {
  const endpoint = new URL('https://api.x.com/2/tweets/search/recent');
  const authors = accounts.map(name => 'from:' + name).join(' OR ');
  endpoint.searchParams.set('query', '(' + authors + ') -is:retweet -is:reply');
  endpoint.searchParams.set('max_results', '20');
  endpoint.searchParams.set('tweet.fields', 'created_at,entities');
  if (startTime) endpoint.searchParams.set('start_time', startTime);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  let phase = 'request';
  try {
    const response = await fetch(endpoint.href, {
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
      redirect: 'manual',
      signal: controller.signal,
    });
    if (response.status === 401) return json({ error: 'X rejected the token. Check the app-only Bearer Token in Keys and Tokens.' }, 401);
    if (response.status === 402) return json({ error: 'X reports that the app is out of API credits. Check Billing in the X Developer Console.' }, 402);
    if (response.status === 403) return json({ error: 'X denied search access. Check that the developer app has access to Recent Search.' }, 403);
    if (response.status === 429) return json({ error: 'X rate-limited this search. Wait before trying again.' }, 429);
    if (!response.ok) {
      console.warn('X Recent Search returned HTTP', response.status);
      return json({ error: 'X could not complete this search. Try again later.' }, 502);
    }

    phase = 'response';
    const data = await readSmallJson(response, 196608);
    if (!Array.isArray(data?.data) && data?.meta?.result_count !== 0) {
      return json({ error: 'X returned an incomplete response. Try again later.' }, 502);
    }
    const posts = (data.data ?? []).slice(0, 20)
      .filter(post => typeof post?.id === 'string' && /^\d{1,25}$/.test(post.id))
      .map(post => ({
        url: 'https://x.com/i/web/status/' + post.id,
        createdAt: typeof post.created_at === 'string' && Number.isFinite(Date.parse(post.created_at)) ? post.created_at : null,
        linkedSources: Array.isArray(post.entities?.urls) ? [...new Set(post.entities.urls
          .flatMap(item => [item?.unwound_url || item?.expanded_url]).filter(independentSource))].slice(0, 4) : [],
      }));
    return { posts };
  } catch (error) {
    console.warn('X Recent Search failed during', phase, error?.name ?? 'Error');
    const message = controller.signal.aborted ? 'X did not respond before the search timed out.'
      : phase === 'response' ? 'X returned a response the site could not read.'
        : 'The site could not reach X. Try again later.';
    return json({ error: message }, 502);
  } finally {
    clearTimeout(timeout);
  }
}
