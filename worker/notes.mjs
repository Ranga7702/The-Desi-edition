const noteIdPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const noteStoryPattern = /^[a-z0-9-]{1,90}$/;
const noteScopes = ['village', 'city', 'state', 'national', 'international'];
const noteReasons = ['spam', 'harassment', 'private-info', 'other'];
const notesPageSize = 20;
const notePhotoLimit = 280 * 1024;
const noteDocumentLimit = 2 * 1024 * 1024;
const noteDocumentTypes = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};
const noteDocumentExtension = name => name.match(/\.(pdf|docx?)$/i)?.[1].toLowerCase();
const noteReplyPolicies = ['everyone', 'author'];

const seedNoteStories = new Map([...sampleStories, ...editionStories, ...xHighlights].map(story => [story.id, story]));

async function notesStoryContexts(env, ids) {
  const unique = [...new Set(ids.filter(Boolean))];
  const lookup = new Map(unique.filter(id => seedNoteStories.has(id)).map(id => [id, seedNoteStories.get(id)]));
  const pending = unique.filter(id => !lookup.has(id));
  const indexed = await findIndexedStories(env.DB, pending);
  for (const [id, story] of indexed) lookup.set(id, story);
  if (env.BUCKET && pending.some(id => !indexed.has(id))) {
    const legacy = await readObject(env.BUCKET, AUTOMATION_ARTICLES) ?? [];
    for (const story of legacy) {
      if (story.status === 'published' && pending.includes(story.id) && !lookup.has(story.id)) lookup.set(story.id, story);
    }
  }
  return Object.fromEntries([...lookup].map(([id, story]) => {
    const regional = !seedNoteStories.has(id) && isRegional(story) && validStoryBody(story.body);
    return [id, {
      id, title: story.title, category: story.cat,
      href: regional ? '/ap-ts/' + id : '/#' + id, regional,
    }];
  }));
}

function notesSelect(user) {
  return {
    sql: `SELECT n.id, n.author_id, n.body, n.parent_id, n.story_id, n.scope, n.area, n.created_at, n.deleted_at, n.reply_policy, n.photo_key, n.photo_alt,
       n.document_key, n.document_name,
       p.display_name,
       q.id AS quoted_id, q.body AS quoted_body, qp.display_name AS quoted_name,
       (SELECT count(*) FROM notes r WHERE r.parent_id = n.id AND r.deleted_at IS NULL) AS replies,
       (SELECT count(*) FROM note_reactions r WHERE r.note_id = n.id AND r.kind = 'like') AS likes,
       (SELECT count(*) FROM note_reactions r WHERE r.note_id = n.id AND r.kind = 'repost') AS reposts,
       EXISTS(SELECT 1 FROM note_reactions r WHERE r.note_id = n.id AND r.user_id = ? AND r.kind = 'like') AS liked,
       EXISTS(SELECT 1 FROM note_reactions r WHERE r.note_id = n.id AND r.user_id = ? AND r.kind = 'repost') AS reposted,
       (SELECT count(*) FROM note_bookmarks b WHERE b.note_id = n.id) AS bookmarks,
       EXISTS(SELECT 1 FROM note_bookmarks b WHERE b.note_id = n.id AND b.user_id = ?) AS bookmarked,
       (SELECT MAX(r.created_at) FROM note_reactions r WHERE r.note_id = n.id AND r.kind = 'repost') AS bumped_at
       FROM notes n
       JOIN note_profiles p ON p.user_id = n.author_id
       LEFT JOIN notes q ON q.id = n.quoted_id AND q.deleted_at IS NULL
       LEFT JOIN note_profiles qp ON qp.user_id = q.author_id`,
    bind: [user ?? '', user ?? '', user ?? ''],
  };
}

