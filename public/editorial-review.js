const queueElement = document.getElementById('review-queue');
const statusElement = document.getElementById('review-status');

const groups = [
  ['approved', 'Ready to publish'],
  ['needs-review', 'Needs an editor'],
  ['review', 'Waiting for verification'],
  ['published', 'Recently published'],
];
const categories = ['US Immigration', 'Indians in America', 'Andhra Pradesh', 'Telangana'];
const actions = {
  review: [['approve', 'Approve after review'], ['dismiss', 'Dismiss draft']],
  'needs-review': [['approve', 'Approve after review'], ['dismiss', 'Dismiss draft']],
  approved: [['publish', 'Publish'], ['dismiss', 'Dismiss draft']],
  published: [['unpublish', 'Unpublish']],
};

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function links(heading, entries) {
  const list = element('ul');
  for (const [label, href] of entries) {
    const item = element('li');
    const link = element('a', label);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    item.append(link);
    list.append(item);
  }
  const group = element('section');
  group.append(element('h3', heading), list);
  return group;
}

function showDraft(draft) {
  const row = element('details');
  const summary = element('summary');
  summary.append(element('span', categories[draft.cat]), element('strong', draft.title[0]));
  row.append(summary);
  if (draft.verification) {
    const check = element('aside');
    check.className = 'verification-note';
    const who = draft.verification.by === 'agent' ? 'Verification agent' : 'Editor';
    const at = new Intl.DateTimeFormat('en-US', {
      dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/New_York',
    }).format(new Date(draft.verification.checkedAt));
    check.append(element('h3', who), element('p', draft.verification.note), element('p', at + ' ET'));
    if (draft.verification.sources?.length) {
      check.append(links('Sources checked', draft.verification.sources.map((url, i) => ['Source ' + (i + 1), url])));
    }
    row.append(check);
  }
  for (const [i, language] of ['en', 'te'].entries()) {
    const version = element('section');
    version.lang = language;
    version.append(element('h3', draft.title[i]), element('p', draft.summary[i]), element('p', draft.why[i]));
    if (draft.body?.[i]?.length) {
      const full = element('details');
      full.append(element('summary', language === 'te' ? 'పూర్తి కథనం' : 'Full story'));
      for (const paragraph of draft.body[i]) full.append(element('p', paragraph));
      version.append(full);
    }
    row.append(version);
  }
  row.append(links('Draft sources', draft.sources));
  if (draft.xPosts?.length) row.append(links('X leads', draft.xPosts.map((href, index) => ['Post ' + (index + 1), href])));
  if (draft.status === 'published' && draft.body && (draft.cat === 2 || draft.cat === 3)) {
    const published = element('a', 'Open published regional story');
    published.href = '/ap-ts/' + draft.id;
    row.append(published);
  }
  row.append(draftActions(draft));
  return row;
}

function draftActions(draft) {
  const container = element('div');
  const controls = element('div');
  controls.className = 'editorial-buttons';
  const note = element('textarea');
  note.maxLength = 700;
  note.rows = 2;
  note.id = 'review-note-' + draft.id;
  if (actions[draft.status].some(([action]) => action === 'approve')) {
    const label = element('label', 'Approval note');
    label.htmlFor = note.id;
    container.append(label, note);
  }
  for (const [action, title] of actions[draft.status]) {
    const button = element('button', title);
    button.type = 'button';
    button.className = ['approve', 'publish'].includes(action) ? 'primary' : 'outline';
    button.onclick = async () => {
      if (action === 'approve' && !note.value.trim()) {
        statusElement.textContent = 'Add a short note about the sources you checked.';
        note.focus();
        return;
      }
      for (const control of controls.children) control.disabled = true;
      try {
        await updateDraft({ action, id: draft.id, note: note.value.trim() });
        await showQueue();
        statusElement.textContent = {
          approve: 'Draft approved and ready to publish.',
          publish: 'Story published.',
          dismiss: 'Draft dismissed.',
          unpublish: 'Story unpublished.',
        }[action];
      } catch (error) {
        statusElement.textContent = error.message;
      } finally {
        for (const control of controls.children) control.disabled = false;
      }
    };
    controls.append(button);
  }
  container.append(controls);
  return container;
}

async function updateDraft(data) {
  const response = await fetch('/api/editorial/automation', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? 'The draft could not be updated.');
}

async function showQueue() {
  const response = await fetch('/api/editorial/review');
  const result = await response.json();
  if (!response.ok) throw new Error(result.error ?? 'The approval queue could not be loaded.');
  const drafts = [...result.queue, ...result.published];
  const sections = groups.map(([key, title]) => {
    const section = element('section');
    section.className = 'editorial-card review-batch';
    const rows = drafts.filter(draft => draft.status === key);
    section.append(element('h2', title));
    section.append(...(rows.length ? rows.map(showDraft) : [element('p', 'No stories in this queue.')]));
    return section;
  });
  queueElement.replaceChildren(...sections);
}

showQueue().then(() => { statusElement.textContent = ''; }).catch(error => {
  statusElement.textContent = error.message;
});
