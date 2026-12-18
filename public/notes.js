(() => {
 const reasons = ['spam', 'harassment', 'private-info', 'other'];
 const started = new WeakSet();
 const copy = {
  en: {notes:'Bird',
   add:'Write a post', place:'Place name', name:'Public display name', hint:'Your display name will appear on your posts.',
   prompt:'Share your take on the news…', replyPrompt:'Add to the discussion…', quotePrompt:'Add your take…', post:'Post',
   reply:'Reply', quote:'Quote', repost:'Repost', undo:'Undo repost', like:'Like', unlike:'Unlike', share:'Share', more:'More',
   remove:'Delete post', report:'Report', dismiss:'Dismiss reports', reports:'Reports', reviewing:'Reported posts',
   spam:'Spam', harassment:'Harassment', 'private-info':'Private information', other:'Other', busy:'Loading Bird…',
   empty:'No posts here yet. Start the conversation.', noReplies:'No replies yet.', noReports:'No reports to review.',
   signIn:'Sign in to post and reply', loginAction:'Sign in to continue', copied:'Post link copied.', shareTitle:'Post link',
   reported:'Report sent for review.', removed:'Post deleted.', resolved:'Reports dismissed.', missing:'This discussion is unavailable.',
   deleted:'This post was removed.', back:'Back to Bird', parent:'View parent post', read:'Read story', follow:'Open thread',
   cancel:'Cancel', newest:'Latest posts', discussion:'Discussion', loadMore:'Load more', retry:'Try again',
   invalid:'Enter up to 280 characters and check the required fields.', placeError:'Enter the place you’re posting about.',
   nameError:'Choose a public display name. Use a name instead of your email.',
   storage:'Bird couldn’t load. Please try again.', later:'Give it a minute, then try again.',
   forbidden:'This action is unavailable.', confirm:'Delete this post?', boosted:'Reposted', posted:'Posted.',
   composeTitle:'New post', drafts:'Drafts', noDrafts:'No drafts on this device.', saved:'Bookmarks', noSaved:'Your bookmarked posts will appear here.',
   bookmark:'Bookmark', unbookmark:'Remove bookmark', everyone:'Everyone can reply', author:'Only you can reply', restricted:'Only the author can reply.',
   audience:'Who can reply', location:'Location', useLocation:'Use my location', removeLocation:'Remove location',
   locating:'Finding a nearby place…', locationAdded:'Check the suggested place before posting.',
   locateDenied:'Location access is off. You can enter a place manually.',
   locateUnavailable:'We couldn’t find a nearby place. You can enter it manually.',
   locationHint:'The place name appears on your post. Your device coordinates stay in this browser.',
   filterLocation:'Filter by location', filterPlaceholder:'e.g. Hyderabad, Telangana', showLocation:'Show posts',
   noLocalNotes:'No posts for this location yet.', allNotes:'Show all posts',
   image:'Add a photo', camera:'Take a photo', photoAlt:'Describe the photo', removePhoto:'Remove photo',
   imageProcessing:'Preparing photo…', photoError:'This photo couldn’t be added. Choose another image.', photoAltError:'Add a short description of the photo.',
   document:'Attach PDF or Word document', documentLimit:'Choose a PDF or Word document up to 2 MB.',
   documentError:'This file couldn’t be added. Choose a valid PDF or Word document.',
   documentProcessing:'Preparing document…', removeDocument:'Remove document', downloadDocument:'Download document',
   addLink:'Insert a link', invalidLink:'Enter a valid web link.', chooseDraft:'Open draft', deleteDraft:'Discard draft', keepEditing:'Keep editing',
   shared:'Shared.', remaining:'characters used', status:'Bird status',
   categories:['U.S. immigration','Indians in America','Andhra Pradesh','Telangana']},
  te: {notes:'Bird',
   add:'పోస్ట్ రాయండి', place:'ప్రాంతం పేరు', name:'అందరికీ కనిపించే పేరు', hint:'మీ పోస్ట్‌లపై ఈ పేరు కనిపిస్తుంది.',
   prompt:'వార్తపై మీ అభిప్రాయాన్ని పంచుకోండి…', replyPrompt:'చర్చలో మీ స్పందన…', quotePrompt:'మీ అభిప్రాయం జోడించండి…', post:'పోస్ట్ చేయండి',
   reply:'ప్రత్యుత్తరం', quote:'వ్యాఖ్యతో పంచుకోండి', repost:'రీపోస్ట్', undo:'రీపోస్ట్ రద్దు', like:'ఇష్టం', unlike:'ఇష్టం రద్దు', share:'పంచుకోండి',
   more:'మరిన్ని', remove:'పోస్ట్ తొలగించండి', report:'ఫిర్యాదు', dismiss:'ఫిర్యాదులు మూసివేయండి', reports:'ఫిర్యాదులు', reviewing:'ఫిర్యాదు చేసిన పోస్ట్‌లు',
   spam:'స్పామ్', harassment:'వేధింపులు', 'private-info':'వ్యక్తిగత సమాచారం', other:'ఇతర కారణం', busy:'Bird తెరుస్తున్నాం…',
   empty:'ఇక్కడ ఇంకా పోస్ట్‌లు లేవు. చర్చను ప్రారంభించండి.', noReplies:'ఇంకా ప్రత్యుత్తరాలు లేవు.', noReports:'సమీక్షించాల్సిన ఫిర్యాదులు లేవు.',
   signIn:'పోస్ట్ చేయడానికి, స్పందించడానికి సైన్ ఇన్ చేయండి', loginAction:'కొనసాగించడానికి సైన్ ఇన్ చేయండి', copied:'పోస్ట్ లింక్ కాపీ అయింది.', shareTitle:'పోస్ట్ లింక్',
   reported:'సమీక్ష కోసం ఫిర్యాదు అందింది.', removed:'పోస్ట్ తొలగించాం.', resolved:'ఫిర్యాదులు ముగిశాయి.', missing:'ఈ చర్చ అందుబాటులో లేదు.',
   deleted:'ఈ పోస్ట్ తొలగించబడింది.', back:'Birdకు తిరిగి వెళ్లండి', parent:'ముందటి పోస్ట్ చూడండి', read:'వార్త చదవండి', follow:'చర్చ చూడండి',
   cancel:'రద్దు చేయండి', newest:'తాజా పోస్ట్‌లు', discussion:'చర్చ', loadMore:'మరిన్ని చూడండి', retry:'మళ్లీ ప్రయత్నించండి',
   invalid:'280 అక్షరాల వరకు రాసి అవసరమైన వివరాలు చూడండి.', placeError:'పోస్ట్‌కు సంబంధించిన ప్రాంతం పేరు ఇవ్వండి.',
   nameError:'అందరికీ కనిపించే పేరు ఇవ్వండి. మీ ఇమెయిల్‌కు బదులు పేరు వాడండి.',
   storage:'Bird తెరవలేకపోయాం. మళ్లీ ప్రయత్నించండి.', later:'ఒక నిమిషం తర్వాత మళ్లీ ప్రయత్నించండి.',
   forbidden:'ఈ చర్య అందుబాటులో లేదు.', confirm:'ఈ పోస్ట్ తొలగించాలా?', boosted:'రీపోస్ట్ చేశారు', posted:'ప్రచురించాం.',
   composeTitle:'కొత్త పోస్ట్', drafts:'డ్రాఫ్ట్‌లు', noDrafts:'ఈ పరికరంలో డ్రాఫ్ట్‌లు లేవు.', saved:'బుక్‌మార్క్‌లు', noSaved:'మీ బుక్‌మార్క్ చేసిన పోస్ట్‌లు ఇక్కడ కనిపిస్తాయి.',
   bookmark:'బుక్‌మార్క్ చేయండి', unbookmark:'బుక్‌మార్క్ తొలగించండి', everyone:'ఎవరైనా స్పందించవచ్చు', author:'మీరు మాత్రమే స్పందించవచ్చు', restricted:'రచయిత మాత్రమే స్పందించగలరు.',
   audience:'ఎవరు స్పందించవచ్చు', location:'ప్రదేశం', useLocation:'నా ప్రదేశాన్ని ఉపయోగించండి', removeLocation:'ప్రదేశాన్ని తీసివేయండి',
   locating:'దగ్గరలోని ప్రదేశాన్ని గుర్తిస్తున్నాం…', locationAdded:'పోస్ట్ చేసే ముందు సూచించిన ప్రదేశాన్ని చూసుకోండి.',
   locateDenied:'ప్రదేశాన్ని గుర్తించడానికి అనుమతి లేదు. ప్రదేశం పేరును మీరే నమోదు చేయవచ్చు.',
   locateUnavailable:'దగ్గరలోని ప్రదేశాన్ని గుర్తించలేకపోయాం. పేరును మీరే నమోదు చేయవచ్చు.',
   locationHint:'మీ పోస్ట్‌పై ప్రదేశం పేరు కనిపిస్తుంది. మీ పరికరం స్థానం వివరాలు ఈ బ్రౌజర్‌లోనే ఉంటాయి.',
   filterLocation:'ప్రదేశాన్ని ఎంచుకోండి', filterPlaceholder:'ఉదా. హైదరాబాద్, తెలంగాణ', showLocation:'పోస్ట్‌లు చూపించండి',
   noLocalNotes:'ఈ ప్రదేశానికి ఇంకా పోస్ట్‌లు లేవు.', allNotes:'అన్ని పోస్ట్‌లు చూపించండి',
   image:'ఫోటో జోడించండి', camera:'ఫోటో తీయండి', photoAlt:'ఫోటోను వివరించండి', removePhoto:'ఫోటో తొలగించండి',
   imageProcessing:'ఫోటో సిద్ధం చేస్తున్నాం…', photoError:'ఫోటో జోడించలేకపోయాం. మరో ఫోటో ఎంచుకోండి.', photoAltError:'ఫోటో గురించి చిన్న వివరణ రాయండి.',
   document:'PDF లేదా Word పత్రాన్ని జోడించండి', documentLimit:'2 MB లోపు PDF లేదా Word పత్రాన్ని ఎంచుకోండి.',
   documentError:'ఈ ఫైల్‌ను జోడించలేకపోయాం. సరైన PDF లేదా Word పత్రాన్ని ఎంచుకోండి.',
   documentProcessing:'పత్రాన్ని సిద్ధం చేస్తున్నాం…', removeDocument:'పత్రాన్ని తొలగించండి', downloadDocument:'పత్రాన్ని డౌన్‌లోడ్ చేయండి',
   addLink:'లింక్ జోడించండి', invalidLink:'సరైన వెబ్ లింక్ ఇవ్వండి.', chooseDraft:'డ్రాఫ్ట్ తెరవండి', deleteDraft:'డ్రాఫ్ట్ తొలగించండి', keepEditing:'రాయడం కొనసాగించండి',
   shared:'పంచుకున్నారు.', remaining:'అక్షరాలు వాడారు', status:'Bird స్థితి',
   categories:['అమెరికా ఇమిగ్రేషన్','అమెరికాలో భారతీయులు','ఆంధ్రప్రదేశ్','తెలంగాణ']},
 };
 const paths = {
  reply:'M20 11a7 7 0 0 1-7 7h-2l-4 3 .8-4A7 7 0 0 1 7 5h6a7 7 0 0 1 7 6Z',
  repost:'m13 7 3-3 3 3m-3-3v11a2 2 0 0 1-2 2h-4m1 0-3 3-3-3m3 3V9a2 2 0 0 1 2-2h4',
  like:'M12 20c-.8-.7-8-5.5-8-10a4.4 4.4 0 0 1 8-2.7A4.4 4.4 0 0 1 20 10c0 4.5-7.2 9.3-8 10Z',
  bookmark:'M6 5.5A1.5 1.5 0 0 1 7.5 4h9A1.5 1.5 0 0 1 18 5.5V20l-6-4-6 4Z',
  share:'M12 14V4m-4 4 4-4 4 4M5 13v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5',
  image:'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm-1 13 4-4 3 3 4-5 5 6M8 8h.01',
  camera:'M4 8h4l1.5-3h5L16 8h4v11H4Zm11 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  document:'m20 11-8 8a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8',
  download:'M12 4v11m-4-4 4 4 4-4M5 16v3h14v-3',
  link:'m10 14 4-4m-7 6-1 .9a3 3 0 0 1-4.2-4.2l4.5-4.5a3 3 0 0 1 4.2 0m3 7a3 3 0 0 0 4.2 0l4.5-4.5a3 3 0 0 0-4.2-4.2L17 8',
  audience:'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm-7 8h14M12 4c4 4 4 12 0 16-4-4-4-12 0-16Z',
  location:'M18 10c0 4-6 9-6 9s-6-5-6-9a6 6 0 1 1 12 0Zm-6 0h.01',
  write:'m5 19 4-.8L19 8l-3-3L5.8 15.1 5 19Zm8.6-11.4 3 3',
 };
 const icon = name => `<svg class="notes-icon" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
 const feedPlaceKey = 'desi-notes-feed-place';
 const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
 const lengthOf = value => [...value.normalize('NFC')].length;

 async function noteImage(file) {
  if (file.size > 24 * 1024 * 1024) throw new Error('photo');
  const bitmap = await createImageBitmap(file);
  try {
   const canvas = document.createElement('canvas');
   const factor = Math.min(1, 1440 / Math.max(bitmap.width, bitmap.height));
   canvas.width = Math.max(1, Math.round(bitmap.width * factor));
   canvas.height = Math.max(1, Math.round(bitmap.height * factor));
   const context = canvas.getContext('2d', {alpha:false});
   context.fillStyle = '#fff';
   context.fillRect(0, 0, canvas.width, canvas.height);
   context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
   for (const quality of [0.84, 0.66, 0.48, 0.30]) {
    const jpeg = canvas.toDataURL('image/jpeg', quality).split(',')[1];
    if (jpeg && jpeg.length <= 4 * Math.floor(280 * 1024 / 3)) return jpeg;
   }
   throw new Error('photo');
  } finally {
   bitmap.close();
  }
 }

 function noteDocument(file) {
  if (!/\.(pdf|docx?)$/i.test(file.name) || [...file.name.normalize('NFC')].length > 160
   || !file.size || file.size > 2 * 1024 * 1024) throw new Error('documentLimit');
  return new Promise((resolve, reject) => {
   const reader = new FileReader();
   reader.onload = () => resolve({name:file.name, base64:reader.result.split(',')[1]});
   reader.onerror = reader.onabort = () => reject(new Error('documentError'));
   reader.readAsDataURL(file);
  });
 }

 function noteBody(value) {
  return value.split(/(https?:\/\/[^\s<>"']+)/giu).map((piece, index) => {
   if (index % 2 === 0) return esc(piece);
   const url = piece.replace(/[.,;!?)]*$/, '');
   const end = piece.slice(url.length);
   try {
    const destination = new URL(url);
    if (!['http:', 'https:'].includes(destination.protocol)) return esc(piece);
    return `<a href="${esc(destination.href)}" target="_blank" rel="noopener noreferrer nofollow ugc">${esc(url)}</a>${esc(end)}`;
   } catch {
    return esc(piece);
   }
  }).join('');
 }

 let notePlaces;
 async function nearbyNotePlace() {
  if (!navigator.geolocation) throw new Error('unavailable');
  const {coords: {latitude, longitude, accuracy}} = await new Promise((resolve, reject) =>
   navigator.geolocation.getCurrentPosition(resolve, reject, {
    enableHighAccuracy:false, timeout:10000, maximumAge:120000,
   }));
  if (![latitude, longitude, accuracy].every(Number.isFinite) || Math.abs(latitude) > 90
   || Math.abs(longitude) > 180 || accuracy < 0 || accuracy > 15000) throw new Error('unavailable');

  if (!notePlaces) {
   notePlaces = fetch('/note-places.json?v=1').then(response => {
    if (!response.ok) throw new Error('unavailable');
    return response.json();
   }).catch(error => {
    notePlaces = undefined;
    throw error;
   });
  }
  const {places} = await notePlaces;
  const longitudeScale = Math.cos(latitude * Math.PI / 180);
  let maximumDistance = 20;
  let nearest;
  for (const place of places) {
   const north = place[0] - latitude;
   if (north < -0.181) continue;
   if (north > 0.181) break;
   const gap = Math.abs(place[1] - longitude);
   const east = Math.min(gap, 360 - gap) * longitudeScale;
   const distance = 111.2 * Math.hypot(north, east);
   if (distance < maximumDistance) {
    nearest = place;
    maximumDistance = distance;
   }
  }
  if (!nearest) throw new Error('unavailable');
  const [, , city, country, region] = nearest;
  const descriptor = region || new Intl.DisplayNames(['en'], {type:'region'}).of(country);
  const label = descriptor && descriptor !== city ? city + ', ' + descriptor : city;
  return [...label].length <= 60 ? label : [...city].slice(0, 60).join('');
 }

 function mount(root) {
  if (!root || started.has(root)) return;
  started.add(root);
  const lang = document.documentElement.lang === 'te' ? 'te' : 'en';
  const labels = copy[lang];
  const embedded = root.classList.contains('notes-embedded');
  const query = new URLSearchParams(location.search);
  const story = root.dataset.story || (!embedded && query.get('story')) || '';
  const thread = story ? '' : root.dataset.thread || '';
  const board = root.querySelector('.notes-mount');
  const sessionDrafts = Object.create(null);
  const guestDraftKey = 'desi-note-drafts:guest';
  const guestTransfer = 'desi-note-drafts:signin';
  const numbers = new Intl.NumberFormat(lang === 'te' ? 'te-IN' : 'en-US', {notation:'compact', maximumFractionDigits:1});
  const locale = lang === 'te' ? 'te-IN' : 'en-US';
  const localDate = new Intl.DateTimeFormat(locale, {dateStyle:'medium', timeStyle:'short'});
  const shortDate = new Intl.DateTimeFormat(locale, {month:'short', day:'numeric'});
  const relativeDate = new Intl.RelativeTimeFormat(locale, {numeric:'auto',style:'narrow'});
  function noteTime(date) {
   const minutes = Math.max(0, Math.floor((Date.now() - date) / 60000));
   if (!minutes) return lang === 'te' ? 'ఇప్పుడే' : 'Now';
   if (minutes < 60) return relativeDate.format(-minutes, 'minute');
   if (minutes < 1440) return relativeDate.format(-Math.floor(minutes / 60), 'hour');
   if (minutes < 10080) return relativeDate.format(-Math.floor(minutes / 1440), 'day');
   return shortDate.format(date);
  }
  const canFilterByPlace = !embedded && !story && !thread;
  let feedPlace = '';
  if (canFilterByPlace) {
   try { feedPlace = (localStorage.getItem(feedPlaceKey) ?? '').slice(0, 60); } catch {}
  }
  let view = '';
  let data = null;
  let items = [];
  let activeComposer = null;
  let sequence = 0;
  const noteUrl = id => '/bird' + (id ? '/' + id : '') + (lang === 'te' ? '?lang=te' : '');
  const signIn = '/signin-with-chatgpt?return_to=' + encodeURIComponent(location.pathname + location.search + location.hash);
  const loginLink = key => `<a class="notes-primary" href="${esc(signIn)}" target="_top">${labels[key]}</a>`;
  const storyLink = context => !context ? '' : `<a class="notes-story" href="${esc(context.href + (context.regional && lang === 'te' ? '?lang=te' : ''))}">
    <span>${esc(labels.categories[context.category] ?? labels.read)}</span><strong>${esc(context.title[lang === 'te' ? 1 : 0])}</strong></a>`;
  const status = message => { board.querySelector('.notes-status').textContent = message; };
  const errors = {invalid:'invalid', place:'placeError', name:'nameError', storage:'storage', later:'later', missing:'missing', forbidden:'forbidden', photo:'photoError', photoAlt:'photoAltError', document:'documentError', replyPolicy:'restricted'};

  async function api(url, payload) {
   const response = await fetch(url, payload ? {
    method:'POST', body:JSON.stringify(payload), headers:{'Content-Type':'application/json'},
   } : undefined);
   const result = await response.json().catch(() => ({}));
   if (!response.ok) throw new Error(result.error ?? 'storage');
   return result;
  }

  function draftStorage() {
   const key = data?.viewer.draftKey;
   return key ? [localStorage, 'desi-note-drafts:' + key] : [sessionStorage, guestDraftKey];
  }

  function readDrafts() {
   const [storage, key] = draftStorage();
   if (sessionDrafts[key]) return sessionDrafts[key];
   try { return JSON.parse(storage.getItem(key) ?? '{}') ?? {}; }
   catch { return {}; }
  }

  function updateDrafts(next) {
   const [storage, key] = draftStorage();
   const kept = Object.fromEntries(Object.entries(next).sort((a,b) => b[1].updated - a[1].updated).slice(0, 8));
   try {
    storage.setItem(key, JSON.stringify(kept));
    delete sessionDrafts[key];
   } catch {
    sessionDrafts[key] = kept;
   }
  }

  function restoreGuestDraft() {
   if (!data.viewer.draftKey) return;
   try {
    const id = sessionStorage.getItem(guestTransfer);
    if (!id) return;
    const guests = JSON.parse(sessionStorage.getItem(guestDraftKey) ?? '{}');
    const draft = guests[id];
    if (draft) {
     updateDrafts({...readDrafts(), [id]:draft});
     delete guests[id];
     sessionStorage.setItem(guestDraftKey, JSON.stringify(guests));
    }
    sessionStorage.removeItem(guestTransfer);
   } catch {}
  }

  function launch(mode, targetNote) {
   const target = targetNote?.id ?? '';
   const context = targetNote?.story ?? data.story;
   const storyId = context?.id ?? story;
   const drafts = readDrafts();
   const draft = Object.values(drafts).find(item => item.mode === mode && item.target === target && item.story === storyId)
    ?? {id:crypto.randomUUID(), mode, target, story:storyId, title:mode === 'quote' || mode === 'reply'
      ? String(targetNote?.body ?? '').slice(0, 115)
      : context?.title[lang === 'te' ? 1 : 0], area:mode === 'quote' ? targetNote?.area : '', replyPolicy:'everyone', updated:Date.now(), body:''};
   showComposer(draft);
  }

  function quickCompose(mode) {
   const reply = mode === 'reply';
   return `<button type="button" class="notes-composer-launch" data-action="${reply ? 'thread-reply' : 'compose'}" aria-label="${reply ? labels.reply : labels.add}">
     <span class="notes-launch-icon">${icon(reply ? 'reply' : 'write')}</span><span>${reply ? labels.replyPrompt : labels.prompt}</span></button>`;
  }

  function card(note, isThread = false) {
   const url = noteUrl(note.id);
   if (note.deleted) return `<article class="notes-card notes-deleted"><p>${labels.deleted}</p>${note.parent ? `<a href="${noteUrl(note.parent)}">${labels.parent}</a>` : ''}</article>`;
   const count = value => `<span class="notes-count">${value ? numbers.format(value) : ''}</span>`;
   const initials = note.author.trim().split(/\s+/).slice(0, 2).map(word => [...word][0] ?? '').join('');
   const date = new Date(note.createdAt);
   const details = note.area || '';
   const action = (key, symbol, label, value, selected) => `<button type="button" class="notes-action" data-action="${key}" aria-label="${labels[label]}"
     ${typeof selected === 'boolean' ? `aria-pressed="${selected}"` : ''} ${key === 'reply' && !note.canReply ? 'disabled' : ''}
      title="${key === 'reply' && !note.canReply ? labels.restricted : labels[label]}">${icon(symbol)}${count(value)}</button>`;
   const noteReports = data?.reports?.[note.id] ?? [];
   const reportMenu = (view !== 'reports') ? `<details class="notes-menu"><summary aria-label="${labels.more}" title="${labels.more}">···</summary>
    <div class="notes-menu-sheet"><span>${labels.report}</span>${reasons.map(reason => `<button type="button" data-action="report" data-reason="${reason}">${labels[reason]}</button>`).join('')}
    ${note.canDelete ? `<button type="button" data-action="delete">${labels.remove}</button>` : ''}</div></details>` : '';
   const boost = `<details class="notes-boost"><summary class="notes-action" aria-label="${labels.repost}" title="${labels.repost}" data-active="${note.reposted}">${icon('repost')}${count(note.reposts)}</summary>
     <div class="notes-menu-sheet"><button type="button" data-action="repost" aria-pressed="${note.reposted}">${note.reposted ? labels.undo : labels.repost}</button>
     <button type="button" data-action="quote">${labels.quote}</button></div></details>`;
   return `<article class="notes-card${isThread ? ' notes-root' : ''}" data-note="${note.id}">
    ${note.bumped && !embedded && !isThread && !thread && !story && !view ? `<p class="notes-reposted"><span aria-hidden="true">⇄</span> ${labels.boosted}</p>` : ''}
    <div class="notes-card-grid"><div class="notes-avatar" aria-hidden="true">${esc(initials)}</div><div class="notes-card-content">
      <header class="notes-byline"><strong>${esc(note.author)}</strong><a href="${url}" aria-label="${labels.follow}"><time datetime="${date.toISOString()}" title="${esc(localDate.format(date))}">${noteTime(date)}</time></a>${reportMenu}</header>
      ${details ? `<p class="notes-place">${esc(details)}</p>` : ''}${note.body ? `<p class="notes-body" dir="auto">${noteBody(note.body)}</p>` : ''}
      ${note.photo ? `<img class="notes-photo" src="${esc(note.photo.url)}" alt="${esc(note.photo.alt)}" loading="lazy">` : ''}
      ${note.document ? `<a class="notes-document" href="${esc(note.document.url)}" download="${esc(note.document.name)}" title="${labels.downloadDocument}">
       ${icon('download')}<span dir="auto">${esc(note.document.name)}</span></a>` : ''}
      ${!story && note.story ? storyLink(note.story) : ''}
      ${note.quote ? `<a class="notes-quote" href="${noteUrl(note.quote.id)}"><strong>${esc(note.quote.author)}</strong><span dir="auto">${esc(note.quote.body)}</span></a>` : ''}
      ${isThread && note.parent ? `<a class="notes-parent" href="${noteUrl(note.parent)}">${labels.parent}</a>` : ''}
      ${view === 'reports' ? `<div class="notes-report-controls"><p>${noteReports.map(report => `${labels[report.reason]} · ${report.count}`).join(' / ')}</p>
        <button type="button" data-action="dismiss">${labels.dismiss}</button><button type="button" data-action="delete">${labels.remove}</button></div>` :
        `<div class="notes-actions">${action('reply','reply','reply',note.replies)}${boost}
         ${action('like','like',note.liked ? 'unlike' : 'like',note.likes,note.liked)}
         ${action('bookmark','bookmark',note.bookmarked ? 'unbookmark' : 'bookmark',note.bookmarks,note.bookmarked)}
         ${action('share','share','share')}</div>`}
    </div></div></article>`;
  }

  function paint(message = '') {
   if (!data) {
    board.innerHTML = `<p class="notes-status" role="status">${esc(message || labels.busy)}</p>${message ? `<button class="notes-secondary" type="button" data-action="retry">${labels.retry}</button>` : ''}`;
    return;
   }
   const filters = canFilterByPlace && !view
    ? `<details class="notes-feed-location"><summary>${icon('location')}<span>${esc(feedPlace || labels.filterLocation)}</span></summary>
      <form class="notes-feed-location-form">
       <label class="notes-field">${labels.place}<input name="place" maxlength="60" dir="auto" required value="${esc(feedPlace)}" placeholder="${labels.filterPlaceholder}"></label>
       <div class="notes-location-actions">
        <button class="notes-locate" type="button" data-action="locate-feed">${icon('location')}${labels.useLocation}</button>
        <button class="notes-primary" type="submit">${labels.showLocation}</button>
        ${feedPlace ? `<button class="notes-clear-place" type="button" data-action="clear-feed-place">${labels.allNotes}</button>` : ''}
       </div><p class="notes-location-status" role="status"></p>
      </form></details>` : '';
   const title = root.querySelector('.notes-page-title h1');
   if (title) title.textContent = view === 'saved' ? labels.saved : view === 'reports' ? labels.reviewing : story || thread ? labels.discussion : labels.notes;
   const showBack = !embedded && (story || thread || view);
   const showTools = !embedded && !story && !thread && !view;
   const tools = root.querySelector('.notes-page-tools');
   if (tools && !tools.firstChild && showTools) {
    tools.innerHTML = `<button class="notes-icon-button" type="button" data-action="saved" aria-label="${labels.saved}" title="${labels.saved}">${icon('bookmark')}</button>
     ${data.viewer.moderator ? `<button class="notes-secondary" type="button" data-action="moderate">${labels.reports}</button>` : ''}`;
   }
   if (tools) tools.hidden = !showTools;
   const back = showBack ? `<a class="notes-back" href="${noteUrl()}">${labels.back}</a>` : '';
   const topComposer = !view && !data.thread ? quickCompose('post') : '';
   const conversation = data.thread
    ? `${card(data.thread,true)}${data.thread.deleted ? '' : data.thread.canReply ? quickCompose('reply') : `<p class="notes-empty">${labels.restricted}</p>`}` : '';
   const blank = view === 'saved' ? labels.noSaved : view === 'reports' ? labels.noReports : thread ? labels.noReplies
    : feedPlace ? labels.noLocalNotes : labels.empty;
   board.innerHTML = `${back}${!embedded && story ? storyLink(data.story) : ''}${filters}
    ${topComposer}${conversation}<div class="notes-list">${items.map(item => card(item)).join('') || `<p class="notes-empty">${blank}</p>`}</div>
    ${data.next !== null ? `<button class="notes-secondary notes-more" type="button" data-action="load">${labels.loadMore}</button>` : ''}
    <p class="notes-status" role="status" aria-label="${labels.status}">${esc(message)}</p>`;
  }

  async function refresh(append = false, message = '') {
   const version = ++sequence;
   const params = new URLSearchParams();
   if (story) params.set('story', story);
   if (thread) params.set('thread', thread);
   if (view) params.set('view', view);
   if (feedPlace && !view) params.set('place', feedPlace);
   if (append && data?.next) params.set('offset', data.next);
   try {
    const response = await api('/api/notes?' + params);
    if (version !== sequence || !board.isConnected) return false;
    data = response;
    restoreGuestDraft();
    items = append ? [...items, ...response.notes.filter(note => !items.some(item => item.id === note.id))] : response.notes;
    paint(message);
    return true;
   } catch (error) {
    if (version !== sequence || !board.isConnected) return false;
    const message = labels[errors[error.message] ?? 'storage'];
    if (data) status(message);
    else paint(message);
    return false;
   }
  }

  function showComposer(draft) {
   if (activeComposer?.open) return;
   const opener = document.activeElement;
   const dialog = document.createElement('dialog');
   activeComposer = dialog;
   dialog.className = 'notes-composer-dialog';
   dialog.setAttribute('aria-labelledby', 'note-compose-heading');
   const quickReply = draft.mode === 'reply';
   const placeholder = quickReply ? labels.replyPrompt : draft.mode === 'quote' ? labels.quotePrompt : labels.prompt;
   const submitLabel = data.viewer.signedIn ? quickReply ? labels.reply : labels.post : labels.loginAction;
   const initial = [...(data.viewer.name || 'D')][0];
   const tool = (symbol, label, action) => `<button class="notes-tool" type="button" data-compose-action="${action}" aria-label="${labels[label]}" title="${labels[label]}">${icon(symbol)}</button>`;
   dialog.innerHTML = `<form class="notes-compose-shell">
    <header class="notes-compose-header"><button class="notes-compose-cancel" type="button" data-compose-action="close">${labels.cancel}</button>
     <h2 class="notes-sr" id="note-compose-heading">${quickReply ? labels.reply : draft.mode === 'quote' ? labels.quote : labels.composeTitle}</h2>
     <div class="notes-compose-top-actions"><button class="notes-drafts-button" type="button" data-compose-action="drafts">${labels.drafts}</button>
      <button class="notes-primary notes-send" type="submit">${submitLabel}</button></div></header>
    <div class="notes-compose-editor">
     ${draft.title ? `<p class="notes-compose-context" dir="auto">${esc(draft.title)}</p>` : ''}
     <div class="notes-compose-text"><div class="notes-avatar" aria-hidden="true">${esc(initial)}</div>
      <textarea name="body" aria-label="${quickReply ? labels.reply : labels.add}" placeholder="${placeholder}" dir="auto">${esc(draft.body)}</textarea></div>
     <div class="notes-compose-attachment"></div>
     <div class="notes-compose-document"></div>
     ${data.viewer.signedIn && !data.viewer.name ? `<label class="notes-field notes-compose-name">${labels.name}<input name="name" maxlength="80" autocomplete="nickname" value="${esc(draft.name)}" required></label>` : ''}
    </div>
    <footer class="notes-compose-footer">
     <p class="notes-compose-status" role="status"></p>
     <div class="notes-compose-options"><details class="notes-compose-option">
      <summary>${icon('audience')}<span data-audience></span></summary>
      <label class="notes-field">${labels.audience}<select name="replyPolicy">
       <option value="everyone">${labels.everyone}</option><option value="author"${draft.replyPolicy === 'author' ? ' selected' : ''}>${labels.author}</option>
      </select></label></details>
     ${!quickReply ? `<details class="notes-compose-option notes-compose-place"><summary>${icon('location')}<span data-place>${labels.location}</span></summary>
       <div class="notes-compose-fields">
       <button class="notes-locate" type="button" data-compose-action="locate">${icon('location')}${labels.useLocation}</button>
       <p class="notes-location-hint">${labels.locationHint}</p>
       <p class="notes-location-status" role="status"></p>
       <label class="notes-field">${labels.place}<input name="area" maxlength="60" dir="auto" value="${esc(draft.area)}"></label>
       <div class="notes-location-actions"><button class="notes-clear-place" type="button" data-compose-action="clear-place" hidden>${labels.removeLocation}</button>
        <span class="notes-place-credit"><a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></span></div></div></details>` : ''}</div>
     <div class="notes-compose-toolbar">${tool('image','image','image')}${tool('camera','camera','camera')}${tool('document','document','document')}${tool('link','addLink','link')}
       <input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" hidden>
       <input type="file" name="camera" accept="image/*" capture="environment" hidden>
       <input type="file" name="document" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" hidden>
       <div class="notes-compose-meter"><span class="notes-meter-ring" aria-hidden="true"></span><output class="notes-counter" aria-label="${labels.remaining}"></output></div>
     </div>
    </footer>
   </form><section class="notes-drafts-panel" hidden></section>`;
   document.body.append(dialog);
   const form = dialog.querySelector('form');
   const bodyInput = form.elements.namedItem('body');
   const send = form.querySelector('.notes-send');
   const notice = form.querySelector('.notes-compose-status');
   const attachment = form.querySelector('.notes-compose-attachment');
   const documentAttachment = form.querySelector('.notes-compose-document');
   const replySetting = form.elements.namedItem('replyPolicy');
   const areaInput = form.elements.namedItem('area');
   const draftsPanel = dialog.querySelector('.notes-drafts-panel');
   const locationStatus = form.querySelector('.notes-location-status');
   const clearPlace = form.querySelector('.notes-clear-place');
   let placeRevision = 0;
   let pending = false;
   const attachmentReads = new Map();
   let posted = false;
   let saveTimer;

   const displayMeter = () => {
    const length = lengthOf(bodyInput.value);
    form.querySelector('.notes-counter').textContent = length + '/280';
    form.querySelector('.notes-compose-meter').classList.toggle('notes-over-limit', length > 280);
    form.querySelector('.notes-meter-ring').style.setProperty('--notes-fill', Math.min(length / 280, 1) + 'turn');
    send.disabled = pending || attachmentReads.size > 0 || length > 280
     || (!bodyInput.value.trim() && !draft.photo && !draft.document);
    form.querySelector('[data-audience]').textContent = labels[replySetting.value];
    if (areaInput) {
     const place = areaInput.value.trim();
     const placeLabel = place || labels.location;
     const placeSummary = form.querySelector('[data-place]');
     placeSummary.textContent = placeLabel;
     placeSummary.title = placeLabel;
     clearPlace.hidden = !place;
    }
   };
   const remember = () => {
    clearTimeout(saveTimer);
    draft.body = bodyInput.value;
    draft.name = form.elements.namedItem('name')?.value;
    draft.replyPolicy = replySetting.value;
    if (areaInput) {
     draft.area = areaInput.value.trim();
     draft.scope = draft.area ? 'city' : '';
    }
    draft.updated = Date.now();
    const all = readDrafts();
    if (draft.body.trim() || draft.photo || draft.document) all[draft.id] = draft;
    else delete all[draft.id];
    updateDrafts(all);
   };
   const paintPhoto = () => {
    if (!draft.photo) { attachment.textContent = ''; return; }
    attachment.innerHTML = `<figure class="notes-photo-preview"><img src="data:image/jpeg;base64,${esc(draft.photo.jpeg)}" alt="">
      <button type="button" class="notes-photo-remove" data-compose-action="remove-photo" aria-label="${labels.removePhoto}">×</button></figure>
      <label class="notes-field">${labels.photoAlt}<input name="photoAlt" maxlength="160" value="${esc(draft.photo.alt)}"${data.viewer.signedIn ? ' required' : ''}></label>`;
   };
   const paintDocument = () => {
    documentAttachment.innerHTML = draft.document ? `<div class="notes-document">
     ${icon('document')}<span dir="auto">${esc(draft.document.name)}</span>
     <button class="notes-document-remove" type="button" data-compose-action="remove-document" aria-label="${labels.removeDocument}">×</button></div>` : '';
   };
   const paintDrafts = () => {
    const list = Object.values(readDrafts()).sort((a,b) => b.updated - a.updated);
    draftsPanel.innerHTML = `<header class="notes-compose-header"><button type="button" data-compose-action="resume">${labels.keepEditing}</button><h2>${labels.drafts}</h2></header>
      <div class="notes-draft-list">${list.map(item => `<div class="notes-draft-row">
      <button type="button" data-compose-action="open-draft" data-draft="${esc(item.id)}"><strong dir="auto">${esc(item.body.trim().slice(0, 105) || item.document?.name || labels.image)}</strong>
      <span>${esc(item.title || localDate.format(item.updated))}</span></button>
      <button class="notes-secondary" type="button" data-compose-action="delete-draft" data-draft="${esc(item.id)}">${labels.deleteDraft}</button></div>`).join('')
       || `<p>${labels.noDrafts}</p>`}</div>`;
   };
   const resizeToKeyboard = () => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    dialog.style.setProperty('--notes-visual-height', viewport.height + 'px');
    dialog.style.setProperty('--notes-visual-top', viewport.offsetTop + 'px');
   };

   form.addEventListener('invalid', event => {
    const disclosure = event.target.closest('details');
    if (disclosure) disclosure.open = true;
    if (event.target === areaInput) notice.textContent = labels.placeError;
   }, true);
   dialog.addEventListener('input', event => {
    notice.textContent = '';
    if (event.target === areaInput) {
     placeRevision++;
     locationStatus.textContent = '';
    }
    if (event.target.name === 'photoAlt' && draft.photo) draft.photo.alt = event.target.value;
    displayMeter();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(remember, 250);
   });
   dialog.addEventListener('change', async event => {
    const input = event.target;
    if (input.type !== 'file') return;
    const file = input.files?.[0];
    if (!file) return;
    const isDocument = input.name === 'document';
    const kind = isDocument ? 'document' : 'photo';
    const request = Symbol();
    attachmentReads.set(kind, request);
    input.value = '';
    notice.textContent = isDocument ? labels.documentProcessing : labels.imageProcessing;
    displayMeter();
    try {
     const value = isDocument ? await noteDocument(file) : {jpeg:await noteImage(file), alt:''};
     if (!dialog.open || attachmentReads.get(kind) !== request) return;
     draft[kind] = value;
     if (isDocument) paintDocument();
     else paintPhoto();
     remember();
     notice.textContent = '';
    } catch (error) {
     if (dialog.open && attachmentReads.get(kind) === request) {
      notice.textContent = isDocument
       ? labels[error.message === 'documentLimit' ? 'documentLimit' : 'documentError']
       : labels.photoError;
     }
    } finally {
     if (attachmentReads.get(kind) === request) attachmentReads.delete(kind);
     if (dialog.open) displayMeter();
    }
   });
   dialog.addEventListener('click', async event => {
    const button = event.target.closest('[data-compose-action]');
    if (!button || pending) return;
    const action = button.dataset.composeAction;
    if (action === 'close') dialog.close();
    else if (action === 'locate') {
     const revision = ++placeRevision;
     button.disabled = true;
     locationStatus.textContent = labels.locating;
     try {
      const place = await nearbyNotePlace();
      if (!dialog.open || revision !== placeRevision) return;
      areaInput.value = place;
      locationStatus.textContent = labels.locationAdded;
      displayMeter();
      remember();
     } catch (error) {
      if (dialog.open && revision === placeRevision) {
       locationStatus.textContent = error?.code === 1 ? labels.locateDenied : labels.locateUnavailable;
      }
     } finally {
      button.disabled = false;
     }
    } else if (action === 'clear-place') {
     placeRevision++;
     areaInput.value = '';
     locationStatus.textContent = '';
     displayMeter();
     remember();
    } else if (action === 'drafts') {
     remember();
     paintDrafts();
     form.hidden = true;
     draftsPanel.hidden = false;
     draftsPanel.querySelector('button')?.focus();
    } else if (action === 'resume') {
     draftsPanel.hidden = true;
     form.hidden = false;
     bodyInput.focus();
    } else if (action === 'open-draft' || action === 'delete-draft') {
     const all = readDrafts();
     const selected = all[button.dataset.draft];
     if (!selected) return;
     if (action === 'delete-draft') {
      delete all[selected.id];
      updateDrafts(all);
      if (selected.id === draft.id) {
       posted = true;
       dialog.close();
      } else paintDrafts();
     } else if (selected.id === draft.id) {
      draftsPanel.hidden = true;
      form.hidden = false;
      bodyInput.focus();
     } else {
      dialog.close();
      showComposer(selected);
     }
    } else if (['image', 'camera', 'document'].includes(action)) form.elements.namedItem(action).click();
    else if (action === 'remove-photo' || action === 'remove-document') {
     const kind = action === 'remove-photo' ? 'photo' : 'document';
     attachmentReads.delete(kind);
     delete draft[kind];
     if (kind === 'document') paintDocument();
     else paintPhoto();
     notice.textContent = '';
     displayMeter();
     remember();
    } else if (action === 'link') {
     const value = window.prompt(labels.addLink)?.trim();
     if (!value) return;
     try {
      const url = new URL(value);
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error();
      bodyInput.setRangeText(' ' + url.href + ' ', bodyInput.selectionStart, bodyInput.selectionEnd, 'end');
      bodyInput.focus();
      displayMeter();
      remember();
     } catch {
      notice.textContent = labels.invalidLink;
     }
    }
   });
   dialog.addEventListener('cancel', event => { if (pending) event.preventDefault(); });
   dialog.addEventListener('close', () => {
    if (!posted) remember();
    else clearTimeout(saveTimer);
    window.removeEventListener('pagehide', remember);
    window.visualViewport?.removeEventListener('resize', resizeToKeyboard);
    window.visualViewport?.removeEventListener('scroll', resizeToKeyboard);
    dialog.remove();
    if (activeComposer === dialog) {
     activeComposer = null;
     if (opener?.isConnected) opener.focus({preventScroll:true});
    }
    if (!document.querySelector('.notes-composer-dialog[open]')) document.documentElement.classList.remove('notes-composing');
   });
   form.addEventListener('submit', async event => {
    event.preventDefault();
    if (send.disabled) return;
    remember();
    if (!data.viewer.signedIn) {
     try { sessionStorage.setItem(guestTransfer, draft.id); } catch {}
     location.assign(signIn);
     return;
    }
    pending = true;
    displayMeter();
    try {
     await api('/api/notes', {id:draft.id, action:'post', name:draft.name, body:draft.body, story:draft.story || undefined,
      scope:draft.scope || undefined, area:areaInput ? draft.area : undefined, replyPolicy:draft.replyPolicy, photo:draft.photo, document:draft.document,
      ...(draft.mode === 'reply' && {parent:draft.target}), ...(draft.mode === 'quote' && {quote:draft.target})});
     const all = readDrafts();
     delete all[draft.id];
     updateDrafts(all);
     posted = true;
     dialog.close();
     await refresh(false, labels.posted);
    } catch (error) {
     notice.textContent = labels[errors[error.message] ?? 'storage'];
    } finally {
     pending = false;
     if (dialog.isConnected) displayMeter();
    }
   });

   displayMeter();
   paintPhoto();
   paintDocument();
   dialog.showModal();
   window.addEventListener('pagehide', remember);
   document.documentElement.classList.add('notes-composing');
   window.visualViewport?.addEventListener('resize', resizeToKeyboard);
   window.visualViewport?.addEventListener('scroll', resizeToKeyboard);
   resizeToKeyboard();
   bodyInput.focus();
  }
  async function setFeedPlace(place) {
   const previous = feedPlace;
   feedPlace = place;
   if (await refresh() === false) {
    if (feedPlace === place) feedPlace = previous;
    return;
   }
   if (feedPlace !== place) return;
   try {
    if (place) localStorage.setItem(feedPlaceKey, place);
    else localStorage.removeItem(feedPlaceKey);
   } catch {}
   board.querySelector('.notes-feed-location summary')?.focus({preventScroll:true});
  }

  root.addEventListener('submit', event => {
   const form = event.target;
   if (!form.matches('.notes-feed-location-form')) return;
   event.preventDefault();
   const place = form.elements.namedItem('place').value.trim();
   if (place) setFeedPlace(place);
  });

  root.addEventListener('click', async event => {
   const button = event.target.closest('button[data-action]');
   if (!button || !root.contains(button)) return;
   const action = button.dataset.action;
   const id = button.closest('[data-note]')?.dataset.note;
   if (action === 'locate-feed') {
    const form = button.form;
    const feedback = form.querySelector('.notes-location-status');
    const place = form.elements.namedItem('place');
    const before = place.value;
    feedback.textContent = labels.locating;
    button.disabled = true;
    try {
     const result = await nearbyNotePlace();
     if (form.isConnected && form.closest('details').open && place.value === before) await setFeedPlace(result);
     else feedback.textContent = '';
    } catch (error) {
     feedback.textContent = error?.code === 1 ? labels.locateDenied : labels.locateUnavailable;
    } finally {
     button.disabled = false;
    }
   } else if (action === 'clear-feed-place') {
    await setFeedPlace('');
   } else if (action === 'compose') {
    launch('post');
   } else if (action === 'thread-reply' && data.thread?.canReply) {
    launch('reply', data.thread);
   } else if (action === 'saved') {
    if (!data.viewer.signedIn) { location.assign(signIn); return; }
    view = 'saved';
    await refresh();
   } else if (action === 'moderate') {
    view = 'reports';
    await refresh();
   } else if (action === 'retry' || action === 'load') {
    button.disabled = true;
    await refresh(action === 'load');
    button.disabled = false;
   } else if (id && (action === 'reply' || action === 'quote')) {
    const note = data.thread?.id === id ? data.thread : items.find(item => item.id === id);
    if (note && (action !== 'reply' || note.canReply)) launch(action, note);
   } else if (id && action === 'share') {
    const url = new URL(noteUrl(id), location.origin).href;
    try {
     if (navigator.share) {
      await navigator.share({title:'The Desi Edition · Bird',url});
      status(labels.shared);
     } else {
      await navigator.clipboard.writeText(url);
      status(labels.copied);
     }
    } catch (error) {
     if (error.name !== 'AbortError') window.prompt(labels.shareTitle, url);
    }
   } else if (id && ['like','repost','bookmark','report','delete','dismiss'].includes(action)) {
    if (!data.viewer.signedIn) { location.assign(signIn); return; }
    if (action === 'delete' && !window.confirm(labels.confirm)) return;
    button.disabled = true;
    try {
     await api('/api/notes', {id, action, active:button.getAttribute('aria-pressed') !== 'true', reason:button.dataset.reason});
     if (action === 'report') {
      button.closest('details').open = false;
      status(labels.reported);
     } else {
      await refresh(false, action === 'delete' ? labels.removed : action === 'dismiss' ? labels.resolved : '');
      board.querySelector(`[data-note="${id}"] button[data-action="${action}"]`)?.focus({preventScroll:true});
     }
    } catch (error) {
     status(labels[errors[error.message] ?? 'storage']);
    } finally {
     button.disabled = false;
    }
   }
  });

  paint();
  refresh();
 }

 window.desiMountNotes = mount;
 document.querySelectorAll('[data-notes]').forEach(mount);
})();