function publicNote(row, viewer, stories) {
  return {
    id: row.id, story: stories[row.story_id] ?? null, parent: row.parent_id, createdAt: row.created_at,
    deleted: row.deleted_at != null,
    ...(row.deleted_at == null && {
      author: row.display_name, body: row.body, scope: row.scope, area: row.area,
      quote: row.quoted_id ? { id: row.quoted_id, author: row.quoted_name, body: row.quoted_body } : null,
      replies: row.replies, likes: row.likes, reposts: row.reposts,
      liked: Boolean(row.liked), reposted: Boolean(row.reposted),
      bookmarked: Boolean(row.bookmarked), bookmarks: row.bookmarks,
      replyPolicy: row.reply_policy,
      canReply: row.reply_policy === 'everyone' || viewer.user === row.author_id,
      photo: row.photo_key ? { url:'/note-photo/' + row.id, alt:row.photo_alt } : null,
      document: row.document_key ? { url:'/note-document/' + row.id, name:row.document_name } : null,
      bumped: row.bumped_at > row.created_at,
      canDelete: Boolean(viewer.moderator || viewer.user === row.author_id),
    }),
  };
}

async function readNotes(url, env, viewer) {
  const story = url.searchParams.get('story');
  const thread = url.searchParams.get('thread');
  const scope = url.searchParams.get('scope');
  const placeParam = url.searchParams.get('place');
  const place = cleanNoteText(placeParam, 60);
  const mode = url.searchParams.get('view');
  const moderation = mode === 'reports';
  const saved = mode === 'saved';
  const offset = Number(url.searchParams.get('offset') ?? '0');
  if ((story !== null && !noteStoryPattern.test(story)) || (thread !== null && !noteIdPattern.test(thread))
    || (scope !== null && !noteScopes.includes(scope)) || (placeParam !== null && !place)
    || !Number.isSafeInteger(offset) || offset < 0 || offset > 2000
    || Number(Boolean(story)) + Number(Boolean(thread)) + Number(Boolean(mode)) > 1 || (mode && !moderation && !saved)) {
    return json({ error: 'invalid' }, 400);
  }
  if (saved && !viewer.user) return json({ error: 'signin' }, 401);
  if (moderation && !viewer.moderator) return json({ error: 'forbidden' }, 403);

  const select = notesSelect(viewer.user);
  let where = 'n.deleted_at IS NULL';
  const values = [...select.bind];
  let sort = 'n.created_at DESC, n.id DESC';
  if (story) {
    where += ' AND n.story_id = ? AND n.parent_id IS NULL';
    values.push(story);
  } else if (thread) {
    where += ' AND n.parent_id = ?';
    values.push(thread);
    sort = 'n.created_at ASC, n.id ASC';
  } else if (moderation) {
    where += ' AND EXISTS(SELECT 1 FROM note_reports v WHERE v.note_id = n.id AND v.reviewed_at IS NULL)';
  } else if (saved) {
    where += ' AND EXISTS(SELECT 1 FROM note_bookmarks b WHERE b.note_id = n.id AND b.user_id = ?)';
    sort = '(SELECT b.created_at FROM note_bookmarks b WHERE b.note_id = n.id AND b.user_id = ?) DESC, n.id DESC';
    values.push(viewer.user, viewer.user);
  } else {
    where += " AND (n.parent_id IS NULL OR EXISTS(SELECT 1 FROM note_reactions v WHERE v.note_id = n.id AND v.kind = 'repost'))";
    if (scope) {
      where += ' AND n.scope = ?';
      values.push(scope);
    }
    if (place) {
      where += " AND instr(',' || replace(lower(n.area), ', ', ',') || ',', ',' || replace(lower(?), ', ', ',') || ',') > 0";
      values.push(place);
    }
    sort = 'MAX(n.created_at, COALESCE(bumped_at, 0)) DESC, n.id DESC';
  }

  const db = env.DB;
  if (!db) {
    if (thread) return json({ error: 'missing' }, 404);
    const stories = await notesStoryContexts(env, [story]);
    if (story && !Object.hasOwn(stories, story)) return json({ error: 'missing' }, 404);
    return json({
      viewer: { signedIn: Boolean(viewer.user), name: null, moderator: viewer.moderator, draftKey: null },
      story: story ? stories[story] : null,
      thread: null,
      notes: [],
      reports: {},
      next: null,
    });
  }
  const [feed, root, profile] = await Promise.all([
    db.prepare(`${select.sql} WHERE ${where} ORDER BY ${sort} LIMIT ? OFFSET ?`)
      .bind(...values, notesPageSize + 1, offset).all(),
    thread ? db.prepare(`${select.sql} WHERE n.id = ?`).bind(...select.bind, thread).first() : null,
    viewer.user ? db.prepare('SELECT display_name FROM note_profiles WHERE user_id = ?').bind(viewer.user).first() : null,
  ]);
  if (thread && !root) return json({ error: 'missing' }, 404);
  const rows = feed.results.slice(0, notesPageSize);
  const stories = await notesStoryContexts(env, [story, root?.story_id, ...rows.map(row => row.story_id)]);
  if (story && !Object.hasOwn(stories, story)) return json({ error: 'missing' }, 404);
  const reports = {};
  if (moderation && rows.length) {
    const marks = rows.map(() => '?').join(', ');
    const pending = await db.prepare(`SELECT note_id, reason, count(*) AS total FROM note_reports
       WHERE reviewed_at IS NULL AND note_id IN (${marks}) GROUP BY note_id, reason`)
      .bind(...rows.map(row => row.id)).all();
    for (const report of pending.results) {
      (reports[report.note_id] ??= []).push({ reason: report.reason, count: report.total });
    }
  }
  const draftKey = viewer.user ? await crypto.subtle.digest('SHA-256', new TextEncoder().encode('notes:' + viewer.user)) : null;
  return json({
    viewer: { signedIn: Boolean(viewer.user), name: profile?.display_name ?? null, moderator: viewer.moderator,
      draftKey: draftKey ? Array.from(new Uint8Array(draftKey).subarray(0, 12), byte => byte.toString(16).padStart(2, '0')).join('') : null },
    story: story ? stories[story] : root ? stories[root.story_id] ?? null : null,
    thread: root ? publicNote(root, viewer, stories) : null,
    notes: rows.map(row => publicNote(row, viewer, stories)), reports,
    next: feed.results.length > notesPageSize && offset < 2000 ? offset + notesPageSize : null,
  });
}

