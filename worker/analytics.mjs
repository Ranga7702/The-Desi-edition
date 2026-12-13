const analyticsUuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const analyticsPublicPath = /^(?:\/(?:#(?:[a-z0-9-]{1,100})|\?section=(?:us-immigration|indians-in-america))?|\/demo-edition(?:#[a-z0-9-]{1,100})?|\/ap-ts(?:\/x-[a-f0-9]{32}|\?state=(?:ap|ts))?)$/;
const analyticsPrivateHeaders = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'X-Robots-Tag': 'noindex',
};

function analyticsLocation(cf) {
  const country = cf?.country;
  if (typeof country !== 'string' || !/^[A-Z]{2}$/.test(country) || country === 'XX' || country === 'ZZ') {
    return [null, null, null];
  }
  const region = typeof cf.regionCode === 'string' && /^[A-Z0-9-]{1,8}$/.test(cf.regionCode) ? cf.regionCode : null;
  const city = typeof cf.city === 'string' ? cf.city.trim().normalize('NFC') : '';
  return [country, region, city && city.length <= 100 ? city : null];
}

async function recordAnalyticsView(request, url, env) {
  if (request.method !== 'POST') return new Response(null, {status:405, headers:{Allow:'POST'}});
  if (request.headers.get('Origin') !== url.origin || !isJsonRequest(request)) return new Response(null, {status:403});
  if (isEditor(request, env) || request.headers.get('Sec-GPC') === '1' || request.headers.get('DNT') === '1') {
    return new Response(null, {status:204, headers:{'Cache-Control':'no-store'}});
  }
  let entry;
  try {
    entry = await readSmallJson(request, 1024);
  } catch {
    return new Response(null, {status:400});
  }
  if (typeof entry?.path !== 'string' || !analyticsPublicPath.test(entry.path)
      || typeof entry.eventId !== 'string' || !analyticsUuid.test(entry.eventId)
      || (entry.visitorId != null && (typeof entry.visitorId !== 'string' || !analyticsUuid.test(entry.visitorId)))) {
    return new Response(null, {status:400});
  }
  if (!env.DB) return new Response(null, {status:503});
  await env.DB.prepare(`INSERT OR IGNORE INTO analytics_views
    (event_id, day, path, visitor_id, country_code, region_code, city) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .bind(entry.eventId, editionDay(), entry.path, entry.visitorId ?? null, ...analyticsLocation(request.cf)).run();
  return new Response(null, {status:204, headers:{'Cache-Control':'no-store'}});
}

function analyticsDays(today, length) {
  const end = Date.parse(today);
  return Array.from({length}, (_, i) => new Date(end - (length - i - 1) * 86400000).toISOString().slice(0,10));
}

function analyticsPageName(path, titles) {
  const labels = {'/':'Homepage', '/?section=us-immigration':'U.S. Immigration', '/?section=indians-in-america':'Indians in America',
    '/ap-ts':'Andhra Pradesh and Telangana', '/ap-ts?state=ap':'Andhra Pradesh', '/ap-ts?state=ts':'Telangana', '/demo-edition':'Demo Edition'};
  const id = path.includes('#') ? path.split('#')[1] : path.split('/').at(-1);
  return labels[path] ?? titles.get(id) ?? (id.startsWith('x-') ? 'Article' : id.replaceAll('-', ' '));
}

async function analyticsReport(env, days) {
  const start = days[0];
  const end = days.at(-1);
  const [totals, timeline, top] = await env.DB.batch([
    env.DB.prepare('SELECT count(*) AS views, count(DISTINCT visitor_id) AS visitors FROM analytics_views WHERE day BETWEEN ? AND ?').bind(start,end),
    env.DB.prepare('SELECT day, count(*) AS views FROM analytics_views WHERE day BETWEEN ? AND ? GROUP BY day').bind(start,end),
    env.DB.prepare('SELECT path, count(*) AS views FROM analytics_views WHERE day BETWEEN ? AND ? GROUP BY path ORDER BY views DESC, path LIMIT 10').bind(start,end),
  ]);
  const byDay = new Map(timeline.results.map(row => [row.day,row.views]));
  const ids = [...new Set(top.results.map(row => row.path.match(/x-[a-f0-9]{32}$/)?.[0]).filter(Boolean))];
  const indexed = await findIndexedStories(env.DB, ids);
  const rows = env.BUCKET && ids.some(id => !indexed.has(id)) ? await readObject(env.BUCKET, AUTOMATION_ARTICLES) : [];
  const titles = new Map([...(rows ?? []).filter(row=>row.status==='published'), ...indexed.values()].map(row=>[row.id,row.title[0]]));
  return {
    ...totals.results[0],
    timeline: days.map(day=>({day,views:byDay.get(day)??0})),
    pages: top.results.filter(row=>analyticsPublicPath.test(row.path)).map(row=>({...row,label:analyticsPageName(row.path,titles)})),
  };
}

async function analyticsGeography(db, start, end) {
  const measures = 'count(*) AS views, count(DISTINCT visitor_id) AS browsers';
  const period = 'day BETWEEN ? AND ?';
  const [coverage, countries, regions, cities] = await db.batch([
    db.prepare(`SELECT count(*) AS views FROM analytics_views WHERE ${period} AND country_code IS NOT NULL`).bind(start, end),
    db.prepare(`SELECT country_code, ${measures} FROM analytics_views WHERE ${period} AND country_code IS NOT NULL
      GROUP BY country_code ORDER BY views DESC, country_code LIMIT 10`).bind(start, end),
    db.prepare(`SELECT region_code, ${measures} FROM analytics_views WHERE ${period} AND country_code = 'US' AND region_code IS NOT NULL
      GROUP BY region_code ORDER BY views DESC, region_code LIMIT 10`).bind(start, end),
    db.prepare(`SELECT country_code, region_code, city, ${measures} FROM analytics_views WHERE ${period}
      AND country_code IS NOT NULL AND city IS NOT NULL GROUP BY country_code, region_code, city
      ORDER BY views DESC, country_code, region_code, city LIMIT 10`).bind(start, end),
  ]);
  const formatter = new Intl.DisplayNames('en-US', {type:'region'});
  const countryName = code => formatter.of(code);
  return {
    views: coverage.results[0].views,
    countries: countries.results.map(row => ({...row, label:countryName(row.country_code)})),
    regions: regions.results.map(row => ({...row, label:states[row.region_code] ?? row.region_code})),
    cities: cities.results.map(row => ({...row,
      label:[row.city, row.region_code, countryName(row.country_code)].filter(Boolean).join(', '),
    })),
  };
}

function analyticsGeographyPanel(data, totalViews) {
  const number = value => value.toLocaleString('en-US');
  const coverage = data
    ? `${number(data.views)} of ${number(totalViews)} page views had an approximate location. Older views lack location data.`
    : 'Location reporting is temporarily unavailable.';
  const groups = data?.views
    ? [['Countries', data.countries], ['U.S. states', data.regions], ['Cities', data.cities]].map(([label, rows], index) =>
      `<section class="analytics-market" aria-labelledby="location-group-${index}">
        <h3 id="location-group-${index}">${label}</h3>
        ${rows.length ? `<table aria-labelledby="location-group-${index}"><thead><tr><th scope="col">Location</th>
          <th scope="col">Views</th><th scope="col">Unique browsers</th></tr></thead>
          <tbody>${rows.map(row => `<tr><th scope="row">${escapeHtml(row.label)}</th>
            <td>${number(row.views)}</td><td>${number(row.browsers)}</td></tr>`).join('')}</tbody></table>`
          : '<p class="analytics-empty">No locations recorded in this group.</p>'}
      </section>`).join('')
    : '';
  return `<section class="analytics-panel analytics-geography" aria-labelledby="geography-heading">
    <h2 id="geography-heading">Visitor locations</h2><p class="analytics-note">${coverage}</p>
    ${groups ? `<div class="analytics-geography-grid">${groups}</div>
      <p class="analytics-note">Locations are estimated from the visitor’s connection. A browser can appear in more than one location.</p>`
      : data ? '<p class="analytics-empty">Location data will appear here as new visits are recorded.</p>' : ''}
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
  if (!signedIn(request)) {
    const signIn = new URL('/signin-with-chatgpt',url);
    signIn.searchParams.set('return_to',url.pathname+url.search);
    return new Response(null,{status:302,headers:{...analyticsPrivateHeaders,Location:signIn.href}});
  }
  if (!isEditor(request, env)) return new Response('Admin access is required.',{status:403,headers:analyticsPrivateHeaders});
  if (request.method === 'HEAD') return new Response(null,{headers:analyticsPrivateHeaders});
  const requestedPeriod = Number(url.searchParams.get('days'));
  const period = [1,7,30].includes(requestedPeriod) ? requestedPeriod : 7;
  const today = editionDay();
  const days = analyticsDays(today,period);
  const hourly = hourlyAnalyticsPanel(env.DB).catch(() => '<section class="analytics-panel analytics-hourly"><h2>Hourly news publishing</h2><p>Publishing activity is temporarily unavailable.</p></section>');
  let content;
  let status = 200;
  try {
    const [data, geography] = await Promise.all([
      analyticsReport(env,days),
      analyticsGeography(env.DB,days[0],days.at(-1)).catch(() => null),
    ]);
    const max = Math.max(1,...data.timeline.map(row=>row.views));
    const bars = data.timeline.map(({day,views},i)=>{
      const label = formatAnalyticsDate(day);
      const tick = days.length<=7 || (i%7===0 && i<days.length-4) || i===days.length-1;
      return `<li class="analytics-day" title="${label} · ${views.toLocaleString('en-US')} views"><span class="analytics-bar-wrap"><span class="analytics-bar" style="--height:${100*views/max}%"></span></span><span class="analytics-day-label">${tick?label:''}</span><span class="analytics-sr">${label}, ${views} page views</span></li>`;
    }).join('');
    const metrics = [['Page views',data.views],['Unique browsers',data.visitors],['Views today',data.timeline.at(-1).views]];
    const rows = data.pages.map(({path,views,label})=>`<tr><td><a href="${escapeHtml(path)}">${escapeHtml(label)}</a></td><td>${views.toLocaleString('en-US')}</td></tr>`).join('');
    content = `<dl class="analytics-metrics">${metrics.map(([label,value])=>`<div><dt>${label}</dt><dd>${value.toLocaleString('en-US')}</dd></div>`).join('')}</dl>
      <div class="analytics-panels"><section class="analytics-panel"><h2>Daily page views</h2>
      ${data.views ? `<ol class="analytics-chart" aria-label="Page views by day"${days.length>7?' data-compact':''}>${bars}</ol>` : '<p class="analytics-empty">No visits recorded in this period yet.</p>'}</section>
      <section class="analytics-panel"><h2>Most viewed pages</h2>${rows ? `<table><thead><tr><th scope="col">Page</th><th scope="col">Views</th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="analytics-empty">Pages will appear here after visits are recorded.</p>'}</section></div>
      ${analyticsGeographyPanel(geography, data.views)}`;
  } catch {
    status = 503;
    content = '<p class="analytics-panel" role="status">Analytics is temporarily unavailable.</p>';
  }
  const periods = [[1,'Today'],[7,'Last 7 days'],[30,'Last 30 days']].map(([num,label])=>
    `<a href="/admin/analytics?days=${num}"${period===num?' aria-current="page"':''}>${label}</a>`).join('');
  const range = period===1 ? formatAnalyticsDate(today,'long') : `${formatAnalyticsDate(days[0])} – ${formatAnalyticsDate(today)}`;
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Site Analytics | The Desi Edition</title><link rel="stylesheet" href="/style.css?v=reader-location"><link rel="stylesheet" href="/analytics.css?v=visitor-locations"></head>
    <body class="analytics-admin"><header class="wrap analytics-mast"><a href="/" class="analytics-brand">The Desi Edition<span>.</span></a><a href="/editorial">Editorial Desk</a></header>
    <main class="wrap analytics-main"><header class="analytics-heading"><div><h1>Site Analytics</h1><p>${range} · U.S. Eastern time</p></div><nav aria-label="Date range" class="analytics-period">${periods}</nav></header>
    ${content}<p class="analytics-note">Tracking starts when analytics goes live. Unique browsers are counted using an anonymous browser identifier.</p>${await hourly}</main></body></html>`,
  {status,headers:analyticsPrivateHeaders});
}
