(() => {
 const scopes = ['village', 'city', 'state', 'national', 'international'];
 const reasons = ['spam', 'harassment', 'private-info', 'other'];
 const started = new WeakSet();
 const copy = {
  en: {all:'All places', village:'Village', city:'City', state:'State', national:'National', international:'International',
   add:'Write a note', place:'Place name', scope:'Area', name:'Public display name', hint:'Your display name will appear on your notes.',
   prompt:'Share your take on the news…', replyPrompt:'Add to the discussion…', quotePrompt:'Add your take…', post:'Post note',
   reply:'Reply', quote:'Quote', repost:'Repost', undo:'Undo repost', like:'Like', unlike:'Unlike', share:'Share', more:'More',
   remove:'Delete note', report:'Report', dismiss:'Dismiss reports', reports:'Reports', reviewing:'Reported notes',
   spam:'Spam', harassment:'Harassment', 'private-info':'Private information', other:'Other', busy:'Loading notes…',
   empty:'No notes here yet. Start the conversation.', noReplies:'No replies yet.', noReports:'No reports to review.',
   signIn:'Sign in to post and reply', loginAction:'Sign in to continue', copied:'Note link copied.', shareTitle:'Note link',
   reported:'Report sent for review.', removed:'Note deleted.', resolved:'Reports dismissed.', missing:'This discussion is unavailable.',
   deleted:'This note was removed.', back:'All notes', parent:'View parent note', read:'Read story', follow:'Open thread',
   cancel:'Cancel', newest:'Latest notes', discussion:'Discussion', loadMore:'Load more', retry:'Try again',
   invalid:'Enter up to 280 characters and check the required fields.', placeError:'Enter the place you’re posting about.',
   nameError:'Choose a public display name. Use a name instead of your email.',
   storage:'Notes couldn’t load. Please try again.', later:'Give it a minute, then try again.',
   forbidden:'This action is unavailable.', confirm:'Delete this note?', boosted:'Reposted', posted:'Note posted.',
   shared:'Shared.', remaining:'characters used', selected:'Selected area', status:'Notes status',
   categories:['U.S. immigration','Indians in America','Andhra Pradesh','Telangana']},
  te: {all:'అన్ని ప్రాంతాలు', village:'గ్రామం', city:'నగరం', state:'రాష్ట్రం', national:'జాతీయం', international:'అంతర్జాతీయం',
   add:'నోట్ రాయండి', place:'ప్రాంతం పేరు', scope:'ప్రాంతం', name:'అందరికీ కనిపించే పేరు', hint:'మీ నోట్స్‌పై ఈ పేరు కనిపిస్తుంది.',
   prompt:'వార్తపై మీ అభిప్రాయాన్ని పంచుకోండి…', replyPrompt:'చర్చలో మీ స్పందన…', quotePrompt:'మీ అభిప్రాయం జోడించండి…', post:'నోట్ పోస్ట్ చేయండి',
   reply:'ప్రత్యుత్తరం', quote:'వ్యాఖ్యతో పంచుకోండి', repost:'రీపోస్ట్', undo:'రీపోస్ట్ రద్దు', like:'ఇష్టం', unlike:'ఇష్టం రద్దు', share:'పంచుకోండి',
   more:'మరిన్ని', remove:'నోట్ తొలగించండి', report:'ఫిర్యాదు', dismiss:'ఫిర్యాదులు మూసివేయండి', reports:'ఫిర్యాదులు', reviewing:'ఫిర్యాదు చేసిన నోట్స్',
   spam:'స్పామ్', harassment:'వేధింపులు', 'private-info':'వ్యక్తిగత సమాచారం', other:'ఇతర కారణం', busy:'నోట్స్ తెరుస్తున్నాం…',
   empty:'ఇక్కడ ఇంకా నోట్స్ లేవు. చర్చను ప్రారంభించండి.', noReplies:'ఇంకా ప్రత్యుత్తరాలు లేవు.', noReports:'సమీక్షించాల్సిన ఫిర్యాదులు లేవు.',
   signIn:'పోస్ట్ చేయడానికి, స్పందించడానికి సైన్ ఇన్ చేయండి', loginAction:'కొనసాగించడానికి సైన్ ఇన్ చేయండి', copied:'నోట్ లింక్ కాపీ అయింది.', shareTitle:'నోట్ లింక్',
   reported:'సమీక్ష కోసం ఫిర్యాదు అందింది.', removed:'నోట్ తొలగించాం.', resolved:'ఫిర్యాదులు ముగిశాయి.', missing:'ఈ చర్చ అందుబాటులో లేదు.',
   deleted:'ఈ నోట్ తొలగించబడింది.', back:'అన్ని నోట్స్', parent:'ముందటి నోట్ చూడండి', read:'వార్త చదవండి', follow:'చర్చ చూడండి',
   cancel:'రద్దు చేయండి', newest:'తాజా నోట్స్', discussion:'చర్చ', loadMore:'మరిన్ని చూడండి', retry:'మళ్లీ ప్రయత్నించండి',
   invalid:'280 అక్షరాల వరకు రాసి అవసరమైన వివరాలు చూడండి.', placeError:'పోస్ట్‌కు సంబంధించిన ప్రాంతం పేరు ఇవ్వండి.',
   nameError:'అందరికీ కనిపించే పేరు ఇవ్వండి. మీ ఇమెయిల్‌కు బదులు పేరు వాడండి.',
   storage:'నోట్స్ తెరవలేకపోయాం. మళ్లీ ప్రయత్నించండి.', later:'ఒక నిమిషం తర్వాత మళ్లీ ప్రయత్నించండి.',
   forbidden:'ఈ చర్య అందుబాటులో లేదు.', confirm:'ఈ నోట్ తొలగించాలా?', boosted:'రీపోస్ట్ చేశారు', posted:'నోట్ పోస్ట్ అయింది.',
   shared:'పంచుకున్నారు.', remaining:'అక్షరాలు వాడారు', selected:'ఎంచుకున్న ప్రాంతం', status:'నోట్స్ స్థితి',
   categories:['అమెరికా ఇమిగ్రేషన్','అమెరికాలో భారతీయులు','ఆంధ్రప్రదేశ్','తెలంగాణ']},
 };
 const glyph = {reply:'↳', repost:'⇄', quote:'“', like:'♡', unlike:'♥', share:'↗'};
 const esc = value => String(value ?? '').replace(/[&<>"']/g, char =>
  ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
 const lengthOf = value => [...value.normalize('NFC')].length;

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
  const drafts = new Map();
  const localDate = new Intl.DateTimeFormat(lang === 'te' ? 'te-IN' : 'en-US', {dateStyle:'medium', timeStyle:'short'});
  let scope = !story && !thread && scopes.includes(query.get('scope')) ? query.get('scope') : '';
  let view = '';
  let data = null;
  let items = [];
  let openComposer = null;
  let sequence = 0;
  const noteUrl = id => '/notes' + (id ? '/' + id : '') + (lang === 'te' ? '?lang=te' : '');
  const signIn = '/signin-with-chatgpt?return_to=' + encodeURIComponent(location.pathname + location.search + location.hash);
  const loginLink = key => `<a class="notes-primary" href="${esc(signIn)}" target="_top">${labels[key]}</a>`;
  const storyLink = context => !context ? '' : `<a class="notes-story" href="${esc(context.href + (context.regional && lang === 'te' ? '?lang=te' : ''))}">
    <span>${esc(labels.categories[context.category] ?? labels.read)}</span><strong>${esc(context.title[lang === 'te' ? 1 : 0])}</strong></a>`;
  const status = message => { board.querySelector('.notes-status').textContent = message; };
  const errors = {invalid:'invalid', place:'placeError', name:'nameError', storage:'storage', later:'later', missing:'missing', forbidden:'forbidden'};

  async function api(url, payload) {
   const response = await fetch(url, payload ? {
    method:'POST', body:JSON.stringify(payload), headers:{'Content-Type':'application/json'},
   } : undefined);
   const result = await response.json().catch(() => ({}));
   if (!response.ok) throw new Error(result.error ?? 'storage');
   return result;
  }

  function composer(key, mode, target) {
   if (!data?.viewer.signedIn) return `<div class="notes-signin">${loginLink(mode === 'post' ? 'signIn' : 'loginAction')}</div>`;
   const draft = drafts.get(key) ?? {};
   const placeScopes = ['village', 'city', 'state'];
   const selectedScope = draft.scope ?? scope;
   const placeOptions = scopes.map(item => `<option value="${item}"${(draft.scope ?? scope) === item ? ' selected' : ''}>${labels[item]}</option>`).join('');
   const placeholder = mode === 'reply' ? labels.replyPrompt : mode === 'quote' ? labels.quotePrompt : labels.prompt;
   const quickReply = mode === 'reply';
   const bodyLabel = mode === 'reply' ? labels.reply : mode === 'quote' ? labels.quote : labels.add;
   return `<form class="notes-composer" data-compose="${esc(key)}" data-mode="${mode}" data-target="${esc(target)}" aria-label="${bodyLabel}">
    ${data.viewer.name ? '' : `<label class="notes-field">${labels.name}<input name="name" maxlength="80" value="${esc(draft.name)}" required autocomplete="nickname"></label><p class="notes-hint">${labels.hint}</p>`}
    <label class="notes-field notes-text-field"><span class="notes-sr">${bodyLabel}</span><textarea name="body" rows="${quickReply ? 2 : 3}" placeholder="${placeholder}" required>${esc(draft.body)}</textarea></label>
    ${!quickReply ? `<div class="notes-fields"><label class="notes-field">${labels.scope}<select name="scope"><option value="">${labels.all}</option>${placeOptions}</select></label>
      <label class="notes-field">${labels.place}<input name="area" maxlength="120" value="${esc(draft.area)}"${selectedScope ? '' : ' disabled'}${placeScopes.includes(selectedScope) ? ' required' : ''}></label></div>` : ''}
    <div class="notes-compose-tools"><span class="notes-counter" aria-label="${labels.remaining}">${lengthOf(draft.body ?? '')}/280</span>
    ${target && !(quickReply && key === 'thread') ? `<button type="button" class="notes-quiet" data-action="cancel">${labels.cancel}</button>` : ''}
    <button class="notes-primary" type="submit">${quickReply ? labels.reply : labels.post}</button></div></form>`;
  }

  function card(note, isThread = false) {
   const url = noteUrl(note.id);
   if (note.deleted) return `<article class="notes-card notes-deleted"><p>${labels.deleted}</p>${note.parent ? `<a href="${noteUrl(note.parent)}">${labels.parent}</a>` : ''}</article>`;
   const count = (value, selected) => `<span class="notes-count"${selected ? ' data-active="true"' : ''}>${value || ''}</span>`;
   const initials = note.author.trim().split(/\s+/).slice(0, 2).map(word => [...word][0] ?? '').join('');
   const date = new Date(note.createdAt);
   const details = (note.area ? labels[note.scope] + ' · ' + note.area : labels[note.scope]) || '';
   const action = (key, icon, label, value, selected) => `<button type="button" class="notes-action" data-action="${key}" aria-label="${labels[label]}"
     ${selected === undefined ? '' : `aria-pressed="${selected}"`} title="${labels[label]}"><span class="notes-icon" aria-hidden="true">${glyph[icon]}</span>${count(value, selected)}</button>`;
   const noteReports = data?.reports?.[note.id] ?? [];
   const reportMenu = (view !== 'reports') ? `<details class="notes-menu"><summary aria-label="${labels.more}" title="${labels.more}">···</summary>
    <div class="notes-menu-sheet"><span>${labels.report}</span>${reasons.map(reason => `<button type="button" data-action="report" data-reason="${reason}">${labels[reason]}</button>`).join('')}
    ${note.canDelete ? `<button type="button" data-action="delete">${labels.remove}</button>` : ''}</div></details>` : '';
   const active = openComposer?.id === note.id ? openComposer.mode : '';
   return `<article class="notes-card${isThread ? ' notes-root' : ''}" data-note="${note.id}">
    ${note.bumped && !embedded && !isThread && !thread && !story && !view ? `<p class="notes-reposted"><span aria-hidden="true">⇄</span> ${labels.boosted}</p>` : ''}
    <div class="notes-card-grid"><div class="notes-avatar" aria-hidden="true">${esc(initials)}</div><div class="notes-card-content">
      <header class="notes-byline"><strong>${esc(note.author)}</strong><a href="${url}" aria-label="${labels.follow}"><time datetime="${date.toISOString()}">${localDate.format(date)}</time></a>${reportMenu}</header>
      ${details ? `<p class="notes-place">${esc(details)}</p>` : ''}<p class="notes-body" dir="auto">${esc(note.body)}</p>
      ${!story && note.story ? storyLink(note.story) : ''}
      ${note.quote ? `<a class="notes-quote" href="${noteUrl(note.quote.id)}"><strong>${esc(note.quote.author)}</strong><span dir="auto">${esc(note.quote.body)}</span></a>` : ''}
      ${isThread && note.parent ? `<a class="notes-parent" href="${noteUrl(note.parent)}">${labels.parent}</a>` : ''}
      ${view === 'reports' ? `<div class="notes-report-controls"><p>${noteReports.map(report => `${labels[report.reason]} · ${report.count}`).join(' / ')}</p>
        <button type="button" data-action="dismiss">${labels.dismiss}</button><button type="button" data-action="delete">${labels.remove}</button></div>` :
        `<div class="notes-actions">${action('reply','reply','reply',note.replies)}${action('repost','repost',note.reposted ? 'undo' : 'repost',note.reposts,note.reposted)}
         ${action('quote','quote','quote')}${action('like',note.liked ? 'unlike' : 'like',note.liked ? 'unlike' : 'like',note.likes,note.liked)}
         ${action('share','share','share')}</div>`}
      ${active ? composer(active + ':' + note.id, active, note.id) : ''}
    </div></div></article>`;
  }

  function paint(message = '') {
   if (!data) {
    board.innerHTML = `<p class="notes-status" role="status">${esc(message || labels.busy)}</p>${message ? `<button class="notes-secondary" type="button" data-action="retry">${labels.retry}</button>` : ''}`;
    return;
   }
   const filters = !embedded && !story && !thread && !view
    ? `<div class="notes-filters" role="group" aria-label="${labels.selected}">${['', ...scopes].map(key => `<button type="button" data-action="filter" data-scope="${key}" aria-pressed="${key === scope}">${labels[key || 'all']}</button>`).join('')}</div>` : '';
   const showBack = !embedded && (story || thread || view);
   const head = !embedded ? `<div class="notes-feed-header">${showBack ? `<a href="${noteUrl()}">${labels.back}</a>` : `<h2>${labels.newest}</h2>`}
    ${data.viewer.moderator && !view ? `<button class="notes-secondary" type="button" data-action="moderate">${labels.reports}</button>` : ''}</div>` : '';
   const topComposer = !view && !data.thread ? composer('top','post','') : '';
   const conversation = data.thread
    ? `${card(data.thread,true)}${data.thread.deleted ? '' : composer('thread','reply',data.thread.id)}` : '';
   const blank = view ? labels.noReports : thread ? labels.noReplies : labels.empty;
   board.innerHTML = `${head}${!embedded && story ? storyLink(data.story) : ''}${filters}${view ? `<h2 class="notes-reports-heading">${labels.reviewing}</h2>` : ''}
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
   if (scope && !view) params.set('scope', scope);
   if (append && data?.next) params.set('offset', data.next);
   try {
    const response = await api('/api/notes?' + params);
    if (version !== sequence || !board.isConnected) return;
    data = response;
    items = append ? [...items, ...response.notes.filter(note => !items.some(item => item.id === note.id))] : response.notes;
    paint(message);
   } catch (error) {
    if (version !== sequence || !board.isConnected) return;
    const message = labels[errors[error.message] ?? 'storage'];
    if (data) status(message);
    else paint(message);
   }
  }

  function saveDraft(form) {
   const area = form.elements.namedItem('area');
   const selectedScope = form.elements.namedItem('scope')?.value;
   if (area) {
    area.disabled = !selectedScope;
    area.required = ['village', 'city', 'state'].includes(selectedScope);
   }
   const fields = new FormData(form);
   const key = form.dataset.compose;
   const draft = drafts.get(key) ?? { id:crypto.randomUUID() };
   for (const field of ['name','body','scope','area']) {
    if (fields.has(field)) draft[field] = fields.get(field);
   }
   drafts.set(key, draft);
   const counter = form.querySelector('.notes-counter');
   const length = lengthOf(draft.body ?? '');
   counter.textContent = length + '/280';
   counter.classList.toggle('notes-over-limit', length > 280);
   form.querySelector('[type="submit"]').disabled = length > 280;
   return draft;
  }

  board.addEventListener('input', event => {
   const form = event.target.closest('form[data-compose]');
   if (form) saveDraft(form);
  });
  board.addEventListener('submit', async event => {
   const form = event.target.closest('form[data-compose]');
   if (!form) return;
   event.preventDefault();
   const draft = saveDraft(form);
   if (lengthOf(draft.body ?? '') > 280) return;
   const button = form.querySelector('[type="submit"]');
   button.disabled = true;
   const {mode, target, compose} = form.dataset;
   try {
    await api('/api/notes', { id:draft.id, action:'post', name:draft.name, body:draft.body, story:story || undefined,
     scope:draft.scope || undefined, area:draft.area || undefined,
     ...(mode === 'reply' && {parent:target}), ...(mode === 'quote' && {quote:target}) });
    drafts.delete(compose);
    openComposer = null;
    await refresh(false, labels.posted);
   } catch (error) {
    status(labels[errors[error.message] ?? 'storage']);
    button.disabled = false;
   }
  });

  board.addEventListener('click', async event => {
   const button = event.target.closest('button[data-action]');
   if (!button || !board.contains(button)) return;
   const action = button.dataset.action;
   const id = button.closest('[data-note]')?.dataset.note;
   if (action === 'filter') {
    scope = button.dataset.scope;
    await refresh();
   } else if (action === 'moderate') {
    view = 'reports';
    await refresh();
   } else if (action === 'retry' || action === 'load') {
    button.disabled = true;
    await refresh(action === 'load');
    button.disabled = false;
   } else if (action === 'cancel') {
    openComposer = null;
    paint();
   } else if (id && action === 'reply' && data.thread?.id === id) {
    (board.querySelector('[data-compose="thread"] textarea') ?? board.querySelector('.notes-mount > .notes-signin a'))?.focus();
   } else if (id && (action === 'reply' || action === 'quote')) {
    openComposer = {id, mode:action};
    paint();
    (board.querySelector(`[data-compose="${action}:${id}"] textarea`) ?? board.querySelector(`[data-note="${id}"] .notes-signin a`))?.focus();
   } else if (id && action === 'share') {
    const url = new URL(noteUrl(id), location.origin).href;
    try {
     if (navigator.share) {
      await navigator.share({title:'The Desi Edition · Notes',url});
      status(labels.shared);
     } else {
      await navigator.clipboard.writeText(url);
      status(labels.copied);
     }
    } catch (error) {
     if (error.name !== 'AbortError') window.prompt(labels.shareTitle, url);
    }
   } else if (id && ['like','repost','report','delete','dismiss'].includes(action)) {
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