function cleanNoteText(value, length, multiline = false) {
  if (typeof value !== 'string') return null;
  const clean = value.normalize('NFC').replace(/\r\n?/g, '\n').trim();
  const controls = multiline ? /[\u0000-\u0009\u000B-\u001F\u007F]/ : /[\u0000-\u001F\u007F]/;
  return clean && [...clean].length <= length && !controls.test(clean) ? clean : null;
}

function isWordZip(bytes) {
  const zip = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (zip.byteLength < 22 || zip.getUint32(0, true) !== 0x04034b50) return false;
  // Read the ZIP directory without extracting any uploaded content.
  let end = zip.byteLength - 22;
  const earliest = Math.max(0, end - 65535);
  for (; end >= earliest; end--) {
    if (zip.getUint32(end, true) === 0x06054b50 && end + 22 + zip.getUint16(end + 20, true) === zip.byteLength) break;
  }
  if (end < earliest) return false;
  let offset = zip.getUint32(end + 16, true);
  if (offset + zip.getUint32(end + 12, true) !== end) return false;
  const decoder = new TextDecoder();
  let types = false;
  let document = false;
  const entries = zip.getUint16(end + 10, true);
  for (let index = 0; index < entries && offset + 46 <= end; index++) {
    if (zip.getUint32(offset, true) !== 0x02014b50) return false;
    const nameSize = zip.getUint16(offset + 28, true);
    const nameStart = offset + 46;
    offset = nameStart + nameSize + zip.getUint16(offset + 30, true) + zip.getUint16(offset + 32, true);
    if (offset > end) return false;
    if (nameSize === 19 || nameSize === 17) {
      const name = decoder.decode(bytes.subarray(nameStart, nameStart + nameSize));
      types ||= name === '[Content_Types].xml';
      document ||= name === 'word/document.xml';
    }
    if (types && document) return true;
  }
  return false;
}

