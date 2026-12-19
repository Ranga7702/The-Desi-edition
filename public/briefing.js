const briefingCopy = {
 en: {
  eyebrow:'The Daily Briefing', title:'The Morning Briefing', intro:'Hear today’s stories in English or Telugu.',
  play:'Play briefing', personalize:'Personalize', transcript:'Transcript', pause:'Pause', resume:'Resume', next:'Next story',
  stop:'Stop', restart:'Replay story', loading:'Loading today’s briefing…', ready:'Briefing ready. Select Play briefing to begin.',
  speed:'Playback speed',
  empty:'No stories match your topics today.', failed:'The briefing could not load. Select Play briefing to try again.',
  unavailable:'Audio is unavailable here. You can still read the transcript.', noVoice:'This device has no Telugu voice. You can still read the Telugu transcript.',
  complete:'Briefing complete.', audioError:'Audio could not play. You can still read the transcript.',
  language:'Language', location:'News location', metro:'Metro areas', state:'U.S. states and districts', national:'National',
  topics:'Topics', labels:['US Immigration','Indians in America','Andhra Pradesh','Telangana'], save:'Save preferences', close:'Close',
  choose:'Choose at least one topic.', detect:'Use my current location', locating:'Finding your area…', locationError:'Location unavailable. You can choose an area from the list.',
 },
 te: {
  eyebrow:'రోజువారీ వార్తలు', title:'ఉదయ వార్తలు', intro:'నేటి వార్తలను ఇంగ్లీష్ లేదా తెలుగులో వినండి.',
  play:'వార్తలు వినండి', personalize:'మీ ఎంపికలు', transcript:'వార్తల పాఠ్యం', pause:'ఆపండి', resume:'కొనసాగించండి', next:'తదుపరి వార్త',
  stop:'ముగించండి', restart:'మళ్లీ వినండి', loading:'నేటి వార్తలను సిద్ధం చేస్తున్నాం…', ready:'వార్తలు సిద్ధంగా ఉన్నాయి. వినడానికి ప్లే చేయండి.',
  speed:'ఆడియో వేగం',
  empty:'మీరు ఎంచుకున్న అంశాలకు ఈ రోజు వార్తలు లేవు.', failed:'వార్తలు లోడ్ కాలేదు. మళ్లీ ప్రయత్నించండి.',
  unavailable:'ఆడియో అందుబాటులో లేదు. వార్తల పాఠ్యాన్ని చదవవచ్చు.', noVoice:'ఈ పరికరంలో తెలుగు స్వరం అందుబాటులో లేదు. తెలుగు వార్తల పాఠ్యాన్ని చదవవచ్చు.',
  complete:'వార్తలు పూర్తయ్యాయి.', audioError:'ఆడియో ప్లే కాలేదు. వార్తల పాఠ్యాన్ని చదవవచ్చు.',
  language:'భాష', location:'వార్తల ప్రాంతం', metro:'నగర ప్రాంతాలు', state:'అమెరికా రాష్ట్రాలు, జిల్లాలు', national:'అమెరికా అంతటా',
  topics:'అంశాలు', labels:['అమెరికా ఇమిగ్రేషన్','అమెరికాలో భారతీయులు','ఆంధ్రప్రదేశ్','తెలంగాణ'], save:'ఎంపికలను సేవ్ చేయండి', close:'మూసివేయండి',
  choose:'కనీసం ఒక అంశాన్ని ఎంచుకోండి.', detect:'నా ప్రస్తుత స్థానాన్ని ఉపయోగించండి', locating:'మీ ప్రాంతాన్ని గుర్తిస్తున్నాం…', locationError:'స్థానం అందుబాటులో లేదు. జాబితా నుంచి ప్రాంతాన్ని ఎంచుకోండి.',
 },
};

function renderBriefing(lang, home = false) {
 const strings = briefingCopy[lang] ?? briefingCopy.en;
 return `<section class="brief x-side-card briefing-feature" id="briefing" aria-labelledby="brief-title"${home ? ' data-home-briefing' : ''}>
   <div class="x-brief-copy">
     <p class="eyebrow" data-brief-copy="eyebrow">${strings.eyebrow}</p>
     <h2 id="brief-title" data-brief-copy="title">${strings.title}</h2>
     <p data-brief-copy="intro">${strings.intro}</p>
     <div class="brief-actions">
       <button type="button" id="play" class="primary" data-brief-action="start">▶ <span data-brief-copy="play">${strings.play}</span></button>
       <button type="button" id="prefs" class="outline" data-brief-copy="personalize"${home ? '' : ' data-brief-action="personalize"'}>${strings.personalize}</button>
     </div>
     <div class="briefing-status" role="status"></div>
     <div id="player" hidden></div>
   </div>
   <div class="art" aria-hidden="true"><div class="wave">${[12,20,28,16,32,22,36,26,18,28,14].map((height,index) =>
     `<i style="--i:${index};height:${height}px"></i>`).join('')}</div></div>
 </section>`;
}

