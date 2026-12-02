const byId = id => document.getElementById(id);
const facts = byId('facts');
const draftForm = byId('draft-form');
const audioForm = byId('audio-form');
const script = byId('script');
let factSequence = 0;
let audioUrl;

function addFact(entry = {}) {
  const id = ++factSequence;
  const row = document.createElement('fieldset');
  row.className = 'fact-row';
  row.innerHTML = `
    <legend>Evidence</legend>
    <label for="source-${id}">Source link</label>
    <input id="source-${id}" name="source" type="url" placeholder="https://" maxlength="2048" required>
    <label for="fact-${id}">Verified fact</label>
    <textarea id="fact-${id}" name="fact" maxlength="600" rows="2" required></textarea>
    <button type="button" class="remove-fact">Remove fact</button>`;
  row.querySelector('.remove-fact').onclick = () => {
    row.remove();
    updateFactControls();
    byId('add-fact').focus();
  };
  row.querySelector('[name=source]').value = entry.source ?? '';
  row.querySelector('[name=fact]').value = entry.fact ?? '';
  facts.append(row);
  updateFactControls();
  return row;
}

function updateFactControls() {
  byId('add-fact').disabled = facts.children.length >= 20 || byId('create-draft').disabled;
  for (const button of facts.querySelectorAll('.remove-fact')) {
    button.disabled = facts.children.length <= 1 || byId('create-draft').disabled;
  }
}

function node(tag, text) {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
}

function renderDraft(draft, evidence, language) {
  const result = byId('draft-result');
  result.lang = language;
  result.replaceChildren(node('p', 'Draft · Needs editorial review'), node('h3', draft.headline));
  for (const sentence of draft.story) {
    const paragraph = node('p', sentence.text);
    for (const id of sentence.source_ids) {
      const link = node('a', '[' + id + ']');
      link.href = evidence[id - 1].source;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', 'Open source ' + id);
      paragraph.append(' ', link);
    }
    result.append(paragraph);
  }
  const label = node('h4', language === 'te' ? 'ఇది ఎందుకు ముఖ్యం' : 'Why it matters');
  result.append(label, node('p', draft.why_it_matters));
  result.hidden = false;
}

function loadEvidence(evidence) {
  if (byId('create-draft').disabled) return;
  const hasEntries = [...facts.querySelectorAll('input, textarea')].some(field => field.value.trim());
  if (hasEntries && !window.confirm('Replace the evidence in the draft form with this story’s sources?')) return;
  facts.replaceChildren();
  for (const entry of evidence) addFact(entry);
  byId('draft-result').hidden = true;
  byId('draft-status').textContent = 'Evidence loaded for this story.';
  byId('language').focus();
}

async function showReviewBatch() {
  const response = await fetch('/api/editorial/review-batch');
  if (!response.ok) return;
  const batch = await response.json();
  if (!batch.stories.length) return;
  const date = byId('review-batch-date');
  date.dateTime = batch.checkedOn;
  date.textContent = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' })
    .format(new Date(batch.checkedOn));
  for (const story of batch.stories) {
    const item = document.createElement('details');
    const summary = document.createElement('summary');
    summary.append(node('span', story.category), node('strong', story.headline));
    const evidence = document.createElement('ul');
    for (const entry of story.evidence) {
      const line = node('li', entry.fact + ' ');
      const link = node('a', entry.label);
      link.href = entry.source;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      line.append(link);
      evidence.append(line);
    }
    const button = node('button', 'Load evidence into draft form');
    button.type = 'button';
    button.className = 'outline';
    button.onclick = () => loadEvidence(story.evidence);
    item.append(summary, node('p', story.summary), node('h3', 'Why it matters'), node('p', story.why),
      node('h3', 'Source evidence'), evidence, button);
    byId('review-batch-stories').append(item);
  }
  byId('review-batch').hidden = false;
}