function readNoteDocument(input) {
  const name = cleanNoteText(input.name, 160);
  if (!name || /[\\/\p{Cs}\u202A-\u202E\u2066-\u2069]/u.test(name)) return null;
  const extension = noteDocumentExtension(name);
  if (!extension || typeof input.base64 !== 'string' || input.base64.length > Math.ceil(noteDocumentLimit / 3) * 4) return null;
  let binary;
  try { binary = atob(input.base64); }
  catch { return null; }
  if (binary.length > noteDocumentLimit) return null;
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
  const valid = extension === 'pdf' ? binary.startsWith('%PDF-')
    : extension === 'doc' ? binary.startsWith('\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1')
    : isWordZip(bytes);
  return valid ? { name, extension, bytes } : null;
}

async function createNote(env, user, data) {
  const { id } = data;
  if (![id, data.parent, data.quote, data.story, data.scope].every(value =>
    value == null || (typeof value === 'string' && value.length > 0))) return json({ error: 'invalid' }, 400);
  const body = cleanNoteText(data.body, 280, true);
  const replyPolicy = data.replyPolicy ?? 'everyone';
  const photo = data.photo ?? null;
  const hasDocument = data.document != null;
  const parent = data.parent ?? null;
  const quote = data.quote ?? null;
  let story = data.story ?? null;
  let scope = data.scope ?? null;
  let area = data.area ? cleanNoteText(data.area, 60) : null;
  if (!noteIdPattern.test(id) || (data.body !== undefined && typeof data.body !== 'string')
    || (!body && ((!photo && !hasDocument) || data.body?.trim())) || !noteReplyPolicies.includes(replyPolicy)
    || (parent && !noteIdPattern.test(parent)) || (quote && !noteIdPattern.test(quote))
    || (parent && quote) || (story && !noteStoryPattern.test(story)) || (scope && !noteScopes.includes(scope))
    || (data.area && !area)) return json({ error: 'invalid' }, 400);

  const db = env.DB;
  const [existing, profile, target] = await Promise.all([
    db.prepare('SELECT author_id FROM notes WHERE id = ?').bind(id).first(),
    db.prepare('SELECT display_name FROM note_profiles WHERE user_id = ?').bind(user).first(),
    parent || quote ? db.prepare('SELECT id, author_id, reply_policy, story_id, scope, area FROM notes WHERE id = ? AND deleted_at IS NULL')
      .bind(parent || quote).first() : null,
  ]);
  if (existing) return existing.author_id === user ? json({ id }) : json({ error: 'invalid' }, 409);
  if ((parent || quote) && !target) return json({ error: 'missing' }, 404);
  if (parent) {
    if (target.reply_policy === 'author' && target.author_id !== user) return json({ error: 'replyPolicy' }, 403);
    story = target.story_id;
    scope = target.scope;
    area = target.area;
  } else {
    story ??= target?.story_id ?? null;
    if (data.area !== '') {
      scope ??= target?.scope ?? null;
      if (!area && target && scope === target.scope) area = target.area;
    }
    if (['village', 'city', 'state'].includes(scope) && !area) return json({ error: 'place' }, 400);
    if (!scope) area = null;
  }
  if (story && !Object.hasOwn(await notesStoryContexts(env, [story]), story)) return json({ error: 'missing' }, 404);
  const name = profile?.display_name ?? cleanNoteText(data.name, 40);
  if (!name || (!profile && /@/.test(name) && /\.[a-z]{2,}$/i.test(name))) return json({ error: 'name' }, 400);
  const now = Date.now();
  const operations = [];
  if (!profile) operations.push(db.prepare('INSERT OR IGNORE INTO note_profiles (user_id, display_name) VALUES (?, ?)').bind(user, name));
  const document = hasDocument ? readNoteDocument(data.document) : null;
  if (hasDocument && !document) return json({ error: 'document' }, 400);
  if ((photo || document) && !env.BUCKET) return json({ error: 'storage' }, 503);
  const objects = [];
  let photoKey = null;
  let photoAlt = null;
  if (photo) {
    const maxEncodingLength = Math.ceil(notePhotoLimit / 3) * 4;
    if (typeof photo.jpeg !== 'string' || photo.jpeg.length > maxEncodingLength
      || !/^[A-Za-z0-9+/]+={0,2}$/.test(photo.jpeg)) return json({ error: 'photo' }, 400);
    photoAlt = cleanNoteText(photo.alt, 160);
    if (!photoAlt) return json({ error: 'photoAlt' }, 400);
    let bytes;
    try {
      bytes = Uint8Array.from(atob(photo.jpeg), char => char.charCodeAt(0));
    } catch {
      return json({ error: 'photo' }, 400);
    }
    const dimensions = jpegDimensions(bytes);
    if (bytes.length > notePhotoLimit || !dimensions || !(dimensions.width && dimensions.height)
      || Math.max(dimensions.width, dimensions.height) > 1600) return json({ error: 'photo' }, 400);
    photoKey = 'note-photos/' + id + '/' + crypto.randomUUID() + '.jpg';
    objects.push({ key:photoKey, bytes, type:'image/jpeg' });
  }
  const documentKey = document ? 'note-documents/' + id + '/' + crypto.randomUUID() + '.' + document.extension : null;
  if (document) objects.push({ key:documentKey, bytes:document.bytes, type:noteDocumentTypes[document.extension] });
  operations.push(db.prepare(`INSERT OR IGNORE INTO notes
    (id, author_id, story_id, parent_id, quoted_id, body, scope, area, created_at, reply_policy, photo_key, photo_alt, document_key, document_name)
    SELECT ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    WHERE (SELECT count(*) FROM notes WHERE author_id = ? AND created_at > ?) < 8
      AND (? IS NULL OR EXISTS(SELECT 1 FROM notes WHERE id = ? AND deleted_at IS NULL))
    RETURNING id`).bind(id, user, story, parent, quote, body ?? '', scope, area, now, replyPolicy,
      photoKey, photoAlt, documentKey, document?.name ?? null, user, now - 60000, target?.id ?? null, target?.id ?? null));
  try {
    for (const object of objects) {
      await env.BUCKET.put(object.key, object.bytes, { httpMetadata: { contentType:object.type } });
    }
    const results = await db.batch(operations);
    if (results.at(-1).results.length) return json({ id }, 201);
  } catch (error) {
    if (objects.length) {
      const saved = await db.prepare('SELECT photo_key, document_key FROM notes WHERE id = ?').bind(id).first();
      if (saved && saved.photo_key === photoKey && saved.document_key === documentKey) return json({ id }, 201);
      await Promise.all(objects.map(object => deleteNoteObject(env, object.key)));
    }
    throw error;
  }
  await Promise.all(objects.map(object => deleteNoteObject(env, object.key)));
  const winner = await db.prepare('SELECT author_id FROM notes WHERE id = ?').bind(id).first();
  if (winner) return winner.author_id === user ? json({ id }) : json({ error: 'invalid' }, 409);
  return json({ error: 'later' }, 429);
}

