const storyActionLabels = {
 en: {comment:'Comment on Bird', repost:'Repost', like:'Like', save:'Save story', share:'Share'},
 te: {comment:'బర్డ్‌లో వ్యాఖ్యానించండి', repost:'రీపోస్ట్', like:'లైక్', save:'వార్తను సేవ్ చేయండి', share:'షేర్'},
};
const storyHeartPaths = {
 on:'M20.884 13.19c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z',
 off:'M16.697 5.5c-1.222-.06-2.679.51-3.89 2.16l-.805 1.09-.806-1.09C9.984 6.01 8.526 5.44 7.304 5.5c-1.243.07-2.349.78-2.91 1.91-.552 1.12-.633 2.78.479 4.82 1.074 1.97 3.257 4.27 7.129 6.61 3.87-2.34 6.052-4.64 7.126-6.61 1.111-2.04 1.03-3.7.477-4.82-.561-1.13-1.666-1.84-2.908-1.91zm4.187 7.69c-1.351 2.48-4.001 5.12-8.379 7.67l-.503.3-.504-.3c-4.379-2.55-7.029-5.19-8.382-7.67-1.36-2.5-1.41-4.86-.514-6.67.887-1.79 2.647-2.91 4.601-3.01 1.651-.09 3.368.56 4.798 2.01 1.429-1.45 3.146-2.1 4.796-2.01 1.954.1 3.714 1.22 4.601 3.01.896 1.81.846 4.17-.514 6.67z',
};
const storyBookmarkPaths = {
 on:'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5z',
 off:'M4 4.5C4 3.12 5.119 2 6.5 2h11C18.881 2 20 3.12 20 4.5v18.44l-8-5.71-8 5.71V4.5zM6.5 4c-.276 0-.5.22-.5.5v14.56l6-4.29 6 4.29V4.5c0-.28-.224-.5-.5-.5h-11z',
};
const storyCommentPath = 'M1.751 10c0-4.42 3.584-8 8.005-8h4.366c4.49 0 8.129 3.64 8.129 8.13 0 2.96-1.607 5.68-4.196 7.11l-8.054 4.46v-3.69h-.067c-4.49.1-8.183-3.51-8.183-8.01zm8.005-6c-3.317 0-6.005 2.69-6.005 6 0 3.37 2.77 6.08 6.138 6.01l.351-.01h1.761v2.3l5.087-2.81c1.951-1.08 3.163-3.13 3.163-5.36 0-3.39-2.744-6.13-6.129-6.13H9.756z';
const storyRepostPath = 'M4.5 3.88l4.432 4.14-1.364 1.46L5.5 7.55V16c0 1.1.896 2 2 2H13v2H7.5c-2.209 0-4-1.79-4-4V7.55L1.432 9.48.068 8.02 4.5 3.88zM16.5 6H11V4h5.5c2.209 0 4 1.79 4 4v8.45l2.068-1.93 1.364 1.46-4.432 4.14-4.432-4.14 1.364-1.46 2.068 1.93V8c0-1.1-.896-2-2-2z';
const storySharePath = 'M12 2.59l5.7 5.7-1.41 1.42L13 6.41V16h-2V6.41l-3.3 3.3-1.41-1.42L12 2.59zM21 15l-.02 3.51c0 1.38-1.12 2.49-2.5 2.49H5.5C4.11 21 3 19.88 3 18.5V15h2v3.5c0 .28.22.5.5.5h12.98c.28 0 .5-.22.5-.5L19 15h2z';

function storyActionIcon(path) {
 return `<svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${path}"/></svg>`;
}

