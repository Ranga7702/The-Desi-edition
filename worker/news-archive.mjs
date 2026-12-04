const articleId = /^x-[a-f0-9]{32}$/;
const usNewsPageSize = 70;
const currentNewsHour = () => Math.floor(Date.now() / 3600000);
const hourlyStoryLimit = 30;

const archiveSort = (a, b) => b.publishedOn.localeCompare(a.publishedOn)
  || (b.publishedAt ?? 0) - (a.publishedAt ?? 0)
  || (a.publishedAt && b.publishedAt ? b.id.localeCompare(a.id) : 0);

const indexedOrder = 'ORDER BY edition_day DESC, published_at DESC, id DESC';
const categoryFilter = categories => ` AND category IN (${categories.map(() => '?').join(', ')})`;
const unpackIndexed = row => ({ ...JSON.parse(row.article), publishedAt: row.published_at });

async function indexedStories(db, categories, limit, offset = 0, visible = true) {
  if (!db) return [];
  const { results } = await db.prepare(`SELECT article, published_at FROM scheduled_news
    WHERE visible = ? AND dismissed = 0 ${categoryFilter(categories)} ${indexedOrder} LIMIT ? OFFSET ?`)
    .bind(Number(visible), ...categories, limit, offset).all();
  return results.map(unpackIndexed);
}

async function findIndexedStories(db, ids) {
  if (!db || !ids.length) return new Map();
  const { results } = await db.prepare(`SELECT id, article, published_at FROM scheduled_news
    WHERE visible = 1 AND id IN (${ids.map(() => '?').join(', ')})`).bind(...ids).all();
  return new Map(results.map(row => [row.id, unpackIndexed(row)]));
}

async function archivedNewsPage(db, categories, older, pageSize, requestedPage) {
  const indexedCount = db ? await db.prepare(`SELECT count(*) AS total FROM scheduled_news
    WHERE visible = 1 ${categoryFilter(categories)}`).bind(...categories).first('total') : 0;
  const lastPage = Math.max(1, Math.ceil((indexedCount + older.length) / pageSize));
  const page = Number.isSafeInteger(requestedPage) ? Math.min(lastPage, Math.max(1, requestedPage)) : 1;
  const offset = (page - 1) * pageSize;
  // Keep enough indexed rows to merge a page even when legacy stories fall in the same date range.
  const indexedOffset = Math.min(Math.max(0, indexedCount - 1), Math.max(0, offset - older.length));
  const indexed = indexedCount ? await indexedStories(db, categories, older.length + pageSize, indexedOffset) : [];
  const legacy = indexedOffset && indexed.length ? older.filter(story => archiveSort(story, indexed[0]) >= 0) : older;
  const mergedOffset = offset - indexedOffset - (older.length - legacy.length);
  return {
    page, lastPage,
    stories: [...indexed, ...legacy].sort(archiveSort).slice(mergedOffset, mergedOffset + pageSize),
  };
}

async function hourlyPublicationStatus(env) {
  const hour = currentNewsHour();
  const day = editionDay();
  const [count, indexedToday, legacy] = await Promise.all([
    env.DB.prepare('SELECT count(*) AS total FROM scheduled_news WHERE run_hour = ?').bind(hour).first('total'),
    env.DB.prepare('SELECT count(*) AS total FROM scheduled_news WHERE edition_day = ? AND visible = 1').bind(day).first('total'),
    readObject(env.BUCKET, AUTOMATION_ARTICLES),
  ]);
  const legacyToday = (legacy ?? []).filter(story => story.status === 'published' && story.scheduledEdition === day).length;
  return { day, hour, limit: hourlyStoryLimit, remaining: hourlyStoryLimit - count, publishedToday: legacyToday + indexedToday };
}

async function recordPublicationAttempt(request, env) {
  if (request.method !== 'POST') return automationError('Use POST to record a publication attempt.', 405);
  if (request.headers.get('Origin') || !isJsonRequest(request)) return automationError('Use the scheduled editorial service.', 403);
  if (!env.DB) return automationError('Publication storage is unavailable.', 503);
  let entry;
  try {
    entry = await readSmallJson(request, 512);
  } catch {
    return automationError('Send a valid publication attempt.', 400);
  }
  const now = currentNewsHour();
  if (!entry || !['primary', 'recovery'].includes(entry.task) || !['started', 'finished'].includes(entry.event)
    || !Number.isSafeInteger(entry.hour) || entry.hour > now || entry.hour < now - Number(entry.event === 'finished')) {
    return automationError('Use the correct hour and task for this publication attempt.', 400);
  }
  const time = Date.now();
  if (entry.event === 'started') {
    await env.DB.prepare('INSERT OR IGNORE INTO news_publication_attempts (run_hour, task, started_at) VALUES (?, ?, ?)')
      .bind(entry.hour, entry.task, time).run();
  } else {
    const result = await env.DB.prepare(`UPDATE news_publication_attempts SET finished_at = COALESCE(finished_at, ?)
      WHERE run_hour = ? AND task = ?`).bind(time, entry.hour, entry.task).run();
    if (!result.meta.changes) return automationError('Record the start of the publication attempt first.', 409);
  }
  return json({ hour: entry.hour, task: entry.task, event: entry.event });
}

async function recentNewsHours(db, hour) {
  const firstHour = Math.floor(Date.parse('2026-12-03T16:00:00Z') / 3600000);
  const start = Math.max(firstHour, hour - 23);
  const [counts, attempts] = await db.batch([
    db.prepare(`SELECT run_hour, count(*) AS published FROM scheduled_news
      WHERE run_hour BETWEEN ? AND ? AND visible = 1 AND dismissed = 0 GROUP BY run_hour`).bind(start, hour),
    db.prepare(`SELECT run_hour, task, finished_at FROM news_publication_attempts
      WHERE run_hour BETWEEN ? AND ?`).bind(start, hour),
  ]);
  const hours = new Map();
  for (let slot = hour; slot >= start; slot--) hours.set(slot, { hour: slot, published: 0, primary: null, recovery: null });
  for (const row of counts.results) hours.get(row.run_hour).published = row.published;
  for (const row of attempts.results) hours.get(row.run_hour)[row.task] = row.finished_at === null ? 'Started' : 'Finished';
  return [...hours.values()];
}

async function indexedStoryAction(db, id, action) {
  if (!db) return null;
  const prior = await db.prepare('SELECT visible, dismissed FROM scheduled_news WHERE id = ?').bind(id).first();
  if (!prior) return null;
  const status = prior.visible && action === 'unpublish' ? 'approved'
    : !prior.visible && !prior.dismissed && action === 'publish' ? 'published'
    : !prior.visible && !prior.dismissed && action === 'dismiss' ? 'dismissed' : null;
  if (!status) return automationError('This action is unavailable for the current draft status.', 409);
  const changed = await db.prepare('UPDATE scheduled_news SET visible = ?, dismissed = ? WHERE id = ? AND visible = ? AND dismissed = ?')
    .bind(Number(status === 'published'), Number(status === 'dismissed'), id, prior.visible, prior.dismissed).run();
  return changed.meta.changes ? json({ id, status }) : automationError('This story changed. Try again.', 409);
}