async function updateNote(env, viewer, data) {
  const { id, action, active, reason } = data;
  if (typeof id !== 'string' || !noteIdPattern.test(id)) return json({ error: 'invalid' }, 400);
  const db = env.DB;
  const note = await db.prepare('SELECT author_id, photo_key, document_key FROM notes WHERE id = ? AND deleted_at IS NULL').bind(id).first();
  if (!note) return json({ error: 'missing' }, 404);
  const now = Date.now();
  if (action === 'like' || action === 'repost') {
    if (typeof active !== 'boolean') return json({ error: 'invalid' }, 400);
    const statement = active
      ? db.prepare(`INSERT OR IGNORE INTO note_reactions (note_id, user_id, kind, created_at)
          SELECT id, ?, ?, ? FROM notes WHERE id = ? AND deleted_at IS NULL`).bind(viewer.user, action, now, id)
      : db.prepare('DELETE FROM note_reactions WHERE note_id = ? AND user_id = ? AND kind = ?').bind(id, viewer.user, action);
    await statement.run();
  } else if (action === 'bookmark') {
    if (typeof active !== 'boolean') return json({ error: 'invalid' }, 400);
    const statement = active
      ? db.prepare(`INSERT OR IGNORE INTO note_bookmarks (note_id, user_id, created_at)
          SELECT id, ?, ? FROM notes WHERE id = ? AND deleted_at IS NULL`).bind(viewer.user, now, id)
      : db.prepare('DELETE FROM note_bookmarks WHERE note_id = ? AND user_id = ?').bind(id, viewer.user);
    await statement.run();
  } else if (action === 'report' && noteReasons.includes(reason)) {
    await db.prepare('INSERT OR IGNORE INTO note_reports (note_id, user_id, reason, created_at) VALUES (?, ?, ?, ?)')
      .bind(id, viewer.user, reason, now).run();
  } else if (action === 'delete') {
    if (note.author_id !== viewer.user && !viewer.moderator) return json({ error: 'forbidden' }, 403);
    await db.batch([
      db.prepare('UPDATE notes SET deleted_at = ?, body = ? WHERE id = ? AND deleted_at IS NULL').bind(now, '', id),
      db.prepare('UPDATE note_reports SET reviewed_at = ? WHERE note_id = ? AND reviewed_at IS NULL').bind(now, id),
    ]);
    await Promise.all([note.photo_key, note.document_key].filter(Boolean).map(key => deleteNoteObject(env, key)));
  } else if (action === 'dismiss' && viewer.moderator) {
    await db.prepare('UPDATE note_reports SET reviewed_at = ? WHERE note_id = ? AND reviewed_at IS NULL').bind(now, id).run();
  } else {
    return json({ error: 'invalid' }, 400);
  }
  return json({ ok: true });
}

