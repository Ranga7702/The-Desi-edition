const $ = id => document.getElementById(id);
const topics = ['US Immigration', 'Indians in America', 'Andhra Pradesh', 'Telangana'];
const te = {
 'National':'అమెరికా అంతటా', 'Discuss on Bird':'Birdలో ఈ కథనంపై చర్చ', 'Open discussion':'చర్చ తెరవండి',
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
 'From X':'ఎక్స్‌లో వార్తలు','From the archive':'పాత కథనాలు','Demo Edition':'నమూనా సంచిక','Account':'ఖాతా','Saved':'సేవ్ చేసినవి','A daily read for Indians in America':'అమెరికాలోని భారతీయుల కోసం వార్తలు','THE DAILY BRIEFING':'రోజువారీ వార్తలు','The Morning Briefing':'ఉదయ వార్తలు','Hear the stories in this edition in English or Telugu.':'ఈ సంచికలోని వార్తలను ఇంగ్లీష్ లేదా తెలుగులో వినండి.','Play briefing':'వార్తలు వినండి','Personalize':'మీ ఎంపికలు','Top Stories':'ముఖ్య వార్తలు','US Immigration':'అమెరికా ఇమిగ్రేషన్','Indians in America':'అమెరికాలో భారతీయులు','Andhra Pradesh':'ఆంధ్రప్రదేశ్','Telangana':'తెలంగాణ','Why it matters':'ఇది ఎందుకు ముఖ్యం','Resized':'పరిమాణం మార్చిన చిత్రం','Save story':'వార్తను సేవ్ చేయండి','Saved stories will appear here.':'సేవ్ చేసిన వార్తలు ఇక్కడ కనిపిస్తాయి.','Choose Northern Virginia to see local coverage.':'స్థానిక వార్తల కోసం ఉత్తర వర్జీనియా ఎంచుకోండి.'};
