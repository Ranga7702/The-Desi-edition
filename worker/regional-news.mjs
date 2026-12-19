const regionalPageSize = 18;

function publishedRegionalStories(rows) {
  return (rows ?? []).filter(story => story.status === 'published' && isRegional(story) && validStoryBody(story.body))
    .sort((first, second) => String(second.publishedOn).localeCompare(String(first.publishedOn)));
}
const regionalCopy = {
  en: {
    title: 'Regional News', home: 'Top Stories', ap: 'Andhra Pradesh', ts: 'Telangana',
    immigration: 'US Immigration', community: 'Indians in America', bird: 'Bird',
    tagline: 'A daily read for Indians in America', briefing: 'The Morning Briefing',
    read: 'Read full story', back: 'Back to stories', why: 'Why it matters',
    older: 'Older stories', newer: 'Newer stories', empty: 'Stories will appear here as they are published.',
    missing: 'Story unavailable', sections: 'News sections', pages: 'More stories', alternate: 'తెలుగు',
    eventPhoto: 'Event photo', filePhoto: 'File photo', illustrativePhoto: 'Illustrative photo', generatedPhoto: 'AI illustration',
    resized: 'Resized for display', cropped: 'Cropped and resized',
  },
  te: {
    title: 'ప్రాంతీయ వార్తలు', home: 'ముఖ్య వార్తలు', ap: 'ఆంధ్రప్రదేశ్', ts: 'తెలంగాణ',
    immigration: 'అమెరికా ఇమిగ్రేషన్', community: 'అమెరికాలో భారతీయులు', bird: 'బర్డ్',
    tagline: 'అమెరికాలోని భారతీయుల కోసం రోజువారీ వార్తలు', briefing: 'ఉదయ వార్తలు',
    read: 'పూర్తి కథనం చదవండి', back: 'వార్తలకు తిరిగి వెళ్లండి', why: 'ఈ వార్త ఎందుకు ముఖ్యం?',
    older: 'పాత కథనాలు', newer: 'కొత్త కథనాలు', empty: 'కథనాలు ప్రచురితమైన వెంటనే ఇక్కడ కనిపిస్తాయి.',
    missing: 'కథనం అందుబాటులో లేదు', sections: 'వార్తా విభాగాలు', pages: 'మరిన్ని కథనాలు', alternate: 'English',
    eventPhoto: 'కార్యక్రమ దృశ్యం', filePhoto: 'పాత చిత్రం', illustrativePhoto: 'ప్రతీకాత్మక చిత్రం', generatedPhoto: 'ఏఐ దృశ్యచిత్రం',
    resized: 'ప్రదర్శన కోసం పరిమాణం మార్చాం', cropped: 'కత్తిరించి పరిమాణం మార్చాం',
  },
};

const regionalPhotoRules = {
  2: [
    [/\b(?:eggs?|poultry)\b/i, 'poultry-india'],
    [/\bODI\b|cricket/i, 'vizag-cricket'],
    [/\b(?:trains?|railways?|Renigunta)\b/i, 'vijayawada-rail'],
    [/\bTirumala\b|\bTTD\b/i, 'tirumala'],
    [/\bRK Beach\b|Navy Day|Visakha Utsav/i, 'vizag-beach'],
    [/\bVizag\b|Visakhapatnam|Visakha/i, 'vizag-city'],
    [/\bVijayawada\b/i, 'krishna-barrage'],
    [/\b(?:Amaravati|grievances?)\b/i, 'ap-secretariat'],
    [/\b(?:farms?|farmers|farming|agriculture|paddy)\b/i, 'andhra-farm'],
  ],
  3: [
    [/Bhadrachalam/i, 'bhadrachalam'],
    [/\bKhelo India\b|Lal Bahadur/i, 'hyderabad-sports'],
    [/\bRaidurg\b|transport planners|junctions/i, 'raidurg'],
    [/\bstepwells\b|Golconda/i, 'golconda'],
    [/\bphoto festival\b/i, 'charminar-landscape'],
    [/\bland resurvey\b|farmers|agriculture/i, 'telangana-farm'],
    [/\bOsmania\b/i, 'osmania-hospital'],
    [/\bWarangal\b/i, 'ramappa'],
    [/\bJangaon\b/i, 'telangana-farm'],
    [/\bHyderabad\b/i, 'hyderabad-city'],
  ],
};

const assignedRegionalPhotos = new Map(Object.values(regionalPhotos)
  .filter(photo => photo.storyId).map(photo => [photo.storyId, photo]));