async function requestModel(path, data) {
  const response = await fetch('/api/editorial/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (response.ok) return response;
  const problem = await response.json().catch(() => ({}));
  throw new Error(problem.error ?? 'The model request failed. Try again.');
}

function clearAudio() {
  byId('script-reviewed').checked = false;
  byId('preview').removeAttribute('src');
  byId('preview').load();
  byId('audio-result').hidden = true;
  byId('audio-status').textContent = '';
  if (audioUrl) URL.revokeObjectURL(audioUrl);
  audioUrl = undefined;
}

const initialLanguage = new URL(location.href).searchParams.get('lang');
if (initialLanguage === 'te') {
  byId('language').value = 'te';
  byId('audio-language').value = 'te';
  script.lang = 'te';
}
addFact();
showReviewBatch().catch(() => {});
byId('add-fact').onclick = () => addFact().querySelector('input').focus();

fetch('/api/editorial/status').then(async response => {
  if (!response.ok) return;
  const { configured } = await response.json();
  byId('model-status').textContent = configured ? '' : 'Model server setup is pending.';
}).catch(() => {});

draftForm.onsubmit = async event => {
  event.preventDefault();
  const control = byId('create-draft');
  const status = byId('draft-status');
  const language = byId('language').value;
  const evidence = [...facts.children].map(row => ({
    source: row.querySelector('[name=source]').value.trim(),
    fact: row.querySelector('[name=fact]').value.trim(),
  }));
  control.disabled = true;
  updateFactControls();
  status.textContent = 'Qwen is drafting from your sources…';
  try {
    const response = await requestModel('draft', { language, evidence });
    const draft = await response.json();
    renderDraft(draft, evidence, language);
    if (byId('create-audio').disabled || (script.value && script.value !== script.dataset.generated)) {
      status.textContent = 'Draft ready for review. Your narration script was kept.';
    } else {
      byId('audio-language').value = language;
      script.lang = language;
      script.value = draft.script;
      script.dataset.generated = script.value;
      clearAudio();
      status.textContent = 'Draft ready for review.';
    }
  } catch (error) {
    status.textContent = error.message;
  } finally {
    control.disabled = false;
    updateFactControls();
  }
};

script.addEventListener('input', clearAudio);
byId('audio-language').onchange = event => {
  script.lang = event.target.value;
  clearAudio();
};
audioForm.onsubmit = async event => {
  event.preventDefault();
  const control = byId('create-audio');
  const status = byId('audio-status');
  const language = byId('audio-language').value;
  const text = script.value.trim();
  control.disabled = true;
  script.readOnly = true;
  byId('audio-language').disabled = true;
  status.textContent = 'Indic Parler-TTS is rendering your script…';
  try {
    const response = await requestModel('audio', { language, text });
    const nextAudio = URL.createObjectURL(await response.blob());
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    audioUrl = nextAudio;
    byId('preview').src = audioUrl;
    byId('download-audio').href = audioUrl;
    byId('download-audio').download = 'desi-edition-' + language + '.wav';
    byId('audio-result').hidden = false;
    status.textContent = 'Narration is ready to play.';
  } catch (error) {
    status.textContent = error.message;
  } finally {
    control.disabled = false;
    script.readOnly = false;
    byId('audio-language').disabled = false;
  }
};

const automationForm = byId('automation-form');
const automationStatus = byId('automation-status');
const automationToken = byId('x-token');

function automationSourceLink(text, href) {
  const link = node('a', text);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function renderAutomationDraft(draft) {
  const card = document.createElement('details');
  const headline = node('summary', draft.title[0]);
  card.append(headline);
  for (const [index, language] of ['en', 'te'].entries()) {
    const copy = document.createElement('div');
    copy.lang = language;
    copy.append(node('h3', draft.title[index]), node('p', draft.summary[index]), node('p', draft.why[index]));
    card.append(copy);
  }
  const sources = document.createElement('ul');
  for (const [name, href] of draft.sources) {
    const li = document.createElement('li');
    li.append(automationSourceLink(name, href));
    sources.append(li);
  }
  card.append(node('h3', 'Verification sources'), sources);
  if (draft.xPosts.length) {
    const leads = node('p', 'X leads ');
    draft.xPosts.forEach((href, i) => leads.append(automationSourceLink('Post ' + (i + 1), href), ' '));
    card.append(leads);
  }

  const actions = document.createElement('div');
  actions.className = 'editorial-buttons';
  for (const [action, label] of [['publish', 'Approve and publish'], ['dismiss', 'Dismiss draft']]) {
    const button = node('button', label);
    button.type = 'button';
    button.className = action === 'publish' ? 'primary' : 'outline';
    button.onclick = async () => {
      const controls = [...actions.querySelectorAll('button')];
      controls.forEach(control => { control.disabled = true; });
      try {
        await automationRequest({ action, id: draft.id });
        automationStatus.textContent = action === 'publish' ? 'Story published to the homepage.' : 'Draft dismissed.';
        await loadAutomation(false);
      } catch (error) {
        automationStatus.textContent = error.message;
      } finally {
        controls.forEach(control => { control.disabled = false; });
      }
    };
    actions.append(button);
  }
  card.append(actions);
  return card;
}

async function automationRequest(payload) {
  const response = await fetch('/api/editorial/automation', payload ? {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  } : {});
  const body = await response.json();
  if (!response.ok) throw new Error(body.error ?? 'Automation request failed.');
  return body;
}

async function loadAutomation(showSettings = true) {
  const { configured, accounts, pending, run } = await automationRequest();
  if (showSettings && configured) byId('x-accounts').value = accounts.map(handle => '@' + handle).join(', ');
  automationToken.required = !configured;
  if (configured) automationToken.placeholder = 'Enter a token to replace the saved one';
  const runText = run?.status === 'failed' ? run.error
    : run?.status === 'imported' ? `Today's search found ${run.count} X posts.`
      : run?.status === 'running' ? 'Today’s import is running.'
        : configured ? 'Waiting for the first scheduled X import.' : 'Official sources and reporting are included in each run. Connect X to add X leads.';
  byId('automation-run').textContent = runText;
  const list = byId('automation-drafts');
  list.replaceChildren(...(pending.length ? pending.map(renderAutomationDraft) : [node('p', 'No drafts waiting for review.')]));
}

automationForm.onsubmit = async event => {
  event.preventDefault();
  const button = byId('automation-save');
  const payload = { action: 'save-settings', accounts: byId('x-accounts').value, token: automationToken.value.trim() };
  automationToken.value = '';
  button.disabled = true;
  automationStatus.textContent = 'Saving the X connection…';
  try {
    await automationRequest(payload);
    automationStatus.textContent = 'X connection saved for future runs.';
    await loadAutomation();
  } catch (error) {
    automationStatus.textContent = error.message;
  } finally {
    payload.token = '';
    button.disabled = false;
  }
};

loadAutomation().catch(error => { automationStatus.textContent = error.message; });
