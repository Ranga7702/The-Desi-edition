(() => {
  if (!globalThis.crypto?.randomUUID || navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return;
  const key = 'desiedition-analytics-browser';
  const idFormat = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
  let visitorId = null;
  try {
    const previous = localStorage.getItem(key);
    const id = idFormat.test(previous) ? previous : crypto.randomUUID();
    localStorage.setItem(key, id);
    visitorId = id;
  } catch { /* Page views still work when browser storage is unavailable. */ }

  let lastPage;
  window.desiPageView = path => {
    if (path === lastPage) return;
    lastPage = path;
    fetch('/api/analytics/view', {
      method:'POST', headers:{'Content-Type':'application/json'}, keepalive:true,
      body:JSON.stringify({eventId:crypto.randomUUID(),visitorId,path}),
    }).catch(() => {});
  };
  const page = document.querySelector('[data-analytics-page]')?.dataset.analyticsPage;
  if (page) window.desiPageView(page);
})();
