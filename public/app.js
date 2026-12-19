const $ = id => document.getElementById(id);
const topics = ['US Immigration', 'Indians in America', 'Andhra Pradesh', 'Telangana'];
const te = {
 'National':'అమెరికా అంతటా', 'Discuss on Bird':'బర్డ్‌లో ఈ కథనంపై చర్చ', 'Open discussion':'చర్చ తెరవండి', 'Bird':'బర్డ్',
 'Choose news location':'వార్తల కోసం ప్రాంతాన్ని ఎంచుకోండి',
 'News location':'వార్తల ప్రాంతం',
 'Metro areas':'నగర ప్రాంతాలు',
 'U.S. states and districts':'అమెరికా రాష్ట్రాలు, జిల్లాలు',
 'Use my current location':'నా ప్రస్తుత స్థానాన్ని ఉపయోగించండి',
 'Finding your area…':'మీ ప్రాంతాన్ని గుర్తిస్తున్నాం…',
 'Location access was blocked. Choose an area from the list.':'స్థానాన్ని తెలుసుకోవడానికి అనుమతి లేదు. జాబితా నుంచి ప్రాంతాన్ని ఎంచుకోండి.',
 'Could not detect your area. Choose an area from the list.':'మీ ప్రాంతాన్ని గుర్తించలేకపోయాం. జాబితా నుంచి ప్రాంతాన్ని ఎంచుకోండి.',
 'No stories match this section.':'ఈ విభాగంలో కథనాలు లేవు.',
 'Latest News':'తాజా వార్తలు', 'View section':'విభాగాన్ని చూడండి', 'More stories':'మరిన్ని వార్తలు',
 'Event photo':'కార్యక్రమ దృశ్యం', 'File photo':'పాత చిత్రం', 'Illustrative photo':'ప్రతీకాత్మక చిత్రం', 'AI illustration':'ఏఐ దృశ్యచిత్రం',
 'Older stories':'పాత కథనాలు', 'Newer stories':'కొత్త కథనాలు',
 'From X':'ఎక్స్‌లో వార్తలు','From the archive':'పాత కథనాలు','Demo Edition':'నమూనా సంచిక','Account':'ఖాతా','Saved':'సేవ్ చేసినవి','A daily read for Indians in World':'ప్రపంచంలోని భారతీయుల కోసం వార్తలు','THE DAILY BRIEFING':'రోజువారీ వార్తలు','The Morning Briefing':'ఉదయ వార్తలు','Hear the stories in this edition in English or Telugu.':'ఈ సంచికలోని వార్తలను ఇంగ్లీష్ లేదా తెలుగులో వినండి.','Play briefing':'వార్తలు వినండి','Personalize':'మీ ఎంపికలు','Top Stories':'ముఖ్య వార్తలు','US Immigration':'అమెరికా ఇమిగ్రేషన్','Indians in America':'అమెరికాలో భారతీయులు','Andhra Pradesh':'ఆంధ్రప్రదేశ్','Telangana':'తెలంగాణ','Why it matters':'ఇది ఎందుకు ముఖ్యం','Resized':'పరిమాణం మార్చిన చిత్రం','Save story':'వార్తను సేవ్ చేయండి','Save':'సేవ్','Repost':'రీపోస్ట్','Like':'లైక్','Share':'షేర్','Discuss':'చర్చ','Back':'వెనక్కి','Back to feed':'ఫీడ్‌కు వెనక్కి','Related stories':'సంబంధిత కథనాలు','Saved stories':'సేవ్ చేసిన వార్తలు','Regional news':'ప్రాంతీయ వార్తలు','View all':'అన్నీ చూడండి','Sources':'ఆధారాలు','Live audio':'ప్రత్యక్ష ఆడియో','Paused':'ఆగింది','Play chapter':'విభాగం వినండి','Pause / resume':'ఆపండి / కొనసాగించండి','Next chapter':'తదుపరి వార్త','Transcript':'వచన సారాంశం','Saved stories will appear here.':'సేవ్ చేసిన వార్తలు ఇక్కడ కనిపిస్తాయి.','Choose Northern Virginia to see local coverage.':'స్థానిక వార్తల కోసం ఉత్తర వర్జీనియా ఎంచుకోండి.'};