function briefingLocationRank(story, area) {
 const [kind, id] = area.split(':');
 const state = kind === 'metro' ? metros[id]?.[1] : kind === 'state' ? id : undefined;
 if (!state || !story.location) return 0;
 if (story.location.state !== state) return -1;
 return kind === 'metro' && story.location.metro === id ? 2 : 1;
}

function selectBriefingStories(stories, preferences) {
 const groups = preferences.topics.map(cat => stories
  .filter(story => story.cat === cat && Array.isArray(story.title) && Array.isArray(story.summary))
  .sort((a,b) => (briefingLocationRank(b,preferences.area) - briefingLocationRank(a,preferences.area))
   || (Number(b.publishedAt) || Date.parse(b.publishedOn) || 0) - (Number(a.publishedAt) || Date.parse(a.publishedOn) || 0)));
 const selected = [];
 // Give each chosen topic a place in the briefing before adding more from any topic.
 for (let round = 0; round < 8 && selected.length < 8; round++) {
  for (const group of groups) {
   if (group[round] && selected.length < 8) selected.push(group[round]);
  }
 }
 return selected;
}

if (typeof document !== 'undefined') {
 (() => {
  const card = document.querySelector('#briefing');
  if (!card) return;
  const player = card.querySelector('#player');
  const status = card.querySelector('.briefing-status');
  const home = card.hasAttribute('data-home-briefing');
  const key = 'edition-prefs';
  let localPreferences;
  const preferences = () => {
   let saved = localPreferences;
   if (!saved) {
    try { saved = JSON.parse(localStorage.getItem(key)); } catch { /* Use page defaults. */ }
   }
   const topics = Array.isArray(saved?.topics) ? [...new Set(saved.topics.filter(cat => [0,1,2,3].includes(cat)))] : [0,1,2,3];
   if (saved?.topicVersion !== 2 && topics.includes(2) && !topics.includes(3)) topics.push(3);
   return {
    ...saved, topics, topicVersion:2,
    lang: saved?.lang === 'te' || saved?.lang === 'en' ? saved.lang : document.documentElement.lang === 'te' ? 'te' : 'en',
    area: typeof saved?.area === 'string' ? saved.area : 'national',
   };
  };
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
   '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
  })[char]);

  let prefs = preferences();
  let headlines = [];
  let hasStories = false;
  let loading = null;
  let queue = [];
  let chapter = 0;
  let speed = 1;
  let utterance = null;
  let playing = false;
  let paused = false;
  let selectedLanguage = prefs.lang;
  let cardVisible = true;
  const synth = window.speechSynthesis;
  const copy = () => briefingCopy[selectedLanguage];
  const local = pair => pair?.[selectedLanguage === 'te' ? 1 : 0] ?? pair?.[0] ?? '';
  const titleOf = story => local(story.title);
  const detailsOf = story => [local(story.summary), local(story.why)].filter(Boolean).join(' ');
  const href = story => (story.regional ? '/ap-ts/' : '/article/') + encodeURIComponent(story.id)
   + (selectedLanguage === 'te' ? '?lang=te' : '');

  let dock;
  if ('IntersectionObserver' in window) {
   dock = document.createElement('div');
   dock.className = 'briefing-dock';
   dock.hidden = true;
   dock.innerHTML = '<a href="#briefing"></a><button type="button" data-brief-action="pause"></button><button type="button" data-brief-action="stop"></button>';
   dock.addEventListener('click', handleControl);
   document.body.append(dock);
   new window.IntersectionObserver(([entry]) => {
    cardVisible = entry.isIntersecting;
    updateDock();
   }).observe(card.querySelector('.brief-actions'));
  }

  function updateDock() {
   if (!dock) return;
   dock.hidden = !playing || cardVisible;
   dock.lang = selectedLanguage;
   if (dock.hidden) return;
   dock.querySelector('a').textContent = titleOf(queue[chapter]);
   dock.querySelector('[data-brief-action="pause"]').textContent = paused ? copy().resume : copy().pause;
   dock.querySelector('[data-brief-action="stop"]').textContent = copy().stop;
  }

  function updateLabels() {
   card.lang = selectedLanguage;
   card.querySelectorAll('[data-brief-copy]').forEach(node => node.textContent = copy()[node.dataset.briefCopy]);
  }

  function changePlayback(nextPlaying, nextPaused = false) {
   playing = nextPlaying;
   paused = nextPaused;
   card.classList.toggle('is-playing', playing && !paused);
   card.classList.toggle('is-paused', paused);
   card.querySelectorAll('[data-brief-action="pause"]').forEach(button => {
    button.textContent = paused ? copy().resume : copy().pause;
    button.disabled = !playing;
   });
   updateDock();
  }

  function progress(ratio) {
   const fill = player.querySelector('.x-brief-progress-fill');
   if (fill) fill.style.width = `${Math.round(Math.min(1,Math.max(0,ratio))*100)}%`;
  }

  function stop() {
   utterance = null;
   if (playing) synth?.cancel();
   changePlayback(false);
  }

  function reset() {
   stop();
   player.hidden = true;
   player.replaceChildren();
   status.textContent = '';
  }

  function refresh() {
   prefs = preferences();
   selectedLanguage = home ? document.documentElement.lang === 'te' ? 'te' : 'en' : prefs.lang;
   updateLabels();
  }

  function renderPlayer() {
   const text = copy();
   const transcriptOpen = player.querySelector('details')?.open;
   player.hidden = false;
   player.innerHTML = `<div class="x-player-head">
    <span class="x-brief-chapter">${chapter+1}/${queue.length}</span>
    <span class="x-player-track" role="status">${escape(titleOf(queue[chapter]))}</span></div>
    <div class="x-brief-progress" aria-hidden="true"><div class="x-brief-progress-fill"></div></div>
    <div class="x-player-controls">
     <button type="button" data-brief-action="replay">${text.restart}</button>
     <button type="button" data-brief-action="pause">${text.pause}</button>
     <button type="button" data-brief-action="next"${chapter+1>=queue.length ? ' disabled' : ''}>${text.next}</button>
     <button type="button" data-brief-action="speed" aria-label="${text.speed} ${speed}×">${speed}×</button>
     <button type="button" data-brief-action="stop">${text.stop}</button>
    </div>
    <details${transcriptOpen ? ' open' : ''}><summary>${text.transcript}</summary><ol>${queue.map(story =>
     `<li><a href="${escape(href(story))}">${escape(titleOf(story))}</a><p>${escape(detailsOf(story))}</p></li>`).join('')}</ol></details>
    <div class="briefing-audio-note" role="status"></div>`;
   progress(chapter/queue.length);
   changePlayback(playing, paused);
  }

  function audioMessage(message) {
   changePlayback(false);
   player.querySelector('.briefing-audio-note').textContent = message;
   player.querySelector('details').open = true;
  }

  function speak() {
   stop();
   if (!synth || !window.SpeechSynthesisUtterance) return audioMessage(copy().unavailable);
   const voice = synth.getVoices().find(candidate => candidate.lang.toLowerCase().startsWith(selectedLanguage));
   if (selectedLanguage === 'te' && !voice) return audioMessage(copy().noVoice);
   const text = [titleOf(queue[chapter]),detailsOf(queue[chapter])].join('. ');
   const next = new window.SpeechSynthesisUtterance(text);
   utterance = next;
   next.lang = selectedLanguage === 'te' ? 'te-IN' : 'en-US';
   next.voice = voice ?? null;
   next.rate = speed;
   player.querySelector('.briefing-audio-note').textContent = '';
   next.onboundary = event => {
    if (utterance === next) progress((chapter + event.charIndex/text.length)/queue.length);
   };
   next.onend = () => {
    if (utterance !== next) return;
    utterance = null;
    changePlayback(false);
    if (chapter+1 < queue.length) {
     chapter++;
     renderPlayer();
     speak();
    } else {
     progress(1);
     player.querySelector('.briefing-audio-note').textContent = copy().complete;
    }
   };
   next.onerror = () => {
    if (utterance === next) {
     utterance = null;
     audioMessage(copy().audioError);
    }
   };
   changePlayback(true);
   try {
    if (synth.paused) synth.resume();
    synth.speak(next);
   } catch {
    utterance = null;
    audioMessage(copy().audioError);
   }
  }

  function load() {
   if (loading) return loading;
   loading = fetch('/api/published-stories?scope=all').then(async response => {
    if (!response.ok) throw new Error('News feed unavailable');
    const data = await response.json();
    if (!Array.isArray(data.stories)) throw new Error('News feed unavailable');
    headlines = data.stories;
    hasStories = true;
    if (status.textContent) status.textContent = copy().ready;
   }).catch(() => {
    if (status.textContent) status.textContent = copy().failed;
   }).finally(() => { loading = null; });
   return loading;
  }

  function start() {
   refresh();
   if (!hasStories) {
    status.textContent = copy().loading;
    load();
    return;
   }
   reset();
   queue = selectBriefingStories(headlines, prefs);
   chapter = 0;
   if (!queue.length) {
    status.textContent = copy().empty;
    return;
   }
   renderPlayer();
   speak();
  }

  function personalize() {
   prefs = preferences();
   const text = copy();
   const option = (value,label) => `<option value="${escape(value)}">${escape(label)}</option>`;
   const dialog = document.createElement('dialog');
   dialog.className = 'briefing-dialog';
   dialog.setAttribute('aria-labelledby', 'briefing-settings-title');
   dialog.innerHTML = `<form>
    <h2 id="briefing-settings-title">${text.personalize}</h2>
    <label>${text.language} <select name="lang"><option value="en">English</option><option value="te">తెలుగు</option></select></label>
    <label>${text.location} <select name="area">
     ${option('national',text.national)}
     <optgroup label="${text.metro}">${Object.entries(metros).map(([id,[label]])=>option('metro:'+id,label)).join('')}</optgroup>
     <optgroup label="${text.state}">${Object.entries(states).sort((a,b)=>a[1].localeCompare(b[1])).map(([id,label])=>option('state:'+id,label)).join('')}</optgroup>
    </select></label>
    <button type="button" class="outline" data-brief-detect>${text.detect}</button>
    <p role="status"></p>
    <fieldset><legend>${text.topics}</legend>${text.labels.map((label,index)=>
     `<label><input type="checkbox" name="topic" value="${index}"${prefs.topics.includes(index)?' checked':''}> ${label}</label>`).join('')}</fieldset>
    <div class="brief-actions"><button class="primary" type="submit">${text.save}</button>
    <button class="outline" type="button" data-brief-close>${text.close}</button></div>
   </form>`;
   const form = dialog.querySelector('form');
   const message = form.querySelector('[role=status]');
   form.elements.lang.value = prefs.lang;
   form.elements.area.value = prefs.area;
   if (!form.elements.area.value) form.elements.area.value = 'national';
   let locationMode = prefs.locationMode ?? 'auto';
   form.elements.area.addEventListener('change', () => { locationMode = 'manual'; });
   const locate = form.querySelector('[data-brief-detect]');
   locate.addEventListener('click', async () => {
    locate.disabled = true;
    form.elements.area.disabled = true;
    message.textContent = text.locating;
    try {
     const area = await detectArea();
     if (!dialog.open) return;
     locationMode = 'auto';
     form.elements.area.value = area;
     message.textContent = form.elements.area.selectedOptions[0].textContent;
    } catch {
     message.textContent = text.locationError;
    } finally {
     locate.disabled = false;
     form.elements.area.disabled = false;
    }
   });
   form.querySelector('[data-brief-close]').addEventListener('click',()=>dialog.close());
   form.addEventListener('submit',event => {
    event.preventDefault();
    if (locate.disabled) return;
    const data = new FormData(form);
    const topics = data.getAll('topic').map(Number);
    if (!topics.length) { message.textContent=text.choose; return; }
    const updated = {...prefs,lang:data.get('lang'),area:data.get('area'),topics,locationMode};
    try { localStorage.setItem(key, JSON.stringify(updated)); } catch { localPreferences = updated; }
    prefs = updated;
    selectedLanguage = updated.lang;
    reset();
    updateLabels();
    dialog.close();
   });
   dialog.addEventListener('close',()=>dialog.remove(),{once:true});
   document.body.append(dialog);
   dialog.showModal();
  }

  function handleControl(event) {
   const button = event.target.closest('button[data-brief-action]');
   if (!button) return;
   switch (button.dataset.briefAction) {
    case 'start': start(); break;
    case 'personalize': personalize(); break;
    case 'replay': speak(); break;
    case 'pause':
     if (paused) synth?.resume(); else synth?.pause();
     changePlayback(true,!paused);
     break;
    case 'next':
     if (chapter+1 < queue.length) { chapter++; renderPlayer(); speak(); }
     break;
    case 'speed':
     speed = speed===1 ? 1.25 : speed===1.25 ? 1.5 : 1;
     button.textContent = speed+'×';
     button.setAttribute('aria-label',copy().speed+' '+speed+'×');
     if (playing) speak();
     break;
    case 'stop': reset(); break;
   }
  }
  card.addEventListener('click',handleControl);
  window.desiBriefing = {
   refresh, reset,
   setStories(stories) { headlines = stories; hasStories = true; },
  };
  refresh();
  if (!home) load();
 })();
}
