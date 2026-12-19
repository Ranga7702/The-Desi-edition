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
   image:'Photo', addPhoto:'Add a photo', attach:'Attach PDF or Word document',
   photoAlt:'Describe the photo', removePhoto:'Remove photo',
   imageProcessing:'Preparing photo…', photoError:'This photo couldn’t be added. Choose another image.', photoAltError:'Add a short description of the photo.',
   documentLimit:'Choose a PDF or Word document up to 2 MB.',
   documentError:'This file couldn’t be added. Choose a valid PDF or Word document.',
   documentProcessing:'Preparing document…', removeDocument:'Remove document', downloadDocument:'Download document',
   addLink:'Insert a link', invalidLink:'Enter a valid web link.', chooseDraft:'Open draft', deleteDraft:'Discard draft', keepEditing:'Keep editing',
   shared:'Shared.', remaining:'characters used', status:'Bird status',
   categories:['U.S. immigration','Indians in America','Andhra Pradesh','Telangana']},
  te: {notes:'బర్డ్',
   add:'పోస్ట్ రాయండి', place:'ప్రాంతం పేరు', name:'అందరికీ కనిపించే పేరు', hint:'మీ పోస్ట్‌లపై ఈ పేరు కనిపిస్తుంది.',
   prompt:'వార్తపై మీ అభిప్రాయాన్ని పంచుకోండి…', replyPrompt:'చర్చలో మీ స్పందన…', quotePrompt:'మీ అభిప్రాయం జోడించండి…', post:'పోస్ట్ చేయండి',
   reply:'ప్రత్యుత్తరం', quote:'వ్యాఖ్యతో పంచుకోండి', repost:'రీపోస్ట్', undo:'రీపోస్ట్ రద్దు', like:'ఇష్టం', unlike:'ఇష్టం రద్దు', share:'పంచుకోండి',
   more:'మరిన్ని', remove:'పోస్ట్ తొలగించండి', report:'ఫిర్యాదు', dismiss:'ఫిర్యాదులు మూసివేయండి', reports:'ఫిర్యాదులు', reviewing:'ఫిర్యాదు చేసిన పోస్ట్‌లు',
   spam:'స్పామ్', harassment:'వేధింపులు', 'private-info':'వ్యక్తిగత సమాచారం', other:'ఇతర కారణం', busy:'బర్డ్ తెరుస్తున్నాం…',
   empty:'ఇక్కడ ఇంకా పోస్ట్‌లు లేవు. చర్చను ప్రారంభించండి.', noReplies:'ఇంకా ప్రత్యుత్తరాలు లేవు.', noReports:'సమీక్షించాల్సిన ఫిర్యాదులు లేవు.',
   signIn:'పోస్ట్ చేయడానికి, స్పందించడానికి సైన్ ఇన్ చేయండి', loginAction:'కొనసాగించడానికి సైన్ ఇన్ చేయండి', copied:'పోస్ట్ లింక్ కాపీ అయింది.', shareTitle:'పోస్ట్ లింక్',
   reported:'సమీక్ష కోసం ఫిర్యాదు అందింది.', removed:'పోస్ట్ తొలగించాం.', resolved:'ఫిర్యాదులు ముగిశాయి.', missing:'ఈ చర్చ అందుబాటులో లేదు.',
   deleted:'ఈ పోస్ట్ తొలగించబడింది.', back:'బర్డ్‌కు తిరిగి వెళ్లండి', parent:'ముందటి పోస్ట్ చూడండి', read:'వార్త చదవండి', follow:'చర్చ చూడండి',
   cancel:'రద్దు చేయండి', newest:'తాజా పోస్ట్‌లు', discussion:'చర్చ', loadMore:'మరిన్ని చూడండి', retry:'మళ్లీ ప్రయత్నించండి',
   invalid:'280 అక్షరాల వరకు రాసి అవసరమైన వివరాలు చూడండి.', placeError:'పోస్ట్‌కు సంబంధించిన ప్రాంతం పేరు ఇవ్వండి.',
   nameError:'అందరికీ కనిపించే పేరు ఇవ్వండి. మీ ఇమెయిల్‌కు బదులు పేరు వాడండి.',
   storage:'బర్డ్ తెరవలేకపోయాం. మళ్లీ ప్రయత్నించండి.', later:'ఒక నిమిషం తర్వాత మళ్లీ ప్రయత్నించండి.',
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
   image:'ఫోటో', addPhoto:'ఫోటో జోడించండి', attach:'PDF లేదా Word పత్రాన్ని జోడించండి',
   photoAlt:'ఫోటోను వివరించండి', removePhoto:'ఫోటో తొలగించండి',
   imageProcessing:'ఫోటో సిద్ధం చేస్తున్నాం…', photoError:'ఫోటో జోడించలేకపోయాం. మరో ఫోటో ఎంచుకోండి.', photoAltError:'ఫోటో గురించి చిన్న వివరణ రాయండి.',
   documentLimit:'2 MB లోపు PDF లేదా Word పత్రాన్ని ఎంచుకోండి.',
   documentError:'ఈ ఫైల్‌ను జోడించలేకపోయాం. సరైన PDF లేదా Word పత్రాన్ని ఎంచుకోండి.',
   documentProcessing:'పత్రాన్ని సిద్ధం చేస్తున్నాం…', removeDocument:'పత్రాన్ని తొలగించండి', downloadDocument:'పత్రాన్ని డౌన్‌లోడ్ చేయండి',
   addLink:'లింక్ జోడించండి', invalidLink:'సరైన వెబ్ లింక్ ఇవ్వండి.', chooseDraft:'డ్రాఫ్ట్ తెరవండి', deleteDraft:'డ్రాఫ్ట్ తొలగించండి', keepEditing:'రాయడం కొనసాగించండి',
   shared:'పంచుకున్నారు.', remaining:'అక్షరాలు వాడారు', status:'బర్డ్ స్థితి',
   categories:['అమెరికా ఇమిగ్రేషన్','అమెరికాలో భారతీయులు','ఆంధ్రప్రదేశ్','తెలంగాణ']},
 };
 const paths = {
  reply:'M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13H9.756z',
  repost:'M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z',
  like:'M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z',
  likeActive:'M20.884 13.19c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z',
  bookmark:'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z',
  bookmarkActive:'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5z',
  share:'M12 2.59l5.7 5.7-1.41 1.42L13 6.41V16h-2V6.41l-3.3 3.3-1.41-1.42L12 2.59zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z',
  more:'M3 12c0-1.1.9-2 2-2s2 .9 2 2-.9 2-2 2-2-.9-2-2zm9 2c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm7 0c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2z',
  image:'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm-1 13 4-4 3 3 4-5 5 6M8 8h.01',
  document:'m20 11-8 8a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8',
  download:'M12 4v11m-4-4 4 4 4-4M5 16v3h14v-3',
  link:'m10 14 4-4m-7 6-1 .9a3 3 0 0 1-4.2-4.2l4.5-4.5a3 3 0 0 1 4.2 0m3 7a3 3 0 0 0 4.2 0l4.5-4.5a3 3 0 0 0-4.2-4.2L17 8',
  audience:'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16Zm-7 8h14M12 4c4 4 4 12 0 16-4-4-4-12 0-16Z',
  location:'M18 10c0 4-6 9-6 9s-6-5-6-9a6 6 0 1 1 12 0Zm-6 0h.01',
  write:'m5 19 4-.8L19 8l-3-3L5.8 15.1 5 19Zm8.6-11.4 3 3',
 };
 const filledIcons = new Set(['reply', 'repost', 'like', 'likeActive', 'bookmark', 'bookmarkActive', 'share', 'more']);
 const icon = name => {
  const path = paths[name] ?? paths[name.replace(/Active$/, '')];
  return filledIcons.has(name)
   ? `<svg class="notes-icon" width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`
   : `<svg class="notes-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
 };
 const feedPlaceKey = 'desi-notes-feed-place';
 const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
 const lengthOf = value => [...value.normalize('NFC')].length;
 const authorHandle = name => {
  const slug = String(name ?? '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 15);
  return '@' + (slug || 'member');
 };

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
  if (!/\.(pdf|docx?)$/i.test(file.name)) throw new Error('documentError');
  if ([...file.name.normalize('NFC')].length > 160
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

 function getDocLang() {
  return document.documentElement.lang === 'te' ? 'te' : 'en';
 }
 function detectBrowserLang() {
  const langs = Array.isArray(navigator.languages) && navigator.languages.length ? navigator.languages : [navigator.language];
  return langs.some(item => /^te\b/i.test(String(item ?? ''))) ? 'te' : 'en';
 }
 function readSavedLang() {
  try {
   const saved = JSON.parse(localStorage.getItem('edition-prefs') ?? 'null');
   return saved?.lang === 'te' ? 'te' : saved?.lang === 'en' ? 'en' : null;
  } catch {
   return null;
  }
 }
 function saveEditionLang(nextLang) {
  try {
   const current = JSON.parse(localStorage.getItem('edition-prefs') ?? '{}') ?? {};
   const base = { area: 'national', locationMode: 'auto', topics: [0, 1, 2, 3], topicVersion: 2 };
   localStorage.setItem('edition-prefs', JSON.stringify({ ...base, ...current, lang: nextLang }));
  } catch {}
 }
 function syncBirdPageLanguage() {
  if (!document.body?.classList.contains('notes-page')) return;
  const url = new URL(location.href);
  const urlLang = url.searchParams.get('lang');
  let activeLang = urlLang === 'te' ? 'te' : urlLang === 'en' ? 'en' : null;
  if (activeLang) {
   saveEditionLang(activeLang);
  } else {
   activeLang = readSavedLang() ?? detectBrowserLang();
  }
  const applyPageLang = nextLang => {
   const te = nextLang === 'te';
   document.documentElement.lang = nextLang;
   document.title = te ? 'బర్డ్ | ది దేశీ ఎడిషన్' : 'Bird | The Desi Edition';
   const nextUrl = new URL(location.href);
   if (te) nextUrl.searchParams.set('lang', 'te');
   else nextUrl.searchParams.delete('lang');
   if (nextUrl.href !== location.href) history.replaceState(null, '', nextUrl);
   const toggleLink = document.querySelector('.notes-language');
   if (toggleLink) {
    const altUrl = new URL(location.href);
    if (te) altUrl.searchParams.delete('lang');
    else altUrl.searchParams.set('lang', 'te');
    toggleLink.href = altUrl.pathname + altUrl.search;
    toggleLink.lang = te ? 'en' : 'te';
    toggleLink.textContent = te ? 'English' : 'తెలుగు';
   }
  };
  applyPageLang(activeLang);
  const toggleLink = document.querySelector('.notes-language');
  if (toggleLink && !toggleLink.dataset.langWired) {
   toggleLink.dataset.langWired = 'true';
   toggleLink.addEventListener('click', event => {
    event.preventDefault();
    const nextLang = getDocLang() === 'te' ? 'en' : 'te';
    saveEditionLang(nextLang);
    applyPageLang(nextLang);
   });
  }
 }
 syncBirdPageLanguage();

 function mount(root) {
  if (!root || started.has(root)) return;
  started.add(root);
  let lang = getDocLang();
  let labels = copy[lang];
  const embedded = root.classList.contains('notes-embedded');
  const query = new URLSearchParams(location.search);
  const story = root.dataset.story || (!embedded && query.get('story')) || '';
  const thread = story ? '' : root.dataset.thread || '';
  const board = root.querySelector('.notes-mount');
  const sessionDrafts = Object.create(null);
  const guestDraftKey = 'desi-note-drafts:guest';
  const guestTransfer = 'desi-note-drafts:signin';
  let locale, numbers, localDate, shortDate, relativeDate;
  function syncLocale() {
   lang = getDocLang();
   labels = copy[lang];
   locale = lang === 'te' ? 'te-IN' : 'en-US';
   numbers = new Intl.NumberFormat(locale, {notation:'compact', maximumFractionDigits:1});
   localDate = new Intl.DateTimeFormat(locale, {dateStyle:'medium', timeStyle:'short'});
   shortDate = new Intl.DateTimeFormat(locale, {month:'short', day:'numeric'});
   relativeDate = new Intl.RelativeTimeFormat(locale, {numeric:'auto',style:'narrow'});
  }
  function syncEmbeddedHeading() {
   const heading = root.querySelector('.notes-widget-heading');
   if (!heading) return;
   const h2 = heading.querySelector('h2');
   const link = heading.querySelector('a');
   if (h2) h2.textContent = lang === 'te' ? 'బర్డ్‌లో ఈ కథనంపై చర్చ' : 'Discuss on Bird';
   if (link) {
    link.textContent = lang === 'te' ? 'చర్చ తెరవండి' : 'Open discussion';
    if (story) link.href = '/bird?story=' + encodeURIComponent(story) + (lang === 'te' ? '&lang=te' : '');
   }
  }
  syncLocale();
  syncEmbeddedHeading();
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
  const signIn = '/login?return_to=' + encodeURIComponent(location.pathname + location.search + location.hash);
  const loginLink = key => `<a class="notes-primary" href="${esc(signIn)}" target="_top">${labels[key]}</a>`;
  const storyLink = context => !context ? '' : `<a class="notes-story" href="${esc(context.href + (context.regional && lang === 'te' ? '?lang=te' : ''))}">
    <span>${esc(labels.categories[context.category] ?? labels.read)}</span><strong>${esc(context.title[lang === 'te' ? 1 : 0])}</strong></a>`;
  const status = message => { board.querySelector('.notes-status').textContent = message; };
  const errors = {invalid:'invalid', place:'placeError', name:'nameError', storage:'storage', later:'later', missing:'missing', forbidden:'forbidden', photo:'photoError', photoAlt:'photoAltError', document:'documentError', replyPolicy:'restricted'};

  async function api(url, payload) {
   const csrf = window.desiAuth?.getCsrfToken?.();
   const response = await fetch(url, payload ? {
    method:'POST', body:JSON.stringify(payload), headers:{'Content-Type':'application/json', ...(csrf ? {'X-CSRF-Token': csrf} : {})},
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
      title="${key === 'reply' && !note.canReply ? labels.restricted : labels[label]}"><span class="notes-icon-halo">${icon(selected ? `${symbol}Active` : symbol)}</span>${count(value)}</button>`;
   const noteReports = data?.reports?.[note.id] ?? [];
   const reportMenu = (view !== 'reports') ? `<details class="notes-menu"><summary aria-label="${labels.more}" title="${labels.more}">${icon('more')}</summary>
    <div class="notes-menu-sheet"><span>${labels.report}</span>${reasons.map(reason => `<button type="button" data-action="report" data-reason="${reason}">${labels[reason]}</button>`).join('')}
    ${note.canDelete ? `<button type="button" data-action="delete">${labels.remove}</button>` : ''}</div></details>` : '';
   const boost = `<details class="notes-boost"><summary class="notes-action" data-action="boost" aria-label="${labels.repost}" title="${labels.repost}" data-active="${note.reposted}"><span class="notes-icon-halo">${icon('repost')}</span>${count(note.reposts)}</summary>
     <div class="notes-menu-sheet"><button type="button" data-action="repost" aria-pressed="${note.reposted}">${note.reposted ? labels.undo : labels.repost}</button>
     <button type="button" data-action="quote">${labels.quote}</button></div></details>`;
   return `<article class="notes-card${isThread ? ' notes-root' : ''}" data-note="${note.id}">
    ${note.bumped && !embedded && !isThread && !thread && !story && !view ? `<p class="notes-reposted"><span aria-hidden="true">⇄</span> ${labels.boosted}</p>` : ''}
    <div class="notes-card-grid"><div class="notes-avatar" aria-hidden="true">${esc(initials)}</div><div class="notes-card-content">
      <header class="notes-byline"><strong>${esc(note.author)}</strong><span class="notes-handle">${esc(authorHandle(note.author))}</span><span class="notes-dot" aria-hidden="true">·</span><a href="${url}" aria-label="${labels.follow}"><time datetime="${date.toISOString()}" title="${esc(localDate.format(date))}">${noteTime(date)}</time></a>${reportMenu}</header>
      ${details ? `<p class="notes-place">${esc(details)}</p>` : ''}${note.body ? `<p class="notes-body" dir="auto">${noteBody(note.body)}</p>` : ''}
      ${note.photo ? `<img class="notes-photo" src="${esc(note.photo.url)}" alt="${esc(note.photo.alt)}" loading="lazy">` : ''}
      ${note.document ? `<a class="notes-document" href="${esc(note.document.url)}" download="${esc(note.document.name)}" title="${labels.downloadDocument}">
       ${icon('download')}<span dir="auto">${esc(note.document.name)}</span></a>` : ''}
      ${!story && note.story ? storyLink(note.story) : ''}
      ${note.quote ? `<a class="notes-quote" href="${noteUrl(note.quote.id)}"><span class="notes-quote-author"><strong>${esc(note.quote.author)}</strong> <span class="notes-handle">${esc(authorHandle(note.quote.author))}</span></span><span dir="auto">${esc(note.quote.body)}</span></a>` : ''}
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
   if (tools && showTools && (!tools.firstChild || tools.dataset.lang !== lang)) {
    tools.dataset.lang = lang;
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
     <div class="notes-compose-toolbar">${tool('image','addPhoto','photo')}${tool('document','attach','document')}${tool('link','addLink','link')}
       <input type="file" name="photo" accept=".jpg,.jpeg,.png,.webp,.heic,.heif,image/jpeg,image/png,image/webp,image/heic,image/heif" hidden>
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
   form.addEventListener('change', async event => {
    const input = event.target;
    if (input.type !== 'file') return;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    const kind = input.name;
    const isDocument = kind === 'document';
    const request = Symbol();
    attachmentReads.set(kind, request);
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
    } else if (action === 'photo' || action === 'document') form.elements.namedItem(action).click();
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
     if (window.desiAuth?.openSignIn) {
      dialog.close();
      window.desiAuth.openSignIn({ returnTo: location.pathname + location.search + location.hash, reason: labels.signIn });
     } else {
      location.assign(signIn);
     }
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
    if (!data.viewer.signedIn) {
     if (window.desiAuth?.openSignIn) window.desiAuth.openSignIn({ returnTo: location.pathname + location.search + location.hash, reason: labels.signIn });
     else location.assign(signIn);
     return;
    }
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
    if (!data.viewer.signedIn) {
     if (window.desiAuth?.openSignIn) window.desiAuth.openSignIn({ returnTo: location.pathname + location.search + location.hash, reason: labels.signIn });
     else location.assign(signIn);
     return;
    }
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

  const langObserver = new MutationObserver(mutations => {
   if (!root.isConnected) { langObserver.disconnect(); return; }
   if (mutations.some(m => m.attributeName === 'lang') && getDocLang() !== lang) {
    syncLocale();
    syncEmbeddedHeading();
    paint();
   }
  });
  langObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  paint();
  refresh();
 }

 window.desiMountNotes = mount;
 document.querySelectorAll('[data-notes]').forEach(mount);
})();