const stories = [...xHighlights, ...editionStories, ...sampleStories];
let publishedStories = [];
let publishedFeedSnapshot;
let publishedFeedETag;
let loadingPublishedFeed = false;
const browserLang = (navigator.languages ?? [navigator.language]).some(l => /^te\b/i.test(String(l ?? ''))) ? 'te' : 'en';
const defaults = {lang:browserLang,area:'national',locationMode:'auto',topics:[0,1,2,3],topicVersion:2};
function restore(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
let prefs={...defaults,...restore('edition-prefs',{})}, saved=restore('edition-saved',[]), reposted=restore('edition-reposted',[]), liked=restore('edition-liked',[]);
if (!Array.isArray(prefs.topics)) prefs.topics = defaults.topics;
if (prefs.topicVersion !== 2) {
 prefs = {...prefs, topicVersion:2, topics:prefs.topics.includes(2) ? [...new Set([...prefs.topics, 3])] : prefs.topics};
}
if (!prefs.area) {
 const area = prefs.metro === 'Northern Virginia' ? 'metro:northern-virginia' : 'national';
 prefs = {...prefs, area, locationMode:'auto'};
}
const usSectionNames = ['us-immigration', 'indians-in-america'];
const initialSection = usSectionNames.indexOf(new URLSearchParams(location.search).get('section'));
const initialNewsPage = Number(new URLSearchParams(location.search).get('news-page'));
let usArchive = null;
let usMore = [];
const storyRequests = new Set();
let filter=initialSection === -1 ? 'all' : initialSection, queue=[], chapter=0, speech, speed=1;
const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
const queryLang = new URLSearchParams(location.search).get('lang');
if (queryLang === 'te' || queryLang === 'en') { prefs.lang = queryLang; save('edition-prefs', prefs); }
const t=label=>prefs.lang==='te' ? te[label]??label : label;
const localized=pair=>pair[prefs.lang==='te'?1:0];
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const isDemoEdition = /^\/demo-edition\/?$/.test(location.pathname);
function storyUrl(story) {
 return story.regional
  ? '/ap-ts/' + story.id + (prefs.lang === 'te' ? '?lang=te' : '')
  : '/article/' + story.id + (prefs.lang === 'te' ? '?lang=te' : '');
}
function loginUrlFor(nextPath) {
 const params = new URLSearchParams();
 params.set('next', nextPath);
 if (prefs.lang === 'te') params.set('lang', 'te');
 return '/login?' + params.toString();
}
function requestedArticleId() {
 const match = location.pathname.match(/^\/article\/([a-z0-9-]+)\/?$/i);
 if (match) return match[1];
 return location.hash.slice(1);
}
function clearArticleLocation(sectionUrl = null) {
 if (sectionUrl) {
  history.replaceState(null, '', sectionUrl);
  return;
 }
 if (/^\/article\/([a-z0-9-]+)\/?$/i.test(location.pathname)) {
  history.pushState(null, '', isDemoEdition ? '/demo-edition' : '/');
 } else if (location.hash) {
  history.replaceState(null, '', location.pathname + location.search);
 }
}
function selectedLocation(value) {
 const [kind, id] = value.split(':');
 if (kind === 'metro' && Object.hasOwn(metros, id)) return {state:metros[id][1], metro:id, label:metros[id][0]};
 if (kind === 'state' && Object.hasOwn(states, id)) return {state:id, label:states[id]};
 return {label:t('National')};
}
function localityRank(story) {
 const area = selectedLocation(prefs.area);
 if (!area.state || !story.location) return 0;
 if (story.location.state !== area.state) return -1;
 return area.metro && area.metro === story.location.metro ? 2 : 1;
}
function orderByLocation(list, includeOtherStates = false) {
 return list.filter(story => includeOtherStates || localityRank(story) >= 0).sort((a,b) => localityRank(b) - localityRank(a));
}
const matchesSection = story => filter === 'all' || story.cat === filter || story.alsoTopic === filter;
const visibleStories = (includeOtherStates = false) => orderByLocation([
 ...publishedStories.filter(story => !story.regional || (filter === 'all' && story.featured === true)), ...editionStories,
], includeOtherStates);
function currentTopStories() {
 const latestDay = publishedStories.reduce((day, story) => story.publishedOn > day ? story.publishedOn : day, '');
 if (!latestDay) return orderByLocation(editionStories, true).filter(story => story.featured !== false).slice(0, 4);
 const ranked = publishedStories.filter(story => story.publishedOn === latestDay).sort((a, b) =>
  localityRank(b) - localityRank(a)
  || Number(b.featured === true) - Number(a.featured === true)
  || (b.publishedAt ?? 0) - (a.publishedAt ?? 0)
 );
 const sections = new Set();
 const picks = ranked.filter(story => {
  if (sections.has(story.cat)) return false;
  sections.add(story.cat);
  return true;
 });
 const selected = new Set(picks.map(story => story.id));
 return [...picks, ...ranked.filter(story => !selected.has(story.id))].slice(0, 4);
}
const storySection = story => story.section ? localized(story.section) : t(topics[story.cat]);
function sectionHref(category, page = 1) {
 const state = {2: 'ap', 3: 'ts'}[category];
 if (state) return '/ap-ts?state=' + state + (prefs.lang === 'te' ? '&lang=te' : '');
 return '/?section=' + usSectionNames[category] + (page > 1 ? '&news-page=' + page : '');
}
function trackReaderPage() {
 const path = isDemoEdition ? '/demo-edition' : usSectionNames[filter] ? sectionHref(filter) : '/';
 window.desiPageView?.(path);
}
function formatEditionDate(day) {
 return new Intl.DateTimeFormat(prefs.lang === 'te' ? 'te-IN' : 'en-US', {
  dateStyle:'long', timeZone:'UTC'
 }).format(new Date(day));
}
let lastNavBox = null;
let lastRenderedFilter = null;
function railIcon(kind, active = false) {
 if (kind === 'home' && active) {
  return '<svg class="x-rail-icon" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.8 3 10v10.2A1.8 1.8 0 0 0 4.8 22h4.7v-6.2a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V22h4.7a1.8 1.8 0 0 0 1.8-1.8V10l-9-7.2Z"/><circle cx="19" cy="5" r="3" fill="#1d9bf0"/></svg>';
 }
 if (kind === 'saved' && active) {
  return '<svg class="x-rail-icon" width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5.5 4.2A2.2 2.2 0 0 1 7.7 2h8.6a2.2 2.2 0 0 1 2.2 2.2v17.2l-6.5-4.6-6.5 4.6V4.2Z"/></svg>';
 }
 const paths = {
  home:'M12 3.2 3 10.4V20a1 1 0 0 0 1 1h5.5v-6h5v6H20a1 1 0 0 0 1-1v-9.6l-9-7.2Z',
  visa:'M6 3.5h12A1.5 1.5 0 0 1 19.5 5v14a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 19V5A1.5 1.5 0 0 1 6 3.5Zm2.5 5h7m-7 4h7m-7 4h4.5',
  community:'M15 8.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Zm-10 11a6.5 6.5 0 0 1 13 0m2.5-10a2.5 2.5 0 1 1-2.5 2.5',
  state:'M12 21s-6-5.6-6-10.5a6 6 0 1 1 12 0C18 15.4 12 21 12 21Zm0-8.5a2 2 0 1 0-2-2 2 2 0 0 0 2 2Z',
  bird:'M20 11a7 7 0 0 1-7 7h-2l-4 3 .8-4A7 7 0 0 1 7 5h6a7 7 0 0 1 7 6Z',
  saved:'M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V20l-6-4-6 4Z',
  edition:'M12 3l2.2 4.8L19 10l-4.8 2.2L12 17l-2.2-4.8L5 10l4.8-2.2L12 3Z',
  prefs:'M4 7h16M4 17h16M9 4v6M15 14v6',
 };
 const badge = kind === 'bird' ? '<circle cx="19.5" cy="5.5" r="2.8" fill="#1d9bf0" stroke="none"/>' : '';
 return `<svg class="x-rail-icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[kind] ?? paths.home}"/>${badge}</svg>`;
}
function positionNavIndicator(animate) {
 const nav = $('nav');
 const active = nav?.querySelector('.active');
 const bar = nav?.querySelector('.x-nav-indicator');
 if (!nav || !bar) return;
 if (!active) {
  bar.style.opacity = '0';
  lastNavBox = null;
  return;
 }
 const label = active.querySelector('span') || active;
 const left = active.offsetLeft + label.offsetLeft;
 const width = label.offsetWidth;
 bar.style.opacity = '1';
 if (animate && lastNavBox) {
  bar.style.transition = 'none';
  bar.style.transform = `translateX(${lastNavBox.left}px)`;
  bar.style.width = `${lastNavBox.width}px`;
  bar.offsetWidth;
  bar.style.transition = 'transform .28s cubic-bezier(.22,1,.36,1), width .28s cubic-bezier(.22,1,.36,1), opacity .16s ease';
 } else {
  bar.style.transition = 'none';
 }
 bar.style.transform = `translateX(${left}px)`;
 bar.style.width = `${width}px`;
 lastNavBox = { left, width };
}
document.fonts?.ready.then(() => positionNavIndicator(false));
function render(){
 document.documentElement.lang=prefs.lang;
 const editionDate = $('edition-date');
 editionDate.textContent = formatEditionDate(editionDate.dateTime);
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 const area = selectedLocation(prefs.area);
 $('metro').textContent = area.label;
 $('edition').setAttribute('aria-label', t('Choose news location') + ' · ' + area.label);
 $('language').textContent=prefs.lang==='te'?'తెలుగు / English':'English / తెలుగు';
 const navEl = $('nav');
 const prevActive = navEl.querySelector('.active');
 if (prevActive) {
  const prevLabel = prevActive.querySelector('span') || prevActive;
  lastNavBox = { left: prevActive.offsetLeft + prevLabel.offsetLeft, width: prevLabel.offsetWidth };
 }
 const filterChanged = lastRenderedFilter !== null && lastRenderedFilter !== filter;
 lastRenderedFilter = filter;
 navEl.innerHTML = ['Top Stories', ...topics].map((label, i) => {
  const category = i - 1;
  if (category >= 2 && !isDemoEdition) {
   return `<a class="state-section-link" href="${esc(sectionHref(category))}"><span>${t(label)}</span></a>`;
  }
  const active = category === -1 ? filter === 'all' : filter === category;
  return `<button data-filter="${category}" class="${active ? 'active' : ''}"><span>${t(label)}</span></button>`;
 }).join('') + '<a class="state-section-link" href="/bird'+(prefs.lang === 'te' ? '?lang=te' : '')+'"><span>'+t('Bird')+'</span></a><span class="x-nav-indicator" aria-hidden="true"></span>';
 positionNavIndicator(filterChanged);
 const railNav = $('rail-nav');
 if (railNav) {
  const railIcons = ['home', 'visa', 'community', 'state', 'state'];
  railNav.innerHTML = ['Top Stories', ...topics].map((label, i) => {
   const category = i - 1;
   const active = category === -1 ? filter === 'all' : filter === category;
   const iconHtml = railIcon(railIcons[i], active);
   if (category >= 2 && !isDemoEdition) {
    return `<a class="x-rail-item" href="${esc(sectionHref(category))}">${iconHtml}<span>${t(label)}</span></a>`;
   }
   return `<button type="button" data-filter="${category}" class="x-rail-item${active ? ' active' : ''}">${iconHtml}<span>${t(label)}</span></button>`;
  }).join('')
   + `<a class="x-rail-item" href="/bird${prefs.lang === 'te' ? '?lang=te' : ''}">${railIcon('bird')}<span>${t('Bird')}</span></a>`
   + `<button type="button" class="x-rail-item${filter === 'saved' ? ' active' : ''}" data-trigger="saved">${railIcon('saved', filter === 'saved')}<span>${t('Saved')}</span></button>`
   + `<button type="button" class="x-rail-item" data-trigger="prefs">${railIcon('prefs')}<span>${t('Personalize')}</span></button>`;
 }
 const editionFeed = isDemoEdition ? editionStories : visibleStories(filter === 1 || filter === 'all');
 const olderEdition = usArchive?.category === filter ? usArchive : null;
 const list = filter === 'saved' ? stories.filter(s => saved.includes(s.id))
  : olderEdition ? orderByLocation(olderEdition.stories, true)
  : filter === 'all' && !isDemoEdition ? currentTopStories()
  : editionFeed.filter(story => matchesSection(story) && (filter !== 'all' || story.featured !== false));
 $('feed-title').textContent=filter==='all'?t(isDemoEdition ? 'Demo Edition' : 'Top Stories'):filter==='saved'?t('Saved'):t(topics[filter]);
 const feedEl = $('feed');
 feedEl.classList.toggle('single',list.length===1);
 feedEl.classList.toggle('four-stories',list.length===4);
 if (filterChanged) {
  feedEl.classList.remove('x-feed-animate');
  feedEl.offsetWidth;
  feedEl.classList.add('x-feed-animate');
 }
 feedEl.innerHTML = list.map(story => storyCard(story)).join('') ||
  '<p>'+t(filter==='saved'?'Saved stories will appear here.':'No stories match this section.')+'</p>';
 const page = olderEdition?.page ?? 1;
 const more = olderEdition ? page < olderEdition.lastPage : usMore[filter];
 const newer = page > 1 ? `<a href="${sectionHref(filter, page-1)}">${t('Newer stories')}</a>` : '';
 const older = more ? `<a href="${sectionHref(filter, page+1)}">${t('Older stories')}</a>` : '';
 $('us-news-pages').innerHTML = isDemoEdition || (!newer && !older) ? '' : `<nav class="regional-pages">${newer}${older}</nav>`;

 renderLatestStories(list);
 renderLocationCoverage(list, area);
 renderRightPanels(area);

 const archive = isDemoEdition || filter === 'saved' || olderEdition ? []
  : orderByLocation(sampleStories).filter(matchesSection);
 $('story-archive').hidden = archive.length === 0;
 $('archive-feed').innerHTML = archive.map(story => storyCard(story, false)).join('');
}
function renderSavedSidePanel() {
 const panel = $('right-saved-panel');
 if (!panel) return;
 const items = stories.filter(s => saved.includes(s.id));
 panel.innerHTML = `<div class="x-side-card-head x-side-head-row"><h2 id="right-saved-title">${t('Saved stories')}</h2><span class="x-side-count">${items.length}</span></div>`
  + (items.length
   ? `<ul class="x-side-mini-list">${items.slice(0, 3).map(s => {
     const href = storyUrl(s);
     return `<li><a href="${href}"><strong>${esc(localized(s.title))}</strong><span>${esc(storySection(s))}</span></a></li>`;
    }).join('')}</ul>` + (items.length > 3 ? `<button type="button" class="x-side-more-btn" data-trigger="saved">${t('View all')} (${items.length})</button>` : '')
   : `<p class="x-side-empty">${t('Saved stories will appear here.')}</p>`);
}
function renderRightPanels(area) {
 renderSavedSidePanel();
 const regional = $('right-regional-panel');
 if (!regional) return;
 const langQ = prefs.lang === 'te' ? '&lang=te' : '';
 regional.innerHTML = `<div class="x-side-card-head"><h2 id="right-regional-title">${t('Regional news')}</h2></div>
  <p class="x-side-tagline">${esc(area.label)} · ${t('Andhra Pradesh')} & ${t('Telangana')}</p>
  <div class="x-regional-links">
   <a href="/ap-ts?state=ap${langQ}">${t('Andhra Pradesh')} →</a>
   <a href="/ap-ts?state=ts${langQ}">${t('Telangana')} →</a>
  </div>`;
}
function renderLatestStories(topStories) {
 const latest = $('latest-news');
 latest.hidden = isDemoEdition || filter !== 'all' || !publishedStories.length;
 if (latest.hidden) return;
 const container = $('latest-sections');
 const expanded = new Set(Array.from(container.querySelectorAll('details[open]'), group => group.dataset.category));
 const featuredIds = new Set(topStories.map(story => story.id));
 const items = orderByLocation(publishedStories.filter(story => !featuredIds.has(story.id)), true);
 latest.hidden = !items.length;
 container.innerHTML = topics.map((topic, category) => {
  const stories = items.filter(story => story.cat === category);
  if (!stories.length) return '';
  const first = stories.slice(0, 3);
  const rest = stories.slice(3);
  const cards = entries => entries.map(story => storyCard(story, true, true)).join('');
  const label = t(topic);
  return `<section class="latest-section" aria-labelledby="latest-label-${category}">
   <div class="latest-section-heading"><h3 id="latest-label-${category}">${label}</h3>
   <a href="${esc(sectionHref(category))}" aria-label="${t('View section')} ${label}">${t('View section')}</a></div>
   <div class="compact-feed latest-grid">${cards(first)}</div>
   ${rest.length ? `<details class="latest-more" data-category="${category}"${expanded.has(String(category)) ? ' open' : ''}>
     <summary>${t('More stories')} (${rest.length})</summary><div class="compact-feed latest-grid">${cards(rest)}</div></details>` : ''}
  </section>`;
 }).join('');
}
function renderLocationCoverage(list, area) {
 const coverage = $('location-coverage');
 if (!coverage) return;
 coverage.hidden = isDemoEdition || !area.state || (filter !== 'all' && filter !== 1);
 if (coverage.hidden) return;
 const ranked = list.reduce((best, story) => Math.max(best, localityRank(story)), 0);
 if (prefs.lang === 'te') {
  coverage.textContent = ranked === 2 ? area.label + ' పరిసర ప్రాంత వార్తలు ముందు ఉన్నాయి.'
   : ranked === 1 ? states[area.state] + ' రాష్ట్ర వార్తలు ముందు ఉన్నాయి.'
     : area.label + ' ప్రాంత కథనాలు అందుబాటులోకి వచ్చే వరకు జాతీయ వార్తలు చూపిస్తున్నాం.';
 } else {
  coverage.textContent = ranked === 2 ? 'Stories near ' + area.label + ' appear first.'
   : ranked === 1 ? states[area.state] + ' stories appear first.'
     : 'Showing national coverage while we look for stories near ' + area.label + '.';
 }
}
const xVerifiedBadge = size => `<svg class="x-verified-badge" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#143b32"/><path d="m8.8 12.3 2.1 2.1 4.5-4.8" fill="none" stroke="#fffefa" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const xHeartPaths = {
 on:'M20.884 13.19c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z',
 off:'M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z',
};
const xBookmarkPaths = {
 on:'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5z',
 off:'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z',
};
function triggerIconPop(el) {
 if (!el) return;
 el.classList.remove('is-pop');
 el.offsetWidth;
 el.classList.add('is-pop');
}
function syncStoryAction(attr, id, active, paths, triggerBtn) {
 document.querySelectorAll(`[${attr}="${id}"]`).forEach(el => {
  el.setAttribute('aria-pressed', String(active));
  if (el.classList.contains('x-archive-save')) {
   el.textContent = active ? '♥' : '♡';
  } else if (paths) {
   const p = el.querySelector('path');
   if (p) p.setAttribute('d', active ? paths.on : paths.off);
  }
 });
 triggerIconPop(triggerBtn);
 if (attr === 'data-save') renderSavedSidePanel();
}
function storyActionBar(story, title, href, compactReply = false) {
 const isSaved = saved.includes(story.id);
 const isReposted = reposted.includes(story.id);
 const isLiked = liked.includes(story.id);
 const xIcon = d => `<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${d}"/></svg>`;
 const replyIcon = xIcon('M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13H9.756z');
 const repostIcon = xIcon('M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z');
 const likeIcon = xIcon(isLiked ? xHeartPaths.on : xHeartPaths.off);
 const bookmarkIcon = xIcon(isSaved ? xBookmarkPaths.on : xBookmarkPaths.off);
 const shareIcon = xIcon('M12 2.59l5.7 5.7-1.41 1.42L13 6.41V16h-2V6.41l-3.3 3.3-1.41-1.42L12 2.59zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z');
 const replyControl = compactReply
  ? `<button type="button" class="x-feed-action x-feed-reply" data-focus-bird aria-label="${t('Discuss')}"><span class="x-feed-halo">${replyIcon}</span></button>`
  : `<a class="x-feed-action x-feed-reply" href="${href}" aria-label="${t('Discuss')}"><span class="x-feed-halo">${replyIcon}</span></a>`;
 return `<div class="x-feed-actions">
  ${replyControl}
  <button type="button" class="x-feed-action x-feed-repost" data-repost="${story.id}" aria-label="${t('Repost')}" aria-pressed="${isReposted}"><span class="x-feed-halo">${repostIcon}</span></button>
  <button type="button" class="x-feed-action x-feed-like" data-like="${story.id}" aria-label="${t('Like')}" aria-pressed="${isLiked}"><span class="x-feed-halo">${likeIcon}</span></button>
  <button type="button" class="bookmark x-feed-action x-feed-bookmark" data-save="${story.id}" aria-label="${t('Save story')}" aria-pressed="${isSaved}"><span class="x-feed-halo">${bookmarkIcon}</span></button>
  <button type="button" class="x-feed-action x-feed-share" data-share="${story.id}" data-share-title="${title}" data-share-url="${esc(href)}" aria-label="${t('Share')}"><span class="x-feed-halo">${shareIcon}</span></button>
 </div>`;
}
function storyCard(story, withPhoto = true, compact = false) {
 const href = storyUrl(story);
 const heading = compact ? 'h4' : 'h3';
 const title = esc(localized(story.title));
 const isSaved = saved.includes(story.id);
 if (!withPhoto && !compact) {
  return `<article class="story x-archive-item">
   <a class="story-preview" href="${href}"><${heading}>${title}</${heading}><p class="x-archive-meta">${esc(storySection(story))}</p></a>
   <button type="button" class="bookmark x-archive-save" data-save="${story.id}" aria-label="${t('Save story')}" aria-pressed="${isSaved}">${isSaved ? '♥' : '♡'}</button>
  </article>`;
 }
 const photo = withPhoto && story.img
  ? `<a class="story-card-photo" href="${href}" aria-label="${title}"><img src="/${esc(story.img)}" alt=""${compact ? ' loading="lazy"' : ''}>${story.imageLabel ? `<span>${t(story.imageLabel)}</span>` : ''}</a>`
  : '';
 const metaDate = story.publishedOn ? ' · ' + formatEditionDate(story.publishedOn) : '';
 return `<article class="story x-feed-post${photo ? '' : ' text-only'}">
  <div class="x-feed-avatar" aria-hidden="true"><img src="/logo.svg" width="22" height="19" alt=""></div>
  <div class="x-feed-content">
   <header class="x-feed-head">
    <span class="x-feed-name"><strong>The Desi Edition</strong>${xVerifiedBadge(15)}</span>
    <span class="x-feed-handle">@desiedition · ${esc(storySection(story))}${esc(metaDate)}</span>
   </header>
   <a class="story-preview" href="${href}"><${heading}>${title}</${heading}><p class="summary">${esc(localized(story.summary))}</p></a>
   ${photo}
   ${storyActionBar(story, title, href)}
  </div>
 </article>`;
}
function open(html){$('panel').innerHTML=html;if(!$('dialog').open)$('dialog').showModal()}
function photoCredit(photo) {
 if (!photo) return '';
 const [description, author, original] = photo;
 return '<figcaption>'+esc(localized(description))+' · <a href="'+esc(original)+'" target="_blank" rel="noopener">'+esc(author)+'</a></figcaption>';
}
let savedFeedScrollY = 0;
function updateReadingProgress() {
 if (!document.body.classList.contains('is-reading-story')) return;
 const bar = $('reading-progress');
 const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
 const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
 if (bar) bar.style.transform = `scaleX(${ratio})`;
 const floatBack = document.querySelector('.x-floating-back');
 if (floatBack) floatBack.hidden = window.scrollY < 220;
}
function closeStoryView() {
 const view = $('story-view');
 if (!view) return false;
 const wasOpen = !view.hidden;
 document.body.classList.remove('is-reading-story');
 view.hidden = true;
 view.classList.remove('x-story-animate');
 view.innerHTML = '';
 $('nav').hidden = false;
 $('news').hidden = false;
 renderLatestStories(publishedStories.length ? currentTopStories() : editionStories);
 positionNavIndicator(false);
 if (wasOpen) {
  const feedEl = $('feed');
  feedEl.classList.remove('x-feed-animate');
  feedEl.offsetWidth;
  feedEl.classList.add('x-feed-animate');
  requestAnimationFrame(() => window.scrollTo({ top: savedFeedScrollY, behavior: 'auto' }));
 }
 return wasOpen;
}
let activeStoryRouteId = null;
async function storyRoute(skipScroll = false){
 const id = requestedArticleId();
 const view = $('story-view');
 if(!id || !view)return false;
 activeStoryRouteId = id;
 const langQuery = prefs.lang === 'te' ? '?lang=te' : '';
 let s = stories.find(item=>item.id===id);
 try {
  const response = await fetch('/api/articles/' + encodeURIComponent(id), { credentials: 'same-origin' });
  if (activeStoryRouteId !== id || requestedArticleId() !== id) return false;
  if (response.status === 401) {
   location.replace(loginUrlFor('/article/' + id + langQuery));
   return false;
  }
  if (response.ok) {
   const data = await response.json();
   if (activeStoryRouteId !== id || requestedArticleId() !== id) return false;
   if (data.url) {
    location.replace(data.url + langQuery);
    return true;
   }
   if (data.story) {
    const idx = stories.findIndex(item => item.id === id);
    if (idx >= 0) stories[idx] = { ...stories[idx], ...data.story };
    else stories.unshift(data.story);
    s = stories.find(item => item.id === id);
   }
  }
 } catch {
  const sess = await window.desiAuth?.checkSession?.().catch(() => null);
  if (!sess?.signedIn) {
   location.replace(loginUrlFor('/article/' + id + langQuery));
   return false;
  }
 }
 if(!s || s.regional || activeStoryRouteId !== id)return false;
 if ($('dialog').open) $('dialog').close();
 if (!document.body.classList.contains('is-reading-story')) savedFeedScrollY = window.scrollY;
 const editionDate = $('edition-date');
 const articleDay = editionStories.includes(s) ? (editionDate.dataset.archiveDate ?? editionDate.dateTime) : s.publishedOn;
 const date = articleDay ? formatEditionDate(articleDay) : '';
 const switchLabel = prefs.lang === 'te' ? 'English' : 'తెలుగు';
 const title = esc(localized(s.title));
 const photo = s.img ? '<figure class="story-photo"><img src="/'+esc(s.img)+'" alt="'+esc(s.photo ? localized(s.photo[0]) : '')+'">'
  +(s.imageLabel ? '<p class="story-image-label">'+t(s.imageLabel)+'</p>' : '')+photoCredit(s.photo)+'</figure>' : '';
 const paragraphs = s.body ? localized(s.body) : [localized(s.summary)];
 const article = paragraphs.map(paragraph => '<p>'+esc(paragraph)+'</p>').join('');
 const sourcesHtml = s.sources?.length
  ? '<div class="x-story-sources"><strong>'+t('Sources')+':</strong> '+s.sources.map(([name, href]) => '<a href="'+esc(href)+'" target="_blank" rel="noopener">'+esc(name)+'</a>').join(' · ')+'</div>'
  : '';
 const notesHref = '/bird?story=' + encodeURIComponent(s.id) + (prefs.lang === 'te' ? '&amp;lang=te' : '');
 const discussion = '<section class="notes-widget notes-embedded" data-notes data-story="'+esc(s.id)+'"><div class="notes-widget-heading"><h2>'+t('Discuss on Bird')+'</h2><a href="'+notesHref+'">'+t('Open discussion')+'</a></div><div class="notes-mount"></div></section>';
 const sameTopic = stories.filter(item => item.id !== s.id && !item.regional && (item.cat === s.cat || item.alsoTopic === s.cat));
 const others = stories.filter(item => item.id !== s.id && !item.regional && !sameTopic.includes(item));
 const relatedList = [...sameTopic, ...others].slice(0, 3);
 const relatedHtml = relatedList.length
  ? `<section class="x-related-stories" aria-labelledby="related-title"><h2 id="related-title">${t('Related stories')}</h2><div class="x-related-grid">${relatedList.map(item =>
    `<article class="x-related-item"><a href="${storyUrl(item)}"><span>${esc(storySection(item))}</span><h3>${esc(localized(item.title))}</h3></a></article>`
   ).join('')}</div></section>`
  : '';
 const metaItems = [date, storySection(s)].filter(Boolean).map(item => '<span>'+esc(item)+'</span>').join('<span aria-hidden="true">·</span>');
 const backIcon = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.414 13l5.043 5.04-1.414 1.42L3.586 12l7.457-7.46 1.414 1.42L7.414 11H21v2H7.414z"/></svg>';
 view.innerHTML = `<div class="x-story-page-bar">
   <button type="button" class="x-story-back" data-story-back aria-label="${t('Back')}">${backIcon}<span>${t(isDemoEdition ? 'Demo Edition' : 'Top Stories')}</span></button>
   <button type="button" class="outline story-language" data-story-language lang="${prefs.lang==='te'?'en':'te'}">${switchLabel}</button>
   <div id="reading-progress" class="x-reading-progress" aria-hidden="true"></div>
  </div>
  <article class="x-story-page-article">
   <header class="x-story-head">
    <div class="x-story-author"><span class="x-story-avatar" aria-hidden="true"><img src="/logo.svg" width="24" height="21" alt=""></span><div class="x-story-identity"><span class="x-story-name-row"><strong>The Desi Edition</strong>${xVerifiedBadge(16)}</span><span class="x-story-handle">@desiedition · ${esc(storySection(s))}</span></div></div>
   </header>
   <h1 class="x-story-page-title">${title}</h1>
   <div class="x-story-page-body">${article}</div>
   ${photo}
   <aside class="x-story-why"><h3>${t('Why it matters')}</h3><p>${esc(localized(s.why))}</p></aside>
   ${sourcesHtml}
   <div class="x-story-meta-bar">${metaItems}</div>
   ${storyActionBar(s, title, storyUrl(s), true)}
  </article>
  ${discussion}
  ${relatedHtml}
  <button type="button" class="x-floating-back" data-story-back hidden>${backIcon}<span>${t('Back to feed')}</span></button>`;
 $('nav').hidden = true;
 $('news').hidden = true;
 $('latest-news').hidden = true;
 document.body.classList.add('is-reading-story');
 view.hidden = false;
 if (!skipScroll) {
  view.classList.remove('x-story-animate');
  view.offsetWidth;
  view.classList.add('x-story-animate');
  window.scrollTo({ top: 0, behavior: 'auto' });
 }
 updateReadingProgress();
 window.desiMountNotes?.(view.querySelector('[data-notes]'));
 window.desiPageView?.((isDemoEdition ? '/demo-edition#' : '/article/') + s.id);
 return true;
}
function locationOptions() {
 const option = (value,label) => `<option value="${value}">${esc(label)}</option>`;
 const metroList = Object.entries(metros).map(([id,[label]]) => option('metro:'+id,label)).join('');
 const stateList = Object.entries(states).sort((a,b) => a[1].localeCompare(b[1]))
  .map(([id,label]) => option('state:'+id,label)).join('');
 return option('national',t('National')) + `<optgroup label="${t('Metro areas')}">${metroList}</optgroup>
  <optgroup label="${t('U.S. states and districts')}">${stateList}</optgroup>`;
}

