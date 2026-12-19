import { accountPage, assets, regionalPhotos, reviewBatch } from './generated-assets.mjs';

const copy = {
  en: {
    eyebrow: 'THE DESI EDITION',
    title: 'Stay informed. Stay connected.',
    lead: 'Your daily window into India and the world.',
    subtitle: 'Sign in',
    account: 'Your account',
    accountLead: 'Manage your session and return to The Desi Edition.',
    home: 'Back to homepage',
    bird: 'Open Bird',
    editorial: 'Editorial Desk',
    alternate: 'తెలుగు',
    signedIn: 'Signed in',
    roleEditor: 'Editor',
    roleReader: 'Reader',
    signOut: 'Sign out',
    platformSignIn: 'Continue with ChatGPT',
    or: 'or',
    statusSignedOut: 'Account',
    statusSignedIn: 'Active session',
    termsPrefix: 'By continuing, you agree to our ',
    termsLabel: 'Terms of Service',
    termsAnd: ' and ',
    privacyLabel: 'Privacy Policy',
    termsSuffix: '.',
  },
  te: {
    eyebrow: 'ది దేశీ ఎడిషన్',
    title: 'సమాచారంతో ఉండండి. అనుసంధానమై ఉండండి.',
    lead: 'భారతదేశం మరియు ప్రపంచానికి మీ రోజువారీ కిటికీ.',
    subtitle: 'సైన్ ఇన్ చేయండి',
    account: 'మీ ఖాతా',
    accountLead: 'మీ సెషన్‌ను నిర్వహించి ది దేశీ ఎడిషన్‌కు తిరిగి వెళ్లండి.',
    home: 'ముఖపుటకు వెళ్లండి',
    bird: 'బర్డ్ తెరవండి',
    editorial: 'ఎడిటోరియల్ డెస్క్',
    alternate: 'English',
    signedIn: 'సైన్ ఇన్ చేశారు',
    roleEditor: 'ఎడిటర్',
    roleReader: 'పాఠకుడు',
    signOut: 'సైన్ అవుట్',
    platformSignIn: 'ChatGPTతో కొనసాగండి',
    or: 'లేదా',
    statusSignedOut: 'ఖాతా',
    statusSignedIn: 'యాక్టివ్ సెషన్',
    termsPrefix: 'కొనసాగడం ద్వారా, మీరు మా ',
    termsLabel: 'సేవా నిబంధనలు',
    termsAnd: ' మరియు ',
    privacyLabel: 'గోప్యతా విధానం',
    termsSuffix: 'కు అంగీకరిస్తున్నారు.',
  },
};

const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const birdPagePath = /^\/(bird|notes)(\/|\/[a-f0-9-]{36})?$/;