function selectRegionalPhotos(stories) {
  const selected = new Map();
  const available = new Set(Object.keys(regionalPhotos).filter(id => !regionalPhotos[id].storyId));
  for (const story of stories) {
    if (story.sourceReport) continue;
    const assigned = story.photo ?? assignedRegionalPhotos.get(story.id);
    if (assigned) {
      selected.set(story.id, assigned);
      continue;
    }
    const match = regionalPhotoRules[story.cat].find(([term, id]) => available.has(id) && term.test(story.title[0]));
    if (match) {
      const id = match[1];
      selected.set(story.id, regionalPhotos[id]);
      available.delete(id);
    }
  }
  return selected;
}

function regionalImage(photo, description, lazy = false) {
  const load = lazy ? 'loading="lazy"' : 'fetchpriority="high"';
  return `<img src="/${escapeHtml(photo.file)}" width="${photo.width}" height="${photo.height}" alt="${escapeHtml(description)}" decoding="async" ${load}>`;
}

function regionalPhotoLabel(photo, labels) {
  if (photo.generated) return labels.generatedPhoto;
  if (photo.kind === 'event') return labels.eventPhoto;
  return photo.illustrative ? labels.illustrativePhoto : labels.filePhoto;
}

function regionalPhotoFigure(photo, labels, index) {
  if (!photo) return '';
  const description = photo.description[index];
  const label = regionalPhotoLabel(photo, labels);
  const credit = photo.generated ? 'The Desi Edition' : `<a href="${escapeHtml(photo.sourceUrl)}" rel="noopener noreferrer">${escapeHtml(photo.author)}</a>`;
  return `<figure class="story-photo regional-figure">${regionalImage(photo, description)}<figcaption>${label} · ${escapeHtml(description)} · ${credit}</figcaption></figure>`;
}

function regionalUrl({ id, lang, state, page }) {
  const query = new URLSearchParams();
  if (lang === 'te') query.set('lang', lang);
  if (state && state !== 'all') query.set('state', state);
  if (page > 1) query.set('page', page);
  return (id ? '/ap-ts/' + id : '/ap-ts') + (query.size ? '?' + query : '');
}

const regionalNavIcons = {
  home: 'M3 10.4 12 3l9 7.4V20H15v-6H9v6H3z',
  immigration: 'M6 3.5h12v17H6z M8.5 8.5h7m-7 4h7m-7 4h4.5',
  community: 'M14 8a3 3 0 1 0-6 0 3 3 0 0 0 6 0ZM4 20a7 7 0 0 1 14 0m-1-15a3 3 0 0 1 0 6m2 2a6 6 0 0 1 3 5',
  state: 'M12 21s-6.5-6-6.5-10.7a6.5 6.5 0 0 1 13 0C18.5 15 12 21 12 21ZM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
  bird: 'M20 11a7 7 0 0 1-7 7h-2l-4 3 1-4a7 7 0 0 1 0-12h5a7 7 0 0 1 7 6Z',
};

function regionalBrand(home, className) {
  return `<a class="brand ${className}" href="${home}" aria-label="The Desi Edition"><img src="/logo.svg" width="32" height="28" alt=""><span class="brand-copy"><span class="brand-name">The Desi</span><span class="brand-edition">Edition</span></span></a>`;
}