function preferences() {
 open(`<h2>${t('Personalize')}</h2>
  <form id="preferences">
   <label>Language <select name="lang"><option value="en">English</option><option value="te">తెలుగు</option></select></label>
   <label for="news-area">${t('News location')}</label>
   <select id="news-area" name="area">${locationOptions()}</select>
   <div class="location-controls"><button type="button" class="outline" id="detect-location">${t('Use my current location')}</button></div>
   <p id="location-status" class="form-status" role="status"></p>
   <fieldset><legend>Topics</legend>${topics.map((label,i) => `<label><input type="checkbox" name="topic"
     value="${i}" ${prefs.topics.includes(i) ? 'checked' : ''}> ${t(label)}</label>`).join('')}</fieldset>
   <button class="primary">Save preferences</button>
  </form>`);
 const form = $('preferences');
 form.elements.lang.value = prefs.lang;
 form.elements.area.value = prefs.area;
 const detect = $('detect-location');
 const status = $('location-status');
 form.elements.area.onchange = () => { form.dataset.manual = 'true'; };
 detect.onclick = async () => {
  delete form.dataset.manual;
  detect.disabled = true;
  status.textContent = t('Finding your area…');
  try {
   const area = await detectArea();
   if (!form.isConnected || !$('dialog').open || form.dataset.manual) return;
   setNewsArea(area, 'auto');
   form.elements.area.value = area;
   status.textContent = selectedLocation(area).label;
  } catch (error) {
   if (!form.isConnected || form.dataset.manual) return;
   status.textContent = t(error?.code === 1 ? 'Location access was blocked. Choose an area from the list.'
    : 'Could not detect your area. Choose an area from the list.');
  } finally {
   detect.disabled = false;
  }
 };
 form.onsubmit = event => {
  event.preventDefault();
  const data = new FormData(form);
  const selected = data.getAll('topic').map(Number);
  if (!selected.length) {
   form.querySelector('fieldset').insertAdjacentHTML('beforeend', form.querySelector('[role=alert]') ? '' : '<p role="alert">Choose at least one topic.</p>');
   return;
  }
  prefs = {...prefs, lang:data.get('lang'), area:data.get('area'), topics:selected,
   locationMode:form.dataset.manual ? 'manual' : prefs.locationMode};
  save('edition-prefs', prefs);
  resetPlayer();
  filter = 'all';
  render();
  $('dialog').close();
 };
}