async function renderAccount(request, url, env) {
  const lang = url.searchParams.get('lang') === 'te' ? 'te' : 'en';
  const labels = copy[lang];
  const session = await resolveAuthSession(request, env);
  const returnTo = safeReturnTo(url.searchParams.get('next') ?? url.searchParams.get('return_to'));
  const langParams = new URLSearchParams();
  if (lang === 'en') langParams.set('lang', 'te');
  if (returnTo) langParams.set('next', returnTo);
  const langLink = '/login' + (langParams.size ? '?' + langParams : '');
  const homeHref = lang === 'te' ? '/?lang=te' : '/';
  const backHref = returnTo || homeHref;
  const displayName = session.name || session.maskedPhone || session.maskedEmail || labels.account;
  const initial = [...displayName.replace(/^@/, '')][0]?.toUpperCase() || 'D';
  const subLabel = session.maskedPhone || session.maskedEmail || labels.signedIn;

  const accountDetails = session.signedIn
    ? `<div class="x-login-profile">
        <div class="x-avatar-lg" aria-hidden="true">${escapeHtml(initial)}</div>
        <div class="x-login-profile-copy">
          <div class="x-login-name-row">
            <strong class="account-name">${escapeHtml(displayName)}</strong>
            <span class="x-role-badge">${escapeHtml(session.editor ? labels.roleEditor : labels.roleReader)}</span>
          </div>
          <p class="x-login-sub">${escapeHtml(subLabel)}</p>
        </div>
      </div>
      <div class="x-login-actions">
        <button type="button" class="x-pill x-pill-primary" data-open-signout>${escapeHtml(labels.signOut)}</button>
        <div class="x-divider" role="separator"><span>${escapeHtml(labels.or)}</span></div>
        <a class="x-pill x-pill-outline" href="${escapeHtml(returnTo || '/bird' + (lang === 'te' ? '?lang=te' : ''))}">${escapeHtml(labels.bird)}</a>
        ${session.editor ? `<a class="x-pill x-pill-outline" href="/editorial">${escapeHtml(labels.editorial)}</a>` : ''}
        <a class="x-pill x-pill-ghost" href="${escapeHtml(backHref)}">${escapeHtml(labels.home)}</a>
      </div>`
    : `<div id="x-login-mount" data-auth-login-form data-return-to="${escapeHtml(returnTo)}">
        <a class="x-pill x-pill-outline" href="/signin-with-chatgpt?${new URLSearchParams({ return_to: backHref })}">${escapeHtml(labels.platformSignIn)}</a>
      </div>`;

  const langSuffix = lang === 'te' ? '?lang=te' : '';
  const footerNote = session.signedIn
    ? ''
    : `<p class="x-login-legal">${escapeHtml(labels.termsPrefix)}<a href="/terms${langSuffix}" target="_blank" rel="noopener noreferrer">${escapeHtml(labels.termsLabel)}</a>${escapeHtml(labels.termsAnd)}<a href="/privacy${langSuffix}" target="_blank" rel="noopener noreferrer">${escapeHtml(labels.privacyLabel)}</a>${escapeHtml(labels.termsSuffix)}</p>`;

  const values = {
    LANG: lang,
    PAGE_TITLE: session.signedIn ? labels.account : labels.subtitle,
    EYEBROW: labels.eyebrow,
    STATUS_BADGE: session.signedIn ? labels.statusSignedIn : labels.statusSignedOut,
    TITLE: session.signedIn ? labels.account : labels.title,
    LEAD: session.signedIn ? labels.accountLead : labels.lead,
    HOME: labels.home,
    HOME_HREF: homeHref,
    OTHER_LANG: lang === 'en' ? 'te' : 'en',
    LANG_LABEL: labels.alternate,
    LANG_LINK: langLink,
    BODY: accountDetails,
    FOOTER: footerNote,
    BRIEFING: renderBriefing(lang),
  };
  return accountPage.replace(/{{([A-Z_]+)}}/g, (_, key) => values[key] ?? '');
}

