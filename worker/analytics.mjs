const analyticsUuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const analyticsPublicPath = /^(?:\/(?:#(?:[a-z0-9-]{1,100})|\?section=(?:us-immigration|indians-in-america))?|\/demo-edition(?:#[a-z0-9-]{1,100})?|\/ap-ts(?:\/x-[a-f0-9]{32}|\?state=(?:ap|ts))?|\/article\/[a-z0-9-]{1,100}|\/bird)$/;
const analyticsVisitGap = 30 * 60 * 1000;
const analyticsAutomatedAgent = /\b(?:[a-z0-9_-]*(?:bot|crawler|spider)|headlesschrome|lighthouse|google-inspectiontool|feedfetcher-google|facebookexternalhit|curl|wget|python-requests|python-urllib|go-http-client)\b/i;
const analyticsAutomationSigner = /^"?(?:https:\/\/chatgpt\.com\/?|https:\/\/web-bot-auth\.cloudflare-browser-rendering-[\w-]+\.workers\.dev\/?)"?$/i;
const analyticsPrivateHeaders = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
};

function analyticsCountry(country) {
  return typeof country === 'string' && /^[A-Z]{2}$/.test(country) && country !== 'XX' && country !== 'ZZ'
    ? country : null;
}

function automatedAnalyticsRequest(request) {
  const agent = request.headers.get('User-Agent')?.trim();
  const purpose = request.headers.get('Sec-Purpose') ?? request.headers.get('Purpose') ?? '';
  const signer = request.headers.get('Signature-Agent')?.trim() ?? '';
  return !agent || analyticsAutomatedAgent.test(agent) || /\b(?:prefetch|prerender)\b/i.test(purpose)
    || request.cf?.botManagement?.verifiedBot === true || request.headers.has('CF-Brapi-Devtools')
    || analyticsAutomationSigner.test(signer);
}

async function recordAnalyticsView(request, url, env) {
  if (request.method !== 'POST') return new Response(null, {status:405, headers:{Allow:'POST'}});
  if (request.headers.get('Origin') !== url.origin || !isJsonRequest(request)) return new Response(null, {status:403});
  if (await isEditorRequest(request, env) || request.headers.get('Sec-GPC') === '1' || request.headers.get('DNT') === '1'
      || automatedAnalyticsRequest(request)) {
    return new Response(null, {status:204, headers:{'Cache-Control':'no-store'}});
  }
  let entry;
  try {
    entry = await readSmallJson(request, 1024);
  } catch {
    return new Response(null, {status:400});
  }
  const path = entry?.path === '/notes' ? '/bird' : entry?.path;
  if (typeof path !== 'string' || !analyticsPublicPath.test(path)
      || typeof entry.eventId !== 'string' || !analyticsUuid.test(entry.eventId)
      || (entry.visitorId != null && (typeof entry.visitorId !== 'string' || !analyticsUuid.test(entry.visitorId)))) {
    return new Response(null, {status:400});
  }
  if (!env.DB) return new Response(null, {status:503});
  const now = new Date();
  const country = analyticsCountry(request.cf?.country) ?? analyticsCountry(request.headers.get('CF-IPCountry'));
  await env.DB.prepare(`INSERT OR IGNORE INTO analytics_views
    (event_id, day, path, visitor_id, country_code, recorded_at) VALUES (?, ?, ?, ?, ?, ?)`)
    .bind(entry.eventId, editionDay(now), path, entry.visitorId ?? null, country, now.getTime()).run();
  return new Response(null, {status:204, headers:{'Cache-Control':'no-store'}});
}

function analyticsDays(today, length) {
  const end = Date.parse(today);
  return Array.from({length}, (_, i) => new Date(end - (length - i - 1) * 86400000).toISOString().slice(0,10));
}

function analyticsPageName(path, titles) {
  const labels = {'/':'Homepage', '/?section=us-immigration':'U.S. Immigration', '/?section=indians-in-america':'Indians in America',
    '/ap-ts':'Andhra Pradesh and Telangana', '/ap-ts?state=ap':'Andhra Pradesh', '/ap-ts?state=ts':'Telangana', '/demo-edition':'Demo Edition',
    '/bird':'Bird'};
  const id = path.includes('#') ? path.split('#')[1] : path.split('/').at(-1);
  return labels[path] ?? titles.get(id) ?? (id.startsWith('x-') ? 'Article' : id.replaceAll('-', ' '));
}

async function analyticsReport(env, days) {
  const start = days[0];
  const end = days.at(-1);
  const previousDay = analyticsDays(start, 2)[0];
  const totalsQuery = 'SELECT count(*) AS views FROM analytics_views WHERE day BETWEEN ? AND ?';
  const [totals, timeline, top, historical, visits] = await env.DB.batch([
    env.DB.prepare(totalsQuery + ' AND recorded_at IS NOT NULL').bind(start,end),
    env.DB.prepare('SELECT day, count(*) AS views FROM analytics_views WHERE day BETWEEN ? AND ? AND recorded_at IS NOT NULL GROUP BY day').bind(start,end),
    env.DB.prepare('SELECT path, count(*) AS views FROM analytics_views WHERE day BETWEEN ? AND ? AND recorded_at IS NOT NULL GROUP BY path ORDER BY views DESC, path LIMIT 10').bind(start,end),
    env.DB.prepare(totalsQuery + ' AND recorded_at IS NULL').bind(start,end),
    env.DB.prepare(`WITH activity AS (
      SELECT day, country_code, recorded_at,
        lag(recorded_at) OVER (PARTITION BY visitor_id ORDER BY recorded_at, event_id) AS previous_view
      FROM analytics_views
      WHERE day BETWEEN ? AND ? AND recorded_at IS NOT NULL AND visitor_id IS NOT NULL
    )
    SELECT day, country_code, count(*) AS visits FROM activity
    WHERE day >= ? AND (previous_view IS NULL OR recorded_at - previous_view >= ?)
    GROUP BY day, country_code`).bind(previousDay, end, start, analyticsVisitGap),
  ]);
  const byDay = new Map(timeline.results.map(row => [row.day,row.views]));
  const ids = [...new Set(top.results.map(row => row.path.match(/x-[a-f0-9]{32}$/)?.[0]).filter(Boolean))];
  const indexed = await findIndexedStories(env.DB, ids);
  const rows = env.BUCKET && ids.some(id => !indexed.has(id)) ? await readObject(env.BUCKET, AUTOMATION_ARTICLES) : [];
  const titles = new Map([...(rows ?? []).filter(row=>row.status==='published'), ...indexed.values()].map(row=>[row.id,row.title[0]]));
  return {
    ...totals.results[0],
    historical: historical.results[0],
    visits: visits.results,
    timeline: days.map(day=>({day,views:byDay.get(day)??0})),
    pages: top.results.filter(row=>analyticsPublicPath.test(row.path)).map(row=>({...row,label:analyticsPageName(row.path,titles)})),
  };
}

async function analyticsCountries(db, start, end) {
  const {results} = await db.prepare(`SELECT country_code, count(*) AS views
    FROM analytics_views WHERE day BETWEEN ? AND ? AND recorded_at IS NOT NULL AND country_code IS NOT NULL
    GROUP BY country_code ORDER BY views DESC, country_code`).bind(start, end).all();
  const formatter = new Intl.DisplayNames('en-US', {type:'region'});
  return results.map(row => ({...row, label:formatter.of(row.country_code)}));
}

function analyticsCountriesPanel(countries, totalViews, visitsByCountry) {
  const number = value => value.toLocaleString('en-US');
  const rows = countries?.map(({country_code, label, views}) => `<tr><th scope="row">${escapeHtml(label)}</th>
    <td>${number(views)}</td><td>${number(visitsByCountry.get(country_code) ?? 0)}</td></tr>`).join('');
  const summary = countries
    ? `${number(countries.reduce((total, row) => total + row.views, 0))} of ${number(totalViews)} page views had a country estimate.`
    : 'Country reporting is temporarily unavailable.';
  return `<section class="analytics-panel analytics-countries" aria-labelledby="countries-heading">
    <h2 id="countries-heading">User visits by country</h2><p class="analytics-note">${summary}</p>
    ${rows ? `<table aria-labelledby="countries-heading"><thead><tr><th scope="col">Country</th>
      <th scope="col">Page views</th><th scope="col">User visits</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="analytics-note">A visit’s country is estimated from the connection used on its first page view.</p>`
      : countries ? '<p class="analytics-empty">Country data will appear here as new visits are recorded.</p>' : ''}
  </section>`;
}

function formatAnalyticsDate(day, month = 'short') {
  return new Intl.DateTimeFormat('en-US', {month, day:'numeric', timeZone:'UTC'}).format(new Date(day));
}

async function hourlyAnalyticsPanel(db) {
  const hour = currentNewsHour();
  const date = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', timeZoneName: 'short',
  });
  const hours = await recentNewsHours(db, hour);
  const rows = hours.map(slot => {
    const label = date.format(slot.hour * 3600000);
    return `<tr><th scope="row">${escapeHtml(label)}</th><td>${slot.primary ?? 'No record'}</td>
      <td>${slot.recovery ?? 'No record'}</td><td>${slot.published} / ${hourlyStoryLimit}${slot.hour === hour ? ' (open)' : ''}</td></tr>`;
  }).join('');
  return `<section class="analytics-panel analytics-hourly" aria-labelledby="hourly-heading"><h2 id="hourly-heading">Hourly news publishing</h2>
    <table aria-label="Publication counts for the last 24 hours"><thead><tr><th scope="col">Edition</th><th scope="col">Main task</th>
    <th scope="col">Recovery</th><th scope="col">Stories live</th></tr></thead><tbody>${rows}</tbody></table>
    <p class="analytics-note">A task is recorded when it reaches the publishing service.</p></section>`;
}