function setNewsArea(area, mode) {
 prefs = {...prefs, area, locationMode:mode};
 save('edition-prefs', prefs);
 resetPlayer();
 render();
}

function inRing(lng, lat, ring) {
 let inside = false;
 for (let i = 0, prev = ring.length - 1; i < ring.length; prev = i++) {
  const [aLng, aLat] = ring[i];
  const [bLng, bLat] = ring[prev];
  if ((aLat > lat) !== (bLat > lat) && lng < (bLng - aLng) * (lat - aLat) / (bLat - aLat) + aLng) {
   inside = !inside;
  }
 }
 return inside;
}

function detectState(lng, lat, boundaries) {
 for (const [state, shape] of Object.entries(boundaries)) {
  const polygons = shape.type === 'Polygon' ? [shape.coordinates] : shape.coordinates;
  if (polygons.some(([outer, ...holes]) => inRing(lng, lat, outer) && !holes.some(hole => inRing(lng, lat, hole)))) return state;
 }
 return null;
}

function detectMetro(lat, lng, state) {
 const longitudeScale = Math.cos(lat * Math.PI / 180);
 let result = null;
 let distance = 65;
 for (const [id, [, metroState, metroLat, metroLng]] of Object.entries(metros)) {
  if (metroState !== state) continue;
  const estimate = 111 * Math.hypot(lat - metroLat, (lng - metroLng) * longitudeScale);
  if (estimate >= distance) continue;
  distance = estimate;
  result = id;
 }
 return result;
}