const legalCopy = {
  en: {
    terms: {
      title: 'Terms of Service',
      lead: 'Guidelines for reading, signing in, and participating on The Desi Edition.',
      sections: [
        ['1. Using The Desi Edition', 'The Desi Edition provides curated news briefings and community discussions in English and Telugu. Articles are public. Posting and interacting on Bird require signing in.'],
        ['2. Accounts & Community Conduct', 'You are responsible for keeping access to your mobile number secure and for activity from your signed-in session. Automated scraping, abusive posts, or attempts to bypass rate limits or security controls are prohibited.'],
        ['3. Editorial Content & Availability', 'Stories summarize and cite public sources for informational purposes. Features and availability may be updated as the service evolves.'],
      ],
      otherLabel: 'Privacy Policy',
      otherHref: '/privacy',
    },
    privacy: {
      title: 'Privacy Policy',
      lead: 'How The Desi Edition handles phone verification, sessions, and reading privacy.',
      sections: [
        ['1. Phone OTP Verification', 'We verify your Indian (+91) mobile number using one-time passwords delivered through MSG91. Only your verified mobile number and display profile are stored in our database to maintain your session.'],
        ['2. Session & Security Cookies', 'Signed-in sessions use essential HttpOnly and CSRF security cookies to protect account and Bird actions. These cookies are never used for third-party advertising.'],
        ['3. Data Handling & Analytics', 'Aggregate readership analytics respect Global Privacy Control and Do Not Track signals. We never sell or rent your mobile number.'],
      ],
      otherLabel: 'Terms of Service',
      otherHref: '/terms',
    },
    home: 'Back to homepage',
    signIn: 'Sign in',
    alternate: 'తెలుగు',
  },
  te: {
    terms: {
      title: 'సేవా నిబంధనలు',
      lead: 'ది దేశీ ఎడిషన్‌లో చదవడం, సైన్ ఇన్ చేయడం మరియు పాల్గొనడానికి మార్గదర్శకాలు.',
      sections: [
        ['1. ది దేశీ ఎడిషన్ వినియోగం', 'ది దేశీ ఎడిషన్ ఆంగ్లం మరియు తెలుగులో వార్తా సారాంశాలు మరియు కమ్యూనిటీ చర్చలను అందిస్తుంది. కథనాలను అందరూ చదవవచ్చు. బర్డ్‌లో పోస్టులు చేయడానికి, స్పందించడానికి సైన్ ఇన్ చేయాలి.'],
        ['2. ఖాతా మరియు ప్రవర్తన', 'మీ మొబైల్ నంబర్ భద్రతకు మరియు మీ సెషన్ ద్వారా జరిగే చర్యలకు మీరే బాధ్యులు. ఆటోమేటెడ్ స్క్రేపింగ్ లేదా భద్రతా పరిమితులను దాటే ప్రయత్నాలు నిషేధించబడ్డాయి.'],
        ['3. కంటెంట్ మరియు సేవా మార్పులు', 'వార్తలు సమాచార ప్రయోజనాల కోసం పబ్లిక్ మూలాలను ఉదహరిస్తాయి. సేవ అభివృద్ధి చెందుతున్న కొద్దీ ఫీచర్లు మారవచ్చు.'],
      ],
      otherLabel: 'గోప్యతా విధానం',
      otherHref: '/privacy?lang=te',
    },
    privacy: {
      title: 'గోప్యతా విధానం',
      lead: 'ఫోన్ ధృవీకరణ, సెషన్లు మరియు గోప్యతను ది దేశీ ఎడిషన్ ఎలా నిర్వహిస్తుందో వివరాలు.',
      sections: [
        ['1. ఫోన్ OTP ధృవీకరణ', 'MSG91 ద్వారా పంపే వన్-టైమ్ పాస్‌వర్డ్ సహాయంతో మీ భారతీయ (+91) మొబైల్ నంబర్‌ను ధృవీకరిస్తాము. మీ ఖాతాను నిర్వహించడానికి ధృవీకరించిన నంబర్ మాత్రమే నిల్వ చేయబడుతుంది.'],
        ['2. సెషన్ మరియు భద్రతా కుకీలు', 'సైన్-ఇన్ చేసిన సెషన్ల కోసం అవసరమైన HttpOnly మరియు CSRF భద్రతా కుకీలను ఉపయోగిస్తాము. వీటిని మూడవ పక్ష ప్రకటనలకు ఉపయోగించము.'],
        ['3. డేటా మరియు గోప్యత', 'పాఠకుల గణాంకాలు Do Not Track మరియు Global Privacy Control సంకేతాలను గౌరవిస్తాయి. మీ మొబైల్ నంబర్‌ను ఎప్పుడూ విక్రయించము లేదా పంచము.'],
      ],
      otherLabel: 'సేవా నిబంధనలు',
      otherHref: '/terms?lang=te',
    },
    home: 'ముఖపుటకు వెళ్లండి',
    signIn: 'సైన్ ఇన్',
    alternate: 'English',
  },
};

function renderLegalPage(kind, url) {
  const lang = url.searchParams.get('lang') === 'te' ? 'te' : 'en';
  const copyLang = legalCopy[lang];
  const doc = copyLang[kind];
  const homeHref = lang === 'te' ? '/?lang=te' : '/';
  const loginHref = lang === 'te' ? '/login?lang=te' : '/login';
  const langHref = `/${kind}${lang === 'en' ? '?lang=te' : ''}`;
  const blocks = doc.sections.map(([heading, body]) =>
    `<section class="legal-section"><h2>${escapeHtml(heading)}</h2><p>${escapeHtml(body)}</p></section>`).join('');
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(doc.title)} | The Desi Edition</title>
  <link rel="stylesheet" href="/style.css?v=briefing-1">
  <link rel="stylesheet" href="/auth.css?v=dev-release-1">
  <script defer src="/briefing.js?v=1"></script>
</head>
<body class="x-login-page">
  <header class="mast wrap account-mast">
    <div class="utility login-topbar">
      <a class="login-brand" href="${homeHref}" aria-label="The Desi Edition">
        <img src="/logo.svg" width="36" height="32" alt="">
        <span class="login-brand-copy"><span class="brand-name">The Desi</span><span class="brand-edition">Edition</span></span>
      </a>
      <div class="login-topbar-links">
        <a class="login-top-link" href="${homeHref}">${escapeHtml(copyLang.home)}</a>
        <a class="login-top-link" href="${loginHref}">${escapeHtml(copyLang.signIn)}</a>
        <a class="login-lang-link" href="${langHref}" lang="${lang === 'en' ? 'te' : 'en'}">${escapeHtml(copyLang.alternate)}</a>
      </div>
    </div>
  </header>
  <main class="wrap account-main x-login-main">
    <article class="x-login-card legal-card">
      <div class="x-login-card-head">
        <p class="eyebrow">${escapeHtml(copy[lang].eyebrow)}</p>
        <span class="x-status-pill">${escapeHtml(copyLang[kind].title)}</span>
      </div>
      <h1>${escapeHtml(doc.title)}</h1>
      <p class="x-login-lead">${escapeHtml(doc.lead)}</p>
      <div class="legal-sections">${blocks}</div>
      <div class="legal-footer-nav">
        <a href="${doc.otherHref}">${escapeHtml(doc.otherLabel)}</a>
        <a href="${loginHref}">${escapeHtml(copyLang.signIn)}</a>
      </div>
    </article>
    ${renderBriefing(lang)}
  </main>
