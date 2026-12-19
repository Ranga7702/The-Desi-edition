const regionalPageSize = 18;

function publishedRegionalStories(rows) {
  return (rows ?? []).filter(story => story.status === 'published' && isRegional(story) && validStoryBody(story.body))
    .sort((first, second) => String(second.publishedOn).localeCompare(String(first.publishedOn)));
}
const regionalCopy = {
  en: {
    title: 'Regional News', home: 'Home', ap: 'Andhra Pradesh', ts: 'Telangana',
    read: 'Read full story', back: 'Back to stories', why: 'Why it matters',
    older: 'Older stories', newer: 'Newer stories', empty: 'Stories will appear here as they are published.',
    missing: 'Story unavailable', sections: 'Filter by state', pages: 'More stories', alternate: 'తెలుగు',
    eventPhoto: 'Event photo', filePhoto: 'File photo', illustrativePhoto: 'Illustrative photo', generatedPhoto: 'AI illustration',
    resized: 'Resized for display', cropped: 'Cropped and resized',
  },
  te: {
    title: 'ప్రాంతీయ వార్తలు', home: 'ముఖపుట', ap: 'ఆంధ్రప్రదేశ్', ts: 'తెలంగాణ',
    read: 'పూర్తి కథనం చదవండి', back: 'వార్తలకు తిరిగి వెళ్లండి', why: 'ఈ వార్త ఎందుకు ముఖ్యం?',
    older: 'పాత కథనాలు', newer: 'కొత్త కథనాలు', empty: 'కథనాలు ప్రచురితమైన వెంటనే ఇక్కడ కనిపిస్తాయి.',
    missing: 'కథనం అందుబాటులో లేదు', sections: 'రాష్ట్రాన్ని ఎంచుకోండి', pages: 'మరిన్ని కథనాలు', alternate: 'English',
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
  return `<figure class="regional-figure">${regionalImage(photo, description)}<figcaption>${label} · ${escapeHtml(description)} · ${credit}</figcaption></figure>`;
}

function regionalUrl({ id, lang, state, page }) {
  const query = new URLSearchParams();
  if (lang === 'te') query.set('lang', lang);
  if (state && state !== 'all') query.set('state', state);
  if (page > 1) query.set('page', page);
  return (id ? '/ap-ts/' + id : '/ap-ts') + (query.size ? '?' + query : '');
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
    return `<p class="regional-meta"><span>${region(item)}</span>${time}</p>`;
  };

  const categories = state === 'all' ? [2, 3] : [state === 'ap' ? 2 : 3];
  const requested = Number(url.searchParams.get('page'));
  const archive = detailPath ? { page: Number.isSafeInteger(requested) ? Math.max(1, requested) : 1 }
    : await archivedNewsPage(env.DB, categories, stories.filter(item => categories.includes(item.cat)), regionalPageSize, requested);
  const { page, lastPage } = archive;
  const language = escapeHtml(regionalUrl({ id, lang: lang === 'te' ? 'en' : 'te', state, page }));
  const back = escapeHtml(regionalUrl({ lang, state, page }));

  let content;
  if (missing) {
    content = `<h1 class="regional-heading">${title}</h1><a href="${back}">${labels.back}</a>`;
  } else if (story) {
    content = `<a class="regional-back" href="${back}">${labels.back}</a><article class="regional-article">${metadata(story)}
      <h1 class="regional-heading">${escapeHtml(title)}</h1>${regionalPhotoFigure(story.photo ?? photos.get(story.id), labels, i)}
      <div class="regional-body">${story.body[i].map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}</div>
      <aside><h2>${labels.why}</h2><p>${escapeHtml(story.why[i])}</p></aside></article>${notesWidget(story.id, lang)}`;
  } else {
    const tabs = ['ap', 'ts'].map(key => `<a href="${escapeHtml(regionalUrl({ lang, state: key }))}"${state === key ? ' aria-current="page"' : ''}>${labels[key]}</a>`).join('');
    const cards = archive.stories.map(item => {
      const photo = item.photo ?? photos.get(item.id);
      const image = photo ? `<div class="regional-card-photo">${regionalImage(photo, '', true)}<span>${regionalPhotoLabel(photo, labels)}</span></div>` : '';
      return `<article class="regional-card"><a href="${escapeHtml(regionalUrl({ id: item.id, lang, state, page }))}">
        ${image}<div class="regional-card-copy">
        ${metadata(item)}<h2>${escapeHtml(item.title[i])}</h2><p class="regional-excerpt">${escapeHtml(item.summary[i])}</p>
        <span class="regional-read">${labels.read}</span></div></a></article>`;
    }).join('');
    const newer = page > 1 ? `<a href="${escapeHtml(regionalUrl({ lang, state, page: page - 1 }))}">${labels.newer}</a>` : '';
    const older = page < lastPage ? `<a href="${escapeHtml(regionalUrl({ lang, state, page: page + 1 }))}">${labels.older}</a>` : '';
    content = `<h1 class="regional-heading">${title}</h1><nav class="regional-tabs" aria-label="${labels.sections}">${tabs}</nav>
      ${cards ? `<div class="regional-grid">${cards}</div>` : `<p class="regional-empty">${labels.empty}</p>`}
      ${newer || older ? `<nav class="regional-pages" aria-label="${labels.pages}">${newer}${older}</nav>` : ''}`;
  }

  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>${escapeHtml(title)} | The Desi Edition</title><link rel="stylesheet" href="/style.css?v=dev-release-1"><link rel="stylesheet" href="/auth.css?v=dev-release-1">${missing?'':'<script defer src="/analytics.js?v=filtered-visits"></script><script defer src="/reader-time.js?v=1"></script>'}<script defer src="/auth.js?v=dev-release-1"></script>${story?'<link rel="stylesheet" href="/notes.css?v=dev-release-1"><script defer src="/notes.js?v=dev-release-1"></script>':''}</head><body>
    <header class="mast wrap regional-mast"><div class="utility"><a href="/">${labels.home}</a><div class="regional-utility-actions"><a href="/bird${lang === 'te' ? '?lang=te' : ''}">${lang === 'te' ? 'బర్డ్' : 'Bird'}</a><a href="${language}" lang="${lang === 'te' ? 'en' : 'te'}">${labels.alternate}</a><span class="auth-slot" data-auth-slot></span></div></div>
    <a class="brand" href="/" aria-label="The Desi Edition home"><img src="/logo.svg" width="58" height="52" alt=""><span class="brand-copy"><span class="brand-name">The Desi</span><span class="brand-edition">Edition</span></span></a></header>
    <main class="wrap regional-main${story ? ' regional-detail' : ''}" data-analytics-page="${escapeHtml(regionalUrl(story?{id:story.id}:{state}))}">${content}</main>
    <footer class="wrap"><a class="brand brand-footer" href="/" aria-label="The Desi Edition home"><img src="/logo.svg" width="38" height="34" alt=""><span class="brand-copy"><span class="brand-name">The Desi</span><span class="brand-edition">Edition</span></span></a></footer></body></html>`;
  return new Response(head ? null : html, { status: missing ? 404 : 200, headers: {
    'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
  } });
}
