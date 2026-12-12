-- The first scheduled run started before 11 a.m. ET and published after it.
UPDATE scheduled_news
SET run_hour = published_at / 3600000
WHERE run_hour = CAST(strftime('%s', '2026-12-03 15:00:00') AS INTEGER) / 3600
  AND published_at / 3600000 = CAST(strftime('%s', '2026-12-03 16:00:00') AS INTEGER) / 3600;

-- Keep the original discovery links internally, outside public story details.
UPDATE scheduled_news
SET article = json_set(
  article,
  '$.discoverySources', json_extract(article, '$.sources'),
  '$.sources', json(CASE id
    WHEN 'x-be359f6138ebcd4d76c367e2749c0e2a' THEN
      '[["The Sheep Site", "https://www.thesheepsite.com/andhra-pradesh-schedules-ninth-foot-and-mouth-vaccination-campaign"]]'
    WHEN 'x-1b1672320ecda349743c402de572b871' THEN
      '[["Deccan Chronicle", "https://www.deccanchronicle.com/amp/southern-states/andhra-pradesh/2391-drug-users-referred-for-counselling-rehabilitation-in-ap-2009847"], ["The Hans India", "https://www.thehansindia.com/andhra-pradesh/op-trishul-aims-for-drug-free-ap-dgp-1147662"]]'
    WHEN 'x-703b05e08fb089aa09c483fa01c70fdb' THEN
      '[["India Meteorological Department winter outlook", "https://mausam.imd.gov.in/Forecast/marquee_data/Press_release_LRF_DJF_2026-27.pdf"], ["Telugu Scope", "https://teluguscope.com/imd-winter-outlook-2026-27-warmer-nights-below-normal-december-rain-coastal-andhra-rayalaseema/"]]'
    ELSE '[]'
  END)
)
WHERE id IN (
  'x-be359f6138ebcd4d76c367e2749c0e2a',
  'x-1b1672320ecda349743c402de572b871',
  'x-703b05e08fb089aa09c483fa01c70fdb',
  'x-26749da985acb34935b05063057b246f'
)
AND json_type(article, '$.discoverySources') IS NULL;