</body>
</html>`;
}

function renderHomepageMasthead(body) {
  const day = editionDay();
  const label = new Intl.DateTimeFormat('en-US', {dateStyle:'long', timeZone:'UTC'}).format(new Date(day));
  return body.replace(/<a id="demo-edition-link"[^>]*>[^<]*<\/a>/, '')
    .replace(/<time id="edition-date" datetime="([^"]+)">[^<]*<\/time>/, (_, archiveDate) =>
      `<time id="edition-date" datetime="${day}" data-archive-date="${archiveDate}">${label}</time>`);
}

export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url);
    if (url.pathname === '/api/session' || url.pathname.startsWith('/api/auth/')) {
      return handleAuthApi(request, url, env);
    }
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
    if (url.pathname.startsWith('/api/articles/') && request.method === 'GET') {
      const requestedId = url.pathname.slice('/api/articles/'.length).replace(/\/$/, '');
      if (!/^[a-z0-9-]+$/i.test(requestedId)) return automationError('Story unavailable.', 404);
      return publishedArticleById(env, requestedId);
    }
    if (url.pathname.startsWith('/api/editorial/')) return handleEditorial(request, url, env);
    const reviewPage = ['/editorial/review', '/editorial/review/', '/editorial-review.html'].includes(url.pathname);
    const isEditorial = reviewPage || ['/editorial', '/editorial/', '/editorial.html'].includes(url.pathname);
    if (isEditorial) {
      const session = await resolveAuthSession(request, env);
      if (!session.signedIn) {
        const loginUrl = new URL('/login', url);
        loginUrl.searchParams.set('return_to', url.pathname + url.search);
        return Response.redirect(loginUrl, 302);
      }
      if (!session.editor) return new Response('Editorial access is required.', { status: 403 });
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
      return new Response(head ? null : await renderAccount(request, url, env), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'private, no-store',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }
    if (url.pathname === '/terms' || url.pathname === '/terms/' || url.pathname === '/privacy' || url.pathname === '/privacy/') {
      const kind = url.pathname.startsWith('/privacy') ? 'privacy' : 'terms';
      return new Response(head ? null : renderLegalPage(kind, url), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'private, max-age=300',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }

    const articleMatch = url.pathname.match(/^\/article\/([a-z0-9-]+)\/?$/i);
    if (articleMatch) {
      const requestedId = articleMatch[1];
      if (!seedArticleMap.has(requestedId)) {
        const story = articleId.test(requestedId) ? await findPublishedStory(env, requestedId) : null;
        if (!story) return new Response(head ? null : 'Story not found', { status: 404 });
        if (isRegional(story) && validStoryBody(story.body)) {
          return Response.redirect(new URL('/ap-ts/' + requestedId + url.search, url), 302);
        }
      }
    }

    const isDemoEdition = url.pathname === '/demo-edition' || url.pathname === '/demo-edition/';
    const isReader = url.pathname === '/' || url.pathname === '/index.html' || isDemoEdition || Boolean(articleMatch);
    const asset = assets[isReader ? '/index.html' : url.pathname];
    if (!asset) return new Response(head ? null : 'Page not found', { status: 404 });

    const { contentType, content, binary } = asset;
    let body = binary ? Uint8Array.from(atob(content), char => char.charCodeAt(0)) : content;
    if (isReader) body = body.replace('<!--reader-briefing-->', renderBriefing(url.searchParams.get('lang') === 'te' ? 'te' : 'en', true));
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

// Auth helpers are resolved via worker/auth.mjs (resolveAuthSession, isEditorRequest).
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
  const session = await resolveAuthSession(request, env);
  if (!session.signedIn) return json({ error: 'Sign in to use the Editorial Desk.' }, 401);
  if (!session.editor) return json({ error: 'Editorial access is required.' }, 403);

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