async function renderRegionalNews(url, env, head) {
  const lang = url.searchParams.get('lang') === 'te' ? 'te' : 'en';
  const labels = regionalCopy[lang];
  const i = lang === 'te' ? 1 : 0;
  const detailPath = url.pathname.replace(/\/$/, '').slice('/ap-ts'.length);
  const id = /^\/x-[a-f0-9]{32}$/.test(detailPath) ? detailPath.slice(1) : null;
  const requestedState = url.searchParams.get('state');
  const rows = env.BUCKET ? await readObject(env.BUCKET, AUTOMATION_ARTICLES) : null;
  const stories = publishedRegionalStories(rows);
  const photos = selectRegionalPhotos(stories);
  const indexed = id ? (await findIndexedStories(env.DB, [id])).get(id) : null;
  const story = id ? (indexed && isRegional(indexed) ? indexed : stories.find(item => item.id === id)) : null;
  const storyState = story ? (story.cat === 2 ? 'ap' : 'ts') : null;
  const state = storyState ?? (['ap', 'ts'].includes(requestedState) ? requestedState : 'all');
  const missing = Boolean(detailPath && !story);
  const title = missing ? labels.missing : story ? story.title[i] : (labels[state] ?? labels.title);
  const region = item => labels[item.cat === 2 ? 'ap' : 'ts'];
  const dateFormat = new Intl.DateTimeFormat(lang === 'te' ? 'te-IN' : 'en-US', {dateStyle:'long', timeZone:'UTC'});
  const metadata = item => {
    const date = new Date(item.publishedOn);
    const stamp = new Date(item.publishedAt);
    const hasStamp = Number.isFinite(item.publishedAt) && !Number.isNaN(stamp.valueOf());
    const dateTime = hasStamp ? stamp.toISOString() : item.publishedOn;
    const fallback = Number.isNaN(date.valueOf()) ? stamp : date;
    const time = Number.isNaN(fallback.valueOf()) ? '' : ` <span aria-hidden="true">·</span> <time datetime="${escapeHtml(dateTime)}"${hasStamp ? ' data-reader-time' : ''}>${dateFormat.format(fallback)}</time>`;
    return `<span class="x-feed-handle"><span>${region(item)}</span>${time}</span>`;
  };

  const categories = state === 'all' ? [2, 3] : [state === 'ap' ? 2 : 3];
  const requested = Number(url.searchParams.get('page'));
  const archive = detailPath ? { page: Number.isSafeInteger(requested) ? Math.max(1, requested) : 1 }
    : await archivedNewsPage(env.DB, categories, stories.filter(item => categories.includes(item.cat)), regionalPageSize, requested);
  const { page, lastPage } = archive;
  const language = escapeHtml(regionalUrl({ id, lang: lang === 'te' ? 'en' : 'te', state, page }));
  const back = escapeHtml(regionalUrl({ lang, state, page }));
  const locale = lang === 'te' ? '?lang=te' : '';
  const home = '/' + locale;
  const bird = '/bird' + locale;
  const languageLink = `<a class="story-language" href="${language}" lang="${lang === 'te' ? 'en' : 'te'}">${labels.alternate}</a>`;
  const links = [
    [labels.home, home, 'home'],
    [labels.immigration, '/?section=us-immigration' + (locale ? '&amp;lang=te' : ''), 'immigration'],
    [labels.community, '/?section=indians-in-america' + (locale ? '&amp;lang=te' : ''), 'community'],
    ...['ap', 'ts'].map(key => [labels[key], escapeHtml(regionalUrl({ lang, state: key })), 'state', key === state]),
    [labels.bird, bird, 'bird'],
  ];
  const tabs = links.map(([label, href, icon, active]) => `<a class="state-section-link regional-tab-${icon}" href="${href}"${active ? ' aria-current="page"' : ''}><span>${label}</span></a>`).join('');
  const rail = links.map(([label, href, icon, active]) => `<a class="x-rail-item" href="${href}" aria-label="${label}"${active ? ' aria-current="page"' : ''}><svg class="x-rail-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${regionalNavIcons[icon]}"/></svg><span>${label}</span></a>`).join('');
  const avatar = '<span class="x-feed-avatar" aria-hidden="true"><img src="/logo.svg" width="22" height="19" alt=""></span>';

  let content;
  if (missing) {
    content = `<div class="x-story-page-bar"><a class="x-story-back" href="${back}">${labels.back}</a></div>
      <div class="regional-section-heading"><h1>${escapeHtml(title)}</h1></div>`;
  } else if (story) {
    content = `<div class="x-story-page">
      <div class="x-story-page-bar"><a class="x-story-back" href="${back}">${labels.back}</a>${languageLink}</div>
      <article class="x-story-page-article regional-story">
        <div class="x-story-author">${avatar}<div class="x-story-identity">
          <div class="x-story-name-row"><strong>The Desi Edition</strong></div>${metadata(story)}
        </div></div>
        <h1 class="x-story-page-title">${escapeHtml(title)}</h1>
        ${regionalPhotoFigure(story.photo ?? photos.get(story.id), labels, i)}
        <div class="x-story-page-body">${story.body[i].map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}</div>
        <aside class="x-story-why"><h2>${labels.why}</h2><p>${escapeHtml(story.why[i])}</p></aside>
        ${renderStoryActions({
          id: story.id, title, href: regionalUrl({ id: story.id, lang }), lang,
          commentHref: '#story-discussion', compose: true,
        })}
      </article><div id="story-discussion">${notesWidget(story.id, lang)}</div></div>`;
  } else {
    const cards = archive.stories.map((item, index) => {
      const photo = item.photo ?? photos.get(item.id);
      const image = photo ? `<div class="story-card-photo">${regionalImage(photo, '', index > 0)}<span>${regionalPhotoLabel(photo, labels)}</span></div>` : '';
      const href = regionalUrl({ id: item.id, lang, state, page });
      return `<article class="story x-feed-post${photo ? '' : ' text-only'}">
        ${avatar}<div class="x-feed-content">
          <header class="x-feed-head"><strong class="x-feed-name">The Desi Edition</strong>${metadata(item)}</header>
          <a class="story-preview" href="${escapeHtml(href)}">
            <h2>${escapeHtml(item.title[i])}</h2><p class="summary">${escapeHtml(item.summary[i])}</p>${image}
            <span class="regional-open-story">${labels.read}</span>
          </a>
          ${renderStoryActions({
            id: item.id, title: item.title[i], href: regionalUrl({ id: item.id, lang }), lang,
            commentHref: href + '#story-discussion',
          })}
        </div>
      </article>`;
    }).join('');
    const newer = page > 1 ? `<a href="${escapeHtml(regionalUrl({ lang, state, page: page - 1 }))}">${labels.newer}</a>` : '';
    const older = page < lastPage ? `<a href="${escapeHtml(regionalUrl({ lang, state, page: page + 1 }))}">${labels.older}</a>` : '';
    content = `<nav id="nav" class="regional-feed-nav" aria-label="${labels.sections}">${tabs}</nav>
      <div class="section-title regional-section-heading"><h1>${escapeHtml(title)}</h1>${languageLink}</div>
      ${cards ? `<div class="feed regional-feed">${cards}</div>` : `<p class="regional-empty">${labels.empty}</p>`}
      ${newer || older ? `<nav class="regional-pages" aria-label="${labels.pages}">${newer}${older}</nav>` : ''}`;
  }

  const day = editionDay();
  const formattedDay = dateFormat.format(new Date(day));
  const mastDate = `<time datetime="${day}" data-reader-today>${formattedDay}</time>`;
  const account = '<span class="auth-slot" data-auth-slot></span>';
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${escapeHtml(title)} | The Desi Edition</title><link rel="stylesheet" href="/style.css?v=story-actions-1"><link rel="stylesheet" href="/auth.css?v=dev-release-1">${missing?'':'<script defer src="/analytics.js?v=filtered-visits"></script><script defer src="/story-actions.js?v=1"></script>'}
    <script defer src="/reader-time.js?v=2"></script><script defer src="/auth.js?v=dev-release-1"></script>${story?'<link rel="stylesheet" href="/notes.css?v=dev-release-1"><script defer src="/notes.js?v=dev-release-1"></script>':''}</head>
    <body class="x-app-body regional-edition${story ? ' is-reading-story' : ''}">
      <header class="x-mobile-mast">
        <div class="x-mobile-mast-row">${regionalBrand(home, 'brand-footer')}
          <div class="x-mobile-mast-actions"><a class="story-language" href="${bird}">${labels.bird}</a>${account}</div>
        </div>
        <div class="x-mobile-edition"><p class="tag x-mobile-tag">${labels.tagline}</p>${mastDate}</div>
      </header>
      <div class="x-shell">
        <aside class="x-left-rail" aria-label="${labels.sections}">
          <div class="x-rail-top">${regionalBrand(home, 'x-rail-brand')}
            <nav id="rail-nav" class="x-rail-nav" aria-label="${labels.sections}">${rail}</nav>
          </div><div class="x-rail-account">${account}</div>
        </aside>
        <main class="x-center-feed" data-analytics-page="${escapeHtml(regionalUrl(story ? { id:story.id } : { state }))}">${content}</main>
        ${story ? '' : `<aside class="x-right-rail regional-edition-sidebar" aria-label="${labels.title}">
          <div class="x-side-card x-utility-card">
            <p class="tag x-side-tagline">${labels.tagline}</p>
            <div class="x-utility-row"><span class="edition-stamp">${mastDate}</span></div>
            <a class="regional-briefing-link" href="${home}#briefing">${labels.briefing}</a>
          </div><footer class="x-side-footer">${regionalBrand(home, 'brand-footer')}</footer>
        </aside>`}
      </div>
    </body></html>`;
  return new Response(head ? null : html, { status: missing ? 404 : 200, headers: {
    'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
  } });
}