const stories = [...xHighlights, ...editionStories, ...sampleStories];
let publishedStories = [];
let publishedFeedSnapshot;
let publishedFeedETag;
let loadingPublishedFeed = false;
const defaults = {lang:'en',area:'national',locationMode:'auto',topics:[0,1,2,3],topicVersion:2};
function restore(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
let prefs=restore('edition-prefs',defaults), saved=restore('edition-saved',[]);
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
const t=label=>prefs.lang==='te' ? te[label]??label : label;
const localized=pair=>pair[prefs.lang==='te'?1:0];
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const isDemoEdition = /^\/demo-edition\/?$/.test(location.pathname);
const readerTime = window.desiReaderTime;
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
 if (area.metro && area.metro === story.location.metro) return 3;
 return story.location.metro ? 1 : 2;
}
function orderByLocation(list, includeOtherStates = false) {
 return list.filter(story => includeOtherStates || localityRank(story) >= 0).sort((a,b) => localityRank(b) - localityRank(a));
}
const matchesSection = story => filter === 'all' || story.cat === filter || story.alsoTopic === filter;
const visibleStories = (includeOtherStates = false) => orderByLocation([
 ...publishedStories.filter(story => !story.regional || (filter === 'all' && story.featured === true)), ...editionStories,
], includeOtherStates);
function currentTopStories() {
 const dayOf = story => readerTime.day(story.publishedAt) || story.publishedOn;
 const latestDay = publishedStories.reduce((day, story) => dayOf(story) > day ? dayOf(story) : day, '');
 if (!latestDay) return orderByLocation(editionStories, true).filter(story => story.featured !== false).slice(0, 4);
 const ranked = publishedStories.filter(story => dayOf(story) === latestDay).sort((a, b) =>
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
function readerDateMarkup(value) {
 const label = readerTime.label(value, prefs.lang);
 return label ? `<time datetime="${esc(value)}">${esc(label)}</time>` : '';
}
function updateMastheadDate() {
 const editionDate = $('edition-date');
 if (!isDemoEdition) editionDate.dateTime = readerTime.day(Date.now());
 editionDate.textContent = readerTime.label(editionDate.dateTime, prefs.lang);
}
function render(){
 document.documentElement.lang=prefs.lang;
 updateMastheadDate();
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 const area = selectedLocation(prefs.area);
 $('metro').textContent = area.label;
 $('edition').setAttribute('aria-label', t('Choose news location') + ' · ' + area.label);
 $('language').textContent=prefs.lang==='te'?'తెలుగు / English':'English / తెలుగు';
 $('nav').innerHTML = ['Top Stories', ...topics].map((label, i) => {
  const category = i - 1;
  if (category >= 2 && !isDemoEdition) {
   return `<a class="state-section-link" href="${esc(sectionHref(category))}">${t(label)}</a>`;
  }
  const active = category === -1 ? filter === 'all' : filter === category;
  return `<button data-filter="${category}" class="${active ? 'active' : ''}">${t(label)}</button>`;
 }).join('') + '<a class="state-section-link" href="/bird'+(prefs.lang === 'te' ? '?lang=te' : '')+'">Bird</a>';
 const editionFeed = isDemoEdition ? editionStories : visibleStories(filter === 1 || filter === 'all');
 const olderEdition = usArchive?.category === filter ? usArchive : null;
 const list = filter === 'saved' ? stories.filter(s => saved.includes(s.id))
  : olderEdition ? orderByLocation(olderEdition.stories, true)
  : filter === 'all' && !isDemoEdition ? currentTopStories()
  : editionFeed.filter(story => matchesSection(story) && (filter !== 'all' || story.featured !== false));
 $('feed-title').textContent=filter==='all'?t(isDemoEdition ? 'Demo Edition' : 'Top Stories'):filter==='saved'?t('Saved'):t(topics[filter]);
 $('feed').classList.toggle('single',list.length===1);
 $('feed').classList.toggle('four-stories',list.length===4);
 $('feed').innerHTML = list.map(story => storyCard(story)).join('') ||
  '<p>'+t(filter==='saved'?'Saved stories will appear here.':'No stories match this section.')+'</p>';
 const page = olderEdition?.page ?? 1;
 const more = olderEdition ? page < olderEdition.lastPage : usMore[filter];
 const newer = page > 1 ? `<a href="${sectionHref(filter, page-1)}">${t('Newer stories')}</a>` : '';
 const older = more ? `<a href="${sectionHref(filter, page+1)}">${t('Older stories')}</a>` : '';
 $('us-news-pages').innerHTML = isDemoEdition || (!newer && !older) ? '' : `<nav class="regional-pages">${newer}${older}</nav>`;

 renderLatestStories(list);
 renderLocationCoverage(list, area);

 const archive = isDemoEdition || filter === 'saved' || olderEdition ? []
  : orderByLocation(sampleStories).filter(matchesSection);
 $('story-archive').hidden = archive.length === 0;
 $('archive-feed').innerHTML = archive.map(story => storyCard(story, false)).join('');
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
  coverage.textContent = ranked === 3 ? area.label + ' పరిసర ప్రాంత వార్తలు ముందు ఉన్నాయి.'
   : ranked > 0 ? states[area.state] + ' రాష్ట్ర వార్తలు ముందు ఉన్నాయి.'
     : area.label + ' ప్రాంత కథనాలు అందుబాటులోకి వచ్చే వరకు జాతీయ వార్తలు చూపిస్తున్నాం.';
 } else {
  coverage.textContent = ranked === 3 ? 'Stories near ' + area.label + ' appear first.'
   : ranked > 0 ? states[area.state] + ' stories appear first.'
     : 'Showing national coverage while we look for stories near ' + area.label + '.';
 }
}
function storyCard(story, withPhoto = true, compact = false) {
 const href = story.regional ? '/ap-ts/' + story.id + (prefs.lang === 'te' ? '?lang=te' : '') : '#' + story.id;
 const heading = compact ? 'h4' : 'h3';
 const title = esc(localized(story.title));
 const photo = withPhoto && story.img
  ? `<a class="story-card-photo" href="${href}" aria-label="${title}"><img src="/${esc(story.img)}" alt=""${compact ? ' loading="lazy"' : ''}>${story.imageLabel ? `<span>${t(story.imageLabel)}</span>` : ''}</a>`
  : '';
 const isSaved = saved.includes(story.id);
 const published = readerDateMarkup(readerTime.storyStamp(story));
 return `<article class="story${photo ? '' : ' text-only'}">${photo}<div>
  ${compact ? '' : `<p class="eyebrow">${storySection(story)}</p>`}
  <a class="story-preview" href="${href}"><${heading}>${title}</${heading}>
  <p class="summary">${esc(localized(story.summary))}</p></a>
  ${published ? `<p class="story-published">${published}</p>` : ''}</div>
  <button class="bookmark" data-save="${story.id}" aria-label="${t('Save story')}" aria-pressed="${isSaved}">${isSaved ? '♥' : '♡'}</button></article>`;
}
function open(html){$('panel').innerHTML=html;if(!$('dialog').open)$('dialog').showModal()}
function photoCredit(photo) {
 if (!photo) return '';
 const [description, author, original, license, terms] = photo;
 const licenseLabel = terms ? '<a href="'+esc(terms)+'" target="_blank" rel="noopener">'+esc(license)+'</a>' : esc(license);
 return '<figcaption>'+esc(localized(description))+' · <a href="'+esc(original)+'" target="_blank" rel="noopener">'+esc(author)+'</a> · '+licenseLabel+' · '+t('Resized')+'</figcaption>';
}
function storyRoute(){
 const id = location.hash.slice(1);
 const s=stories.find(item=>item.id===id);
 if (!s && !isDemoEdition && /^x-[a-f0-9]{32}$/.test(id) && !storyRequests.has(id)) {
  storyRequests.add(id);
  fetch('/api/published-stories/'+id).then(async response => {
   if (!response.ok) return;
   const data = await response.json();
   if (data.story && !stories.some(item=>item.id===id)) stories.unshift(data.story);
   if (location.hash !== '#'+id) return;
   if (data.url) location.assign(data.url + (prefs.lang === 'te' ? '?lang=te' : ''));
   else if (!$('dialog').open) storyRoute();
  }).catch(() => {}).finally(() => storyRequests.delete(id));
 }
 if(!s || s.regional)return false;
 const editionDate = $('edition-date');
 const stamp = editionStories.includes(s) ? (editionDate.dataset.archiveDate ?? editionDate.dateTime) : readerTime.storyStamp(s);
 const time = readerDateMarkup(stamp);
 const date = time ? ' · ' + time : '';
 const switchLabel = prefs.lang === 'te' ? 'English' : 'తెలుగు';
 const photo = s.img ? '<figure class="story-photo"><img src="/'+esc(s.img)+'" alt="'+esc(s.photo ? localized(s.photo[0]) : '')+'">'
  +(s.imageLabel ? '<p class="story-image-label">'+t(s.imageLabel)+'</p>' : '')+photoCredit(s.photo)+'</figure>' : '';
 const paragraphs = s.body ? localized(s.body) : [localized(s.summary)];
 const article = paragraphs.map(paragraph => '<p>'+esc(paragraph)+'</p>').join('');
 const notesHref = '/bird?story=' + encodeURIComponent(s.id) + (prefs.lang === 'te' ? '&amp;lang=te' : '');
 const discussion = '<section class="notes-widget notes-embedded" data-notes data-story="'+esc(s.id)+'"><div class="notes-widget-heading"><h2>'+t('Discuss on Bird')+'</h2><a href="'+notesHref+'">'+t('Open discussion')+'</a></div><div class="notes-mount"></div></section>';
 open('<article><div class="article-meta"><p class="eyebrow">'+storySection(s)+date+'</p><button class="outline story-language" data-story-language lang="'+(prefs.lang==='te'?'en':'te')+'">'+switchLabel+'</button></div><h2>'+esc(localized(s.title))+'</h2>'+photo+article+'<h3>'+t('Why it matters')+'</h3><p>'+esc(localized(s.why))+'</p></article>'+discussion);
 window.desiMountNotes?.($('panel').querySelector('[data-notes]'));
 window.desiPageView?.((isDemoEdition ? '/demo-edition' : '/') + '#' + s.id);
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

function resetPlayer(){speech=null;window.speechSynthesis?.cancel();$('player').hidden=true}
function player(){
 queue=visibleStories().filter(s=>prefs.topics.includes(s.cat));
 chapter=0;
 $('player').hidden=false;
 paintPlayer();
 speak();
}
function paintPlayer(){
 $('player').innerHTML=queue.length?'<div role="status">'+esc(localized(queue[chapter].title))+'</div><button data-audio="play">Play chapter</button><button data-audio="pause">Pause / resume</button><button data-audio="next" '+(chapter+1>=queue.length?'disabled':'')+'>Next chapter</button><button data-audio="speed">'+speed+'×</button><details><summary>Transcript</summary><ol>'+queue.map(s=>'<li><a href="#'+s.id+'">'+esc(localized(s.title))+'</a><p>'+esc(localized(s.summary)+' '+localized(s.why))+'</p></li>').join('')+'</ol></details><div id="audio-note" role="status"></div>':'<p>No stories match your selected topics. Update your topics or edition.</p>';
}
function speak(){
 if(!queue.length)return;
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance){$('audio-note').textContent='Speech is unavailable in this browser. Open the transcript to read the briefing.';return}
 const voice=synth.getVoices().find(v=>v.lang.toLowerCase().startsWith(prefs.lang));
 if(prefs.lang==='te'&&!voice){$('audio-note').textContent='A Telugu voice is unavailable on this device. You can still read the Telugu transcript.';return}
 speech=null;synth.cancel();
 const s=queue[chapter], utterance=new SpeechSynthesisUtterance([localized(s.title),localized(s.summary),localized(s.why)].join(' '));
 speech=utterance;utterance.lang=prefs.lang==='te'?'te-IN':'en-US';utterance.voice=voice??null;utterance.rate=speed;
 utterance.onend=()=>{if(speech!==utterance)return;if(chapter+1<queue.length){chapter++;paintPlayer();speak()}else $('audio-note').textContent='Briefing complete.'};
 utterance.onerror=()=>{if(speech===utterance)$('audio-note').textContent='Audio could not play. You can read the transcript below.'};
 synth.speak(utterance);
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if (b.dataset.filter !== undefined) {
  filter = Number(b.dataset.filter);
  if (filter === -1) filter = 'all';
  if (!isDemoEdition) {
   const url = new URL(location.href);
   const section = usSectionNames[filter];
   if (section) url.searchParams.set('section', section);
   else url.searchParams.delete('section');
   url.searchParams.delete('news-page');
   usArchive = null;
   history.replaceState(null, '', url);
  }
  render();
  trackReaderPage();
 }
 if(b.dataset.save){const id=b.dataset.save;saved=saved.includes(id)?saved.filter(item=>item!==id):[...saved,id];save('edition-saved',saved);render();document.querySelector('[data-save="'+id+'"]')?.focus()}
 if (b.hasAttribute('data-story-language')) {
  switchLanguage();
  storyRoute();
  $('panel').querySelector('[data-story-language]')?.focus();
 }
 if(b.dataset.audio==='play')speak();
 if(b.dataset.audio==='pause'&&window.speechSynthesis){const synth=window.speechSynthesis;if(synth.paused)synth.resume();else synth.pause()}
 if(b.dataset.audio==='next'&&chapter+1<queue.length){chapter++;paintPlayer();speak()}
 if(b.dataset.audio==='speed'){speed=speed===1?1.25:speed===1.25?1.5:1;paintPlayer();speak()}
});
$('saved').onclick=()=>{filter=filter==='saved'?'all':'saved';render()};
function switchLanguage(){prefs.lang=prefs.lang==='en'?'te':'en';save('edition-prefs',prefs);resetPlayer();render()}
$('language').onclick=switchLanguage;
$('edition').onclick=$('prefs').onclick=preferences;
$('play').onclick=player;
$('close').onclick=()=>$('dialog').close();
$('dialog').addEventListener('close',()=>{
 if(stories.some(s=>'#'+s.id===location.hash)) {
  history.replaceState(null,'',location.pathname+location.search);
  trackReaderPage();
 }
});
addEventListener('hashchange',()=>{
 if(location.hash)storyRoute();
 else {
  if($('dialog').open)$('dialog').close();
  trackReaderPage();
 }
});
$('wave').innerHTML=[12,21,15,35,49,77,59,33,64,102,137,88,54,81,40,61,52,30,39,22,14,21,10].map(h=>'<i style="height:'+h+'px"></i>').join('');
if (isDemoEdition) {
 $('demo-edition-link').setAttribute('aria-current', 'page');
 $('reader-main').insertBefore($('news'), $('briefing'));
}
render();
if (!storyRoute() && (!location.hash || isDemoEdition)) trackReaderPage();
async function refreshPublishedStories() {
 if (loadingPublishedFeed) return;
 loadingPublishedFeed = true;
 try {
  const headers = publishedFeedETag ? {'If-None-Match': publishedFeedETag} : {};
  const response = await fetch('/api/published-stories?scope=all', {headers});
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
  if (firstLoad && location.hash && !$('dialog').open) storyRoute();
 } finally {
  loadingPublishedFeed = false;
 }
}
if (!isDemoEdition) {
 refreshBrowserLocation().catch(() => {});
 const refreshOnHome = () => {
  if (document.hidden) return;
  updateMastheadDate();
  if (filter === 'all') refreshPublishedStories().catch(() => {});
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