async function serveAnalyticsDashboard(request, url, env) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  const session = await resolveAuthSession(request, env);
  if (!session.signedIn) {
    const signIn = new URL('/login', url);
    signIn.searchParams.set('return_to', url.pathname + url.search);
    return new Response(null, { status: 302, headers: { ...analyticsPrivateHeaders, Location: signIn.href } });
  }
  if (!session.editor) return new Response('Admin access is required.', { status: 403, headers: analyticsPrivateHeaders });
  if (request.method === 'HEAD') return new Response(null,{headers:analyticsPrivateHeaders});
  const requestedPeriod = Number(url.searchParams.get('days'));
  const period = [1,7,30].includes(requestedPeriod) ? requestedPeriod : 7;
  const today = editionDay();
  const days = analyticsDays(today,period);
  const hourly = hourlyAnalyticsPanel(env.DB).catch(() => '<section class="analytics-panel analytics-hourly"><h2>Hourly news publishing</h2><p>Publishing activity is temporarily unavailable.</p></section>');
  let content;
  let status = 200;
  try {
    const [data, countries] = await Promise.all([
      analyticsReport(env,days),
      analyticsCountries(env.DB,days[0],days.at(-1)).catch(() => null),
    ]);
    const chart = data.views ? data.timeline.slice(data.timeline.findIndex(row=>row.views > 0)) : [];
    const max = Math.max(1,...chart.map(row=>row.views));
    const bars = chart.map(({day,views},i)=>{
      const label = formatAnalyticsDate(day);
      const tick = chart.length<=7 || (i%7===0 && i<chart.length-4) || i===chart.length-1;
      return `<li class="analytics-day" title="${label} · ${views.toLocaleString('en-US')} views"><span class="analytics-bar-wrap"><span class="analytics-bar" style="--height:${100*views/max}%"></span></span><span class="analytics-day-label">${tick?label:''}</span><span class="analytics-sr">${label}, ${views} page views</span></li>`;
    }).join('');
    let totalVisits = 0;
    let visitsToday = 0;
    const visitsByCountry = new Map();
    for (const {day, country_code, visits} of data.visits) {
      totalVisits += visits;
      if (day === today) visitsToday += visits;
      visitsByCountry.set(country_code, (visitsByCountry.get(country_code) ?? 0) + visits);
    }
    const metrics = [['User visits today',visitsToday]];
    if (period > 1) metrics.push([`User visits in the last ${period} days`,totalVisits]);
    metrics.push(['Filtered page views',data.views]);
    const historical = data.historical.views
      ? `<p class="analytics-note">Page views before bot filtering · ${data.historical.views.toLocaleString('en-US')}</p>`
      : '';
    const rows = data.pages.map(({path,views,label})=>`<tr><td><a href="${escapeHtml(path)}">${escapeHtml(label)}</a></td><td>${views.toLocaleString('en-US')}</td></tr>`).join('');
    content = `<dl class="analytics-metrics">${metrics.map(([label,value])=>`<div><dt>${label}</dt><dd>${value.toLocaleString('en-US')}</dd></div>`).join('')}</dl>
      <p class="analytics-counting-note">Each session counts as one user visit. A return after 30 minutes of inactivity counts as a new user visit. Filtered totals exclude recognizable bots and automated checks.</p>
      <div class="analytics-panels"><section class="analytics-panel"><h2>Daily filtered page views</h2>
      ${data.views ? `<ol class="analytics-chart" aria-label="Filtered page views by day"${chart.length>7?' data-compact':''}>${bars}</ol>` : '<p class="analytics-empty">No filtered visits recorded in this period yet.</p>'}</section>
      <section class="analytics-panel"><h2>Most viewed pages</h2>${rows ? `<table><thead><tr><th scope="col">Page</th><th scope="col">Views</th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="analytics-empty">Pages will appear here after visits are recorded.</p>'}</section></div>
      ${analyticsCountriesPanel(countries, data.views, visitsByCountry)}${historical}`;
  } catch {
    status = 503;
    content = '<p class="analytics-panel" role="status">Analytics is temporarily unavailable.</p>';
  }
  const periods = [[1,'Today'],[7,'Last 7 days'],[30,'Last 30 days']].map(([num,label])=>
    `<a href="/admin/analytics?days=${num}"${period===num?' aria-current="page"':''}>${label}</a>`).join('');
  const range = period===1 ? formatAnalyticsDate(today,'long') : `${formatAnalyticsDate(days[0])} – ${formatAnalyticsDate(today)}`;
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Site Analytics | The Desi Edition</title><link rel="stylesheet" href="/style.css?v=brand-inline-edition"><link rel="stylesheet" href="/analytics.css?v=user-visits"></head>
    <body class="analytics-admin"><header class="wrap analytics-mast"><a href="/" class="brand analytics-brand" aria-label="The Desi Edition home"><img src="/logo.svg" width="38" height="34" alt=""><span class="brand-copy"><span class="brand-name">The Desi</span><span class="brand-edition">Edition</span></span></a><a href="/editorial">Editorial Desk</a></header>
    <main class="wrap analytics-main"><header class="analytics-heading"><div><h1>Site Analytics</h1><p>${range} · U.S. Eastern time</p></div><nav aria-label="Date range" class="analytics-period">${periods}</nav></header>
    ${content}${await hourly}</main></body></html>`,
  {status,headers:analyticsPrivateHeaders});
}