async function detectArea() {
 if (!navigator.geolocation) throw new Error('Geolocation is unavailable.');
 const {coords} = await new Promise((resolve,reject) => navigator.geolocation.getCurrentPosition(resolve,reject,{
  enableHighAccuracy:false, timeout:10000, maximumAge:300000,
 }));
 if (coords.accuracy > 100000) throw new Error('The reported location is too broad.');
 const response = await fetch('/state-boundaries.json');
 if (!response.ok) throw new Error('Location lookup is unavailable.');
 const {states:boundaries} = await response.json();
 const state = detectState(coords.longitude, coords.latitude, boundaries);
 if (!state) throw new Error('No U.S. state matched.');
 const metro = coords.accuracy <= 25000 ? detectMetro(coords.latitude, coords.longitude, state) : null;
 return metro ? 'metro:' + metro : 'state:' + state;
}

async function refreshBrowserLocation() {
 if (prefs.locationMode !== 'auto' || $('dialog').open) return;
 const area = await detectArea().catch(() => 'national');
 if (prefs.locationMode === 'auto' && !$('dialog').open && area !== prefs.area) setNewsArea(area, 'auto');
}

let briefingState = 'idle';
let selectingStoryTimer = null;
function setBriefingState(next) {
 briefingState = next;
 const card = $('briefing');
 if (card) {
  card.classList.toggle('is-playing', next === 'playing');
  card.classList.toggle('is-paused', next === 'paused');
 }
 document.querySelectorAll('.x-rail-post-btn').forEach(btn => {
  btn.classList.toggle('is-playing', next === 'playing');
  btn.classList.toggle('is-paused', next === 'paused');
 });
 const badge = $('brief-live-badge');
 if (badge) {
  badge.hidden = next === 'idle';
  badge.textContent = next === 'paused' ? t('Paused') : t('Live audio');
  badge.classList.toggle('is-paused', next === 'paused');
 }
}
function setBriefingProgress(ratio) {
 const fill = $('brief-progress-fill');
 if (fill) fill.style.width = `${Math.round(Math.min(1, Math.max(0, ratio)) * 100)}%`;
}
function resetPlayer(){
 speech=null;window.speechSynthesis?.cancel();$('player').hidden=true;
 const dock=$('reading-audio-dock');if(dock){dock.hidden=true;dock.innerHTML=''}
 setBriefingProgress(0);
 setBriefingState('idle');
}
function player(){
 queue=visibleStories().filter(s=>prefs.topics.includes(s.cat));
 chapter=0;
 $('player').hidden=false;
 paintPlayer();
 speak();
}
function paintPlayer(){
 const countLabel = queue.length ? `${chapter + 1}/${queue.length}` : '';
 $('player').innerHTML=queue.length?'<div class="x-player-head"><span id="brief-live-badge" class="x-brief-badge" hidden></span><span class="x-brief-chapter">'+countLabel+'</span><div role="status" class="x-player-track">'+esc(localized(queue[chapter].title))+'</div></div><div class="x-brief-progress" aria-hidden="true"><div id="brief-progress-fill" class="x-brief-progress-fill"></div></div><div class="x-player-controls"><button data-audio="play">'+t('Play chapter')+'</button><button data-audio="pause">'+t('Pause / resume')+'</button><button data-audio="next" '+(chapter+1>=queue.length?'disabled':'')+'>'+t('Next chapter')+'</button><button data-audio="speed">'+speed+'×</button></div><details><summary>'+t('Transcript')+'</summary><ol>'+queue.map(s=>'<li><a href="'+storyUrl(s)+'">'+esc(localized(s.title))+'</a><p>'+esc(localized(s.summary)+' '+localized(s.why))+'</p></li>').join('')+'</ol></details><div id="audio-note" role="status"></div>':'<p>No stories match your selected topics. Update your topics or edition.</p>';
 const dock=$('reading-audio-dock');
 if(dock){
  if(queue.length && !$('player').hidden){
   dock.hidden=false;
   dock.innerHTML=`<span>${countLabel} · ${esc(localized(queue[chapter].title))}</span><button type="button" data-audio="pause">${t('Pause / resume')}</button><button type="button" data-audio="next" ${chapter+1>=queue.length?'disabled':''}>${t('Next chapter')}</button><button type="button" data-audio="stop" aria-label="${t('Close')}">✕</button>`;
  } else {
   dock.hidden=true;dock.innerHTML='';
  }
 }
 setBriefingProgress(queue.length ? (chapter + 0.08) / queue.length : 0);
 setBriefingState(briefingState);
}
function speak(){
 if(!queue.length)return;
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance){setBriefingState('idle');$('audio-note').textContent='Speech is unavailable in this browser. Open the transcript to read the briefing.';return}
 const voice=synth.getVoices().find(v=>v.lang.toLowerCase().startsWith(prefs.lang));
 if(prefs.lang==='te'&&!voice){setBriefingState('idle');$('audio-note').textContent='A Telugu voice is unavailable on this device. You can still read the Telugu transcript.';return}
 speech=null;synth.cancel();
 const s=queue[chapter], fullText=[localized(s.title),localized(s.summary),localized(s.why)].join(' '), utterance=new SpeechSynthesisUtterance(fullText);
 speech=utterance;utterance.lang=prefs.lang==='te'?'te-IN':'en-US';utterance.voice=voice??null;utterance.rate=speed;
 utterance.onstart=()=>{if(speech===utterance)setBriefingState('playing')};
 utterance.onboundary=event=>{if(speech===utterance&&fullText.length)setBriefingProgress((chapter + (event.charIndex / fullText.length)) / queue.length)};
 utterance.onpause=()=>{if(speech===utterance)setBriefingState('paused')};
 utterance.onresume=()=>{if(speech===utterance)setBriefingState('playing')};
 utterance.onend=()=>{if(speech!==utterance)return;if(chapter+1<queue.length){chapter++;paintPlayer();speak()}else{setBriefingProgress(1);setBriefingState('idle');$('audio-note').textContent='Briefing complete.'}};
 utterance.onerror=()=>{if(speech===utterance){setBriefingState('idle');$('audio-note').textContent='Audio could not play. You can read the transcript below.'}};
 setBriefingState('playing');
 synth.speak(utterance);
}
document.addEventListener('click',event=>{
 const storyLink = event.target.closest('.x-feed-post a, .x-archive-item a, .x-related-item a, .x-side-mini-list a, #player ol a');
 if (storyLink && !storyLink.closest('.story-photo') && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
  const linkUrl = new URL(storyLink.href, location.origin);
  if (linkUrl.origin === location.origin) {
   const articlePathMatch = linkUrl.pathname.match(/^\/article\/([a-z0-9-]+)\/?$/i);
   const regionalPathMatch = linkUrl.pathname.match(/^\/ap-ts\/(x-[a-f0-9]{32})\/?$/i);
   const targetId = articlePathMatch?.[1] || (linkUrl.hash ? linkUrl.hash.slice(1) : null);
   if (regionalPathMatch || (targetId && (stories.some(item => item.id === targetId && !item.regional) || /^x-[a-f0-9]{32}$/.test(targetId)))) {
    event.preventDefault();
    const card = storyLink.closest('.x-feed-post, .x-archive-item, .x-related-item, li');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!reduced) {
     document.querySelectorAll('.x-post-selecting').forEach(el => el.classList.remove('x-post-selecting'));
     card?.classList.add('x-post-selecting');
    }
    const langQuery = prefs.lang === 'te' ? '?lang=te' : '';
    const nextPath = regionalPathMatch
     ? linkUrl.pathname + (linkUrl.search || langQuery)
     : '/article/' + encodeURIComponent(targetId) + langQuery;
    const waitAnim = reduced ? Promise.resolve() : new Promise(r => setTimeout(r, 230));
    const sessionCheck = window.desiAuth?.checkSession ? window.desiAuth.checkSession() : Promise.resolve({ signedIn: false });
    clearTimeout(selectingStoryTimer);
    Promise.all([waitAnim, sessionCheck]).then(([, sess]) => {
     card?.classList.remove('x-post-selecting');
     if (!sess?.signedIn) {
      location.assign(loginUrlFor(nextPath));
      return;
     }
     if (regionalPathMatch) {
      location.assign(nextPath);
      return;
     }
     history.pushState(null, '', nextPath);
     storyRoute();
    });
    return;
   }
  }
 }
 const b=event.target.closest('button');if(!b)return;
 if (b.dataset.filter !== undefined) {
  filter = Number(b.dataset.filter);
  if (filter === -1) filter = 'all';
  if (!isDemoEdition) {
   const url = new URL('/', location.origin);
   const section = usSectionNames[filter];
   if (section) url.searchParams.set('section', section);
   usArchive = null;
   clearArticleLocation(url.pathname + url.search);
  } else {
   clearArticleLocation('/demo-edition');
  }
  closeStoryView();
  render();
  trackReaderPage();
 }
 if(b.hasAttribute('data-story-back')){
  clearArticleLocation();
  closeStoryView();
  trackReaderPage();
 }
 if(b.hasAttribute('data-focus-bird')){
  $('story-view')?.querySelector('.notes-composer-launch')?.click();
 }
 if(b.dataset.save){
  const id=b.dataset.save;
  const active=!saved.includes(id);
  saved=active?[...saved,id]:saved.filter(item=>item!==id);
  save('edition-saved',saved);
  if (filter==='saved' && !active) render();
  else syncStoryAction('data-save',id,active,xBookmarkPaths,b);
 }
 if(b.dataset.repost){
  const id=b.dataset.repost;
  const active=!reposted.includes(id);
  reposted=active?[...reposted,id]:reposted.filter(item=>item!==id);
  save('edition-reposted',reposted);
  syncStoryAction('data-repost',id,active,null,b);
 }
 if(b.dataset.like){
  const id=b.dataset.like;
  const active=!liked.includes(id);
  liked=active?[...liked,id]:liked.filter(item=>item!==id);
  save('edition-liked',liked);
  syncStoryAction('data-like',id,active,xHeartPaths,b);
 }
 if(b.dataset.share){
  triggerIconPop(b);
  const shareUrl = new URL(b.dataset.shareUrl, location.href).toString();
  if (navigator.share) navigator.share({title: b.dataset.shareTitle, url: shareUrl}).catch(() => {});
  else navigator.clipboard?.writeText(shareUrl).then(() => { b.classList.add('is-copied'); setTimeout(() => b.classList.remove('is-copied'), 1200); }).catch(() => {});
 }
 if (b.hasAttribute('data-story-language')) {
  switchLanguage();
  storyRoute(true);
  $('story-view')?.querySelector('[data-story-language]')?.focus();
 }
 if (b.dataset.trigger && $(b.dataset.trigger)) $(b.dataset.trigger).click();
 if(b.dataset.audio==='play')speak();
 if(b.dataset.audio==='pause'&&window.speechSynthesis){const synth=window.speechSynthesis;if(synth.paused){synth.resume();setBriefingState('playing')}else{synth.pause();setBriefingState('paused')}}
 if(b.dataset.audio==='next'&&chapter+1<queue.length){chapter++;paintPlayer();speak()}
 if(b.dataset.audio==='speed'){speed=speed===1?1.25:speed===1.25?1.5:1;paintPlayer();speak()}
 if(b.dataset.audio==='stop')resetPlayer();
});
$('saved').onclick=()=>{
 clearArticleLocation();
 closeStoryView();
 filter=filter==='saved'?'all':'saved';
 render();
};
function switchLanguage(){prefs.lang=prefs.lang==='en'?'te':'en';save('edition-prefs',prefs);resetPlayer();render()}
$('language').onclick=switchLanguage;
$('edition').onclick=$('prefs').onclick=preferences;
$('play').onclick=player;
$('close').onclick=()=>$('dialog').close();
function handleArticleNavigation() {
 if (requestedArticleId()) storyRoute();
 else {
  activeStoryRouteId = null;
  closeStoryView();
  if ($('dialog').open) $('dialog').close();
  trackReaderPage();
 }
}
addEventListener('hashchange', handleArticleNavigation);
addEventListener('popstate', handleArticleNavigation);
$('wave').innerHTML=[12,20,28,16,32,22,36,26,18,28,14].map((h,i)=>`<i style="--bar:${h}px;--i:${i};height:${h}px"></i>`).join('');
if (isDemoEdition) {
 $('demo-edition-link')?.setAttribute('aria-current', 'page');
 if ($('briefing').parentNode === $('reader-main')) $('reader-main').insertBefore($('news'), $('briefing'));
}
window.addEventListener('resize', () => positionNavIndicator(false));
window.addEventListener('scroll', updateReadingProgress, { passive: true });
render();
if (requestedArticleId()) {
 storyRoute();
} else if (!location.hash || isDemoEdition) {
 trackReaderPage();
}
async function refreshPublishedStories() {
 if (loadingPublishedFeed) return;
 loadingPublishedFeed = true;
 try {
  await window.desiAuth?.ready?.();
  const headers = publishedFeedETag ? {'If-None-Match': publishedFeedETag} : {};
  const response = await fetch('/api/published-stories?scope=all', {headers, credentials: 'same-origin'});
  if (response.status === 304) return;
  if (!response.ok) return;
  const snapshot = await response.text();
  if (snapshot === publishedFeedSnapshot) return;
  const data = JSON.parse(snapshot);
  if (!Array.isArray(data.stories)) return;
  const firstLoad = publishedFeedSnapshot === undefined;
  publishedFeedSnapshot = snapshot;
  publishedFeedETag = response.headers.get('ETag');
  usMore = data.usMore ?? [];
  publishedStories = data.stories;
  const known = new Set(stories.map(story => story.id));
  stories.unshift(...publishedStories.filter(story => !known.has(story.id)));
  render();
  if (firstLoad && requestedArticleId() && $('story-view')?.hidden) storyRoute();
 } finally {
  loadingPublishedFeed = false;
 }
}
if (!isDemoEdition) {
 refreshBrowserLocation().catch(() => {});
 const refreshOnHome = () => {
  if (filter === 'all' && !document.hidden) refreshPublishedStories().catch(() => {});
 };
 refreshPublishedStories().catch(() => {});
 setInterval(refreshOnHome, 60_000);
 document.addEventListener('visibilitychange', refreshOnHome);
 if (initialSection >= 0 && Number.isSafeInteger(initialNewsPage) && initialNewsPage > 1) {
  fetch('/api/published-stories?category='+initialSection+'&page='+initialNewsPage).then(async response => {
   if (!response.ok) return;
   const data = await response.json();
   if (filter !== initialSection || !new URLSearchParams(location.search).has('news-page')) return;
   usArchive = {...data, category:initialSection};
   const known = new Set(stories.map(story=>story.id));
   stories.unshift(...data.stories.filter(story=>!known.has(story.id)));
   render();
  }).catch(() => {});
 }
}
