(() => {
 const dateOnly = /^\d{4}-\d{2}-\d{2}$/;
 const formats = new Map();
 function formatter(lang, withTime) {
  const key = lang + ':' + withTime;
  if (!formats.has(key)) {
   const options = withTime
    ? {year:'numeric', month:'short', day:'numeric', hour:'numeric', minute:'2-digit', timeZoneName:'short'}
    : {dateStyle:'long', timeZone:'UTC'};
   formats.set(key, new Intl.DateTimeFormat(lang === 'te' ? 'te-IN' : 'en-US', options));
  }
  return formats.get(key);
 }

 function day(stamp) {
  if (!Number.isFinite(stamp)) return '';
  const date = new Date(stamp);
  if (Number.isNaN(date.getTime())) return '';
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const number = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${number}`;
 }

 function label(value, lang) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : formatter(lang, !dateOnly.test(value)).format(date);
 }

 function storyStamp(story) {
  if (day(story.publishedAt)) return new Date(story.publishedAt).toISOString();
  return dateOnly.test(story.publishedOn) ? story.publishedOn : '';
 }

 window.desiReaderTime = {day, label, storyStamp};
 for (const time of document.querySelectorAll('time[data-reader-time]')) {
  const local = label(time.dateTime, document.documentElement.lang);
  if (local) time.textContent = local;
 }
 const today = day(Date.now());
 for (const time of document.querySelectorAll('time[data-reader-today]')) {
  time.dateTime = today;
  time.textContent = label(today, document.documentElement.lang);
 }
})();