function renderStoryActions({id, title, href, lang, commentHref = href, compose = false, state = {}}) {
 const text = storyActionLabels[lang] ?? storyActionLabels.en;
 const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;',
 })[char]);
 const halo = path => `<span class="x-feed-halo">${storyActionIcon(path)}</span>`;
 return `<div class="x-feed-actions">
  <a class="x-feed-action x-feed-reply" href="${escape(commentHref)}"${compose ? ' data-focus-bird' : ''} aria-label="${text.comment}">${halo(storyCommentPath)}</a>
  <button type="button" class="x-feed-action x-feed-repost" data-repost="${escape(id)}" aria-label="${text.repost}" aria-pressed="${Boolean(state.repost)}">${halo(storyRepostPath)}</button>
  <button type="button" class="x-feed-action x-feed-like" data-like="${escape(id)}" aria-label="${text.like}" aria-pressed="${Boolean(state.like)}">${halo(state.like ? storyHeartPaths.on : storyHeartPaths.off)}</button>
  <button type="button" class="bookmark x-feed-action x-feed-bookmark" data-save="${escape(id)}" aria-label="${text.save}" aria-pressed="${Boolean(state.save)}">${halo(state.save ? storyBookmarkPaths.on : storyBookmarkPaths.off)}</button>
  <button type="button" class="x-feed-action x-feed-share" data-share="${escape(id)}" data-share-title="${escape(title)}" data-share-url="${escape(href)}" aria-label="${text.share}">${halo(storySharePath)}</button>
 </div>`;
}

if (typeof document !== 'undefined') {
 (() => {
  const keys = { save:'edition-saved', repost:'edition-reposted', like:'edition-liked' };
  const paths = { save:storyBookmarkPaths, like:storyHeartPaths };
  function read(action) {
   try {
    const value = JSON.parse(localStorage.getItem(keys[action]));
    return Array.isArray(value) ? value : [];
   } catch { return []; }
  }
  const selections = Object.fromEntries(Object.keys(keys).map(action => [action, read(action)]));

  function syncButton(button, action) {
   const active = selections[action].includes(button.dataset[action]);
   button.setAttribute('aria-pressed', String(active));
   if (button.classList.contains('x-archive-save')) {
    button.textContent = active ? '♥' : '♡';
   } else if (paths[action]) {
    button.querySelector('path')?.setAttribute('d', active ? paths[action].on : paths[action].off);
   }
  }

  function syncPage(action) {
   document.querySelectorAll(`button[data-${action}]`).forEach(button => syncButton(button, action));
  }

  function pop(button) {
   button.classList.remove('is-pop');
   button.offsetWidth;
   button.classList.add('is-pop');
  }

  function notify(action) {
   if (action === 'save') document.dispatchEvent(new Event('desi-saved-stories-change'));
  }

  function refresh() {
   for (const action of Object.keys(keys)) syncPage(action);
  }

  window.desiStoryActions = {
   render: options => renderStoryActions({
    ...options,
    state: Object.fromEntries(Object.keys(keys).map(action => [action, selections[action].includes(options.id)])),
   }),
   saved: () => selections.save,
  };
  refresh();

  function reloadSelections(key) {
   for (const action of Object.keys(keys)) {
    if (key !== keys[action] && key !== null) continue;
    selections[action] = read(action);
    syncPage(action);
    notify(action);
   }
  }
  window.addEventListener('storage', event => reloadSelections(event.key));
  window.addEventListener('pageshow', event => {
   if (event.persisted) reloadSelections(null);
  });

  document.addEventListener('click', event => {
   if (event.defaultPrevented) return;
   const comment = event.target.closest('a[data-focus-bird]');
   if (comment && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    const launch = document.querySelector('#story-discussion .notes-composer-launch');
    if (launch) {
     event.preventDefault();
     launch.click();
    }
    return;
   }
   const button = event.target.closest('button[data-save],button[data-repost],button[data-like],button[data-share]');
   if (!button) return;
   pop(button);
   if (button.dataset.share) {
    const url = new URL(button.dataset.shareUrl, location.href).href;
    if (navigator.share) navigator.share({title:button.dataset.shareTitle, url}).catch(() => {});
    else navigator.clipboard?.writeText(url).then(() => {
     button.classList.add('is-copied');
     setTimeout(() => button.classList.remove('is-copied'), 1200);
    }).catch(() => {});
    return;
   }
   const action = Object.keys(keys).find(key => button.dataset[key]);
   if (!action) return;
   const id = button.dataset[action];
   const selected = selections[action];
   selections[action] = selected.includes(id) ? selected.filter(item => item !== id) : [...selected, id];
   try { localStorage.setItem(keys[action], JSON.stringify(selections[action])); } catch { /* This page still works. */ }
   syncPage(action);
   notify(action);
  });
 })();
}