async function notesApi(request, url, env) {
  const session = await resolveAuthSession(request, env);
  const viewer = { user: session.userId, moderator: session.editor };
  try {
    if (request.method === 'GET') return await readNotes(url, env, viewer);
    if (!env.DB) return json({ error: 'storage' }, 503);
    if (request.method !== 'POST') return json({ error: 'method' }, 405);
    if (!viewer.user) return json({ error: 'signin' }, 401);
    const origin = request.headers.get('Origin');
    if (request.headers.get('Sec-Fetch-Site') === 'cross-site' || origin !== url.origin || !isJsonRequest(request)) {
      return json({ error: 'forbidden' }, 403);
    }
    if (session.cookieSession) {
      const csrfHeader = request.headers.get('X-CSRF-Token');
      if (!csrfHeader || !constantTimeEqual(session.csrfToken, csrfHeader)) {
        return json({ error: 'forbidden' }, 403);
      }
    }
    let data;
    try {
      data = await readSmallJson(request, (Math.ceil(notePhotoLimit / 3) + Math.ceil(noteDocumentLimit / 3)) * 4 + 4096);
    } catch {
      return json({ error: 'invalid' }, 400);
    }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return json({ error: 'invalid' }, 400);
    return data.action === 'post' ? await createNote(env, viewer.user, data) : await updateNote(env, viewer, data);
  } catch (error) {
    console.error('Notes request failed', error?.name ?? 'Error');
    return json({ error: 'storage' }, 503);
  }
}

async function deleteNoteObject(env, key) {
  try {
    await env.BUCKET?.delete(key);
  } catch (error) {
    console.error('Bird attachment cleanup failed', error?.name ?? 'Error');
  }
}

async function serveNotePhoto(env, id, head) {
  if (!env.DB || !env.BUCKET || !noteIdPattern.test(id)) return new Response(null, {status:404});
  const key = await env.DB.prepare('SELECT photo_key FROM notes WHERE id = ? AND deleted_at IS NULL')
    .bind(id).first('photo_key');
  if (!key) return new Response(null, {status:404});
  const photo = await (head ? env.BUCKET.head(key) : env.BUCKET.get(key));
  if (!photo) return new Response(null, {status:404});
  return new Response(head ? null : photo.body, {headers:{
    'Content-Type':'image/jpeg', 'Content-Length':String(photo.size),
    'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff',
  }});
}

async function serveNoteDocument(env, id, head) {
  if (!env.DB || !env.BUCKET || !noteIdPattern.test(id)) return new Response(null, { status:404 });
  const note = await env.DB.prepare('SELECT document_key, document_name FROM notes WHERE id = ? AND deleted_at IS NULL')
    .bind(id).first();
  if (!note?.document_key || !note.document_name) return new Response(null, { status:404 });
  const extension = noteDocumentExtension(note.document_name);
  if (!extension) return new Response(null, { status:404 });
  const file = await (head ? env.BUCKET.head(note.document_key) : env.BUCKET.get(note.document_key));
  if (!file) return new Response(null, { status:404 });
  const filename = encodeURIComponent(note.document_name)
    .replace(/['()*]/g, char => '%' + char.charCodeAt(0).toString(16).toUpperCase());
  return new Response(head ? null : file.body, { headers:{
    'Content-Type':noteDocumentTypes[extension], 'Content-Length':String(file.size),
    'Content-Disposition':`attachment; filename="bird-document.${extension}"; filename*=UTF-8''${filename}`,
    'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff',
    'Content-Security-Policy':"sandbox; default-src 'none'",
  } });
}

function notesWidget(story, lang) {
  return `<section class="notes-widget notes-embedded" data-notes data-story="${escapeHtml(story)}">
    <div class="notes-widget-heading"><h2>${lang === 'te' ? 'బర్డ్‌లో ఈ కథనంపై చర్చ' : 'Discuss on Bird'}</h2>
    <a href="/bird?story=${escapeHtml(story)}${lang === 'te' ? '&amp;lang=te' : ''}">${lang === 'te' ? 'చర్చ తెరవండి' : 'Open discussion'}</a></div>
    <div class="notes-mount"></div></section>`;
}

function renderNotesPage(url, head) {
  const lang = url.searchParams.get('lang') === 'te' ? 'te' : 'en';
  const telugu = lang === 'te';
  const alternate = new URLSearchParams(url.search);
  if (telugu) alternate.delete('lang');
  else alternate.set('lang', 'te');
  const toggle = url.pathname + (alternate.size ? '?' + alternate : '');
  const id = url.pathname.split('/')[2] ?? '';
  if (id && !noteIdPattern.test(id)) return new Response(head ? null : 'Page not found', { status: 404 });
  const title = telugu ? 'బర్డ్' : 'Bird';
  const body = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
    <meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | ${telugu ? 'ది దేశీ ఎడిషన్' : 'The Desi Edition'}</title>
    <link rel="stylesheet" href="/style.css?v=briefing-1"><link rel="stylesheet" href="/notes.css?v=dev-release-1"><link rel="stylesheet" href="/auth.css?v=dev-release-1">
    <script defer src="/analytics.js?v=filtered-visits"></script><script defer src="/auth.js?v=dev-release-1"></script><script defer src="/notes.js?v=dev-release-1"></script><script defer src="/briefing.js?v=1"></script></head>
    <body class="notes-page"><header class="notes-mast wrap">
      <a class="brand brand-footer" href="/" aria-label="The Desi Edition home"><img src="/logo.svg" width="38" height="34" alt=""><span class="brand-copy"><span class="brand-name">The Desi</span><span class="brand-edition">Edition</span></span></a>
      <div class="notes-mast-actions">
        <a class="notes-language" href="${escapeHtml(toggle)}" lang="${telugu ? 'en' : 'te'}">${telugu ? 'English' : 'తెలుగు'}</a>
        <span class="auth-slot" data-auth-slot></span>
      </div>
    </header>
    <main class="wrap notes-main" data-analytics-page="/bird">
      ${renderBriefing(lang)}
      <section class="notes-widget notes-desk" data-notes data-thread="${id}">
        <header class="notes-page-title"><h1>${title}</h1><div class="notes-page-tools"></div></header>
        <div class="notes-mount"></div>
      </section>
    </main>
    </body></html>`;
  return new Response(head ? null : body, {headers: {
    'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff',
  }});
}
