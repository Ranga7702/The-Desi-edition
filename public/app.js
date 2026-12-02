const $ = id => document.getElementById(id);
const topics = ['US Immigration', 'Indians in America', 'Andhra Pradesh', 'Telangana'];
const te = {'From X':'ఎక్స్‌లో వార్తలు','Original X post':'ఎక్స్‌లో అసలు పోస్ట్','From the archive':'పాత కథనాలు','Demo Edition':'నమూనా సంచిక','Account':'ఖాతా','Saved':'సేవ్ చేసినవి','A daily read for Indians in America':'అమెరికాలోని భారతీయుల కోసం వార్తలు','THE DAILY BRIEFING':'రోజువారీ వార్తలు','The Morning Briefing':'ఉదయ వార్తలు','Hear the stories in this edition in English or Telugu.':'ఈ సంచికలోని వార్తలను ఇంగ్లీష్ లేదా తెలుగులో వినండి.','Play briefing':'వార్తలు వినండి','Personalize':'మీ ఎంపికలు','Top Stories':'ముఖ్య వార్తలు','US Immigration':'అమెరికా ఇమిగ్రేషన్','Indians in America':'అమెరికాలో భారతీయులు','Andhra Pradesh':'ఆంధ్రప్రదేశ్','Telangana':'తెలంగాణ','Editorial desk':'సంపాదక విభాగం','Why it matters':'ఇది ఎందుకు ముఖ్యం','Sources':'మూలాలు','Resized':'పరిమాణం మార్చిన చిత్రం','Save story':'వార్తను సేవ్ చేయండి','Saved stories will appear here.':'సేవ్ చేసిన వార్తలు ఇక్కడ కనిపిస్తాయి.','Choose Northern Virginia to see local coverage.':'స్థానిక వార్తల కోసం ఉత్తర వర్జీనియా ఎంచుకోండి.'};
const sampleStories = [
 {id:'visa-bulletin',cat:0,img:'capitol.jpg',title:['How to read the U.S. Visa Bulletin','అమెరికా వీసా బులెటిన్‌ను ఎలా చదవాలి?'],summary:['Priority dates, filing charts, and where to check which chart applies.','ప్రాధాన్యత తేదీలు, దరఖాస్తు పట్టికలు, వర్తించే పట్టికను ఎక్కడ చూడాలి?'],why:['For families waiting for an employment-based green card, knowing where to look makes it easier to follow changes each month.','ఉద్యోగ ఆధారిత గ్రీన్ కార్డు కోసం వేచి ఉన్న కుటుంబాలు నెలవారీ మార్పులను తెలుసుకోవచ్చు.'],sources:[['U.S. Department of State','https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html'],['USCIS filing charts','https://www.uscis.gov/visabulletininfo']]},
 {id:'community-events',cat:1,metro:'Northern Virginia',img:'community.jpg',title:['Where to find community events in Northern Virginia','ఉత్తర వర్జీనియాలో సామాజిక కార్యక్రమాలు ఎక్కడ చూడాలి?'],summary:['Start with Fairfax County’s public library calendar for local programs and meetups.','స్థానిక కార్యక్రమాల కోసం ఫెయిర్‌ఫ్యాక్స్ కౌంటీ గ్రంథాలయ క్యాలెండర్ చూడండి.'],why:['New arrivals can use public calendars to find gatherings and check registration before heading out.','కొత్తగా వచ్చినవారు స్థానిక కార్యక్రమాలను వెతికి, నమోదు వివరాలను ముందే చూసుకోవచ్చు.'],sources:[['Fairfax County Public Library calendar','https://librarycalendar.fairfaxcounty.gov/']]},
 {id:'state-updates',cat:2,alsoTopic:3,section:['Andhra Pradesh and Telangana','ఆంధ్రప్రదేశ్, తెలంగాణ'],img:'india.jpg',title:['Where to follow updates from Andhra Pradesh and Telangana','ఆంధ్రప్రదేశ్, తెలంగాణ తాజా సమాచారం ఎక్కడ చూడాలి?'],summary:['Two state portals to keep handy for public notices and government updates.','ప్రభుత్వ ప్రకటనల కోసం ఉపయోగపడే రెండు రాష్ట్ర పోర్టళ్లు.'],why:['Readers in the U.S. can check official notices and share the original links with family back home.','అమెరికాలోని పాఠకులు అధికారిక ప్రకటనల లింకులను స్వదేశంలోని కుటుంబ సభ్యులతో పంచుకోవచ్చు.'],sources:[['Andhra Pradesh government','https://www.ap.gov.in/'],['Telangana government','https://www.telangana.gov.in/']]}
];
const editionStories = [
 {
  id:'december-2026-visa-bulletin',cat:0,img:'usa-capitol.jpg',
  title:['December Visa Bulletin lists India’s employment-based cutoff dates','డిసెంబర్ వీసా బులెటిన్‌లో భారత ఉద్యోగ ఆధారిత వీసాల కటాఫ్ తేదీలు'],
  summary:['For India, the State Department lists November 1, 2013, as the EB-2 final action date and January 22, 2014, for EB-3. The December bulletin also includes a separate filing chart.','భారత్‌కు సంబంధించి ఈబీ-2 తుది నిర్ణయ తేదీ నవంబర్ 1, 2013 కాగా, ఈబీ-3 తేదీ జనవరి 22, 2014 అని అమెరికా విదేశాంగ శాఖ తెలిపింది. దరఖాస్తుల కోసం డిసెంబర్ బులెటిన్‌లో ప్రత్యేక పట్టిక కూడా ఉంది.'],
  why:['Families tracking employment-based green cards can compare their priority date with the published cutoff. For adjustment of status in the United States, check USCIS for the filing chart that applies in December.','ఉద్యోగ ఆధారిత గ్రీన్ కార్డు కోసం వేచి ఉన్న కుటుంబాలు తమ ప్రాధాన్య తేదీని బులెటిన్‌లోని కటాఫ్‌తో పోల్చుకోవచ్చు. అమెరికాలోనే స్టేటస్ మార్పు కోసం దరఖాస్తు చేసేవారు డిసెంబర్‌లో ఏ పట్టిక వర్తిస్తుందో యూఎస్‌సీఐఎస్‌లో చూసుకోవాలి.'],
  sources:[['U.S. Department of State’s December Visa Bulletin','https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin/2027/visa-bulletin-for-december-2026.html'],['USCIS filing charts','https://www.uscis.gov/visabulletininfo']],
  photo:[['U.S. Capitol','అమెరికా క్యాపిటల్ భవనం'],'Architect of the Capitol','https://commons.wikimedia.org/wiki/File:United_States_Capitol_-_west_front.jpg','Public domain']
 },
 {
  id:'falls-church-youth-bharatanatyam',cat:1,metro:'Northern Virginia',img:'bharatanatyam.jpg',
  section:['Northern Virginia','ఉత్తర వర్జీనియా'],
  title:['Youth Bharatanatyam festival set for December 12 in Falls Church','డిసెంబర్ 12న ఫాల్స్ చర్చ్‌లో యువ భరతనాట్య ఉత్సవం'],
  summary:['Jackson Middle School will host solo and group performances and a panel on sustaining Indian classical arts in the United States.','జాక్సన్ మిడిల్ స్కూల్‌లో సోలో, బృంద నృత్య ప్రదర్శనలతో పాటు అమెరికాలో భారతీయ శాస్త్రీయ కళల పరిరక్షణపై చర్చ జరగనుంది.'],
  why:['Northern Virginia families can see the schedule and ask the organizer about attending. Performer registration has closed.','ఉత్తర వర్జీనియాలోని కుటుంబాలు కార్యక్రమ వివరాలను చూసి, హాజరు గురించి నిర్వాహకులను అడగవచ్చు. ప్రదర్శకుల నమోదు ముగిసింది.'],
  sources:[['DMV Youth Bharatanatyam Festival organizer','https://dmvyouthfestival.com/']],
  photo:[['Bharatanatyam (illustrative photo)','భరతనాట్యం (ప్రతీకాత్మక చిత్రం)'],'Real96kmaratha','https://commons.wikimedia.org/wiki/File:Bharatnatyam_Indian_Classical_Dance.jpg','CC BY 4.0','https://creativecommons.org/licenses/by/4.0/']
 },
 {
  id:'andhra-pradesh-winter-outlook',cat:2,img:'visakhapatnam.jpg',
  section:['Andhra Pradesh','ఆంధ్రప్రదేశ్'],
  title:['Seasonal forecast points to a mild winter in Andhra Pradesh','ఆంధ్రప్రదేశ్‌లో తక్కువ చలి ఉండొచ్చని శీతాకాల అంచనా'],
  summary:['The India Meteorological Department outlook covers December through February. The Times of India reports that minimum temperatures are expected to be near or above normal across most of the state.','భారత వాతావరణ శాఖ అంచనా డిసెంబర్ నుంచి ఫిబ్రవరి వరకు వర్తిస్తుంది. రాష్ట్రంలోని చాలా ప్రాంతాల్లో కనిష్ఠ ఉష్ణోగ్రతలు సాధారణ స్థాయిలో లేదా అంతకంటే ఎక్కువగా ఉండొచ్చని టైమ్స్ ఆఫ్ ఇండియా తెలిపింది.'],
  why:['For families planning winter visits to Andhra Pradesh, city and district forecasts can help them plan for their travel dates.','శీతాకాలంలో ఆంధ్రప్రదేశ్‌కు వెళ్లే కుటుంబాలు తమ ప్రయాణ తేదీలకు సంబంధించిన నగర, జిల్లా వాతావరణ అంచనాలను చూసుకోవచ్చు.'],
  sources:[['India Meteorological Department seasonal outlook','https://mausam.imd.gov.in/Forecast/marquee_data/Press_release_LRF_DJF_2026-27.pdf'],['The Times of India’s Andhra Pradesh reporting','https://timesofindia.indiatimes.com/city/vijayawada/ap-set-for-mild-winter-no-cold-wave-days-likely/articleshow/136306429.cms']],
  photo:[['RK Beach, Visakhapatnam','ఆర్కే బీచ్, విశాఖపట్నం'],'Ganesh boddu','https://commons.wikimedia.org/wiki/File:RK_Beach_Vizag.jpg','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/']
 },
 {
  id:'telangana-drought-assessment',cat:3,img:'telangana.jpg',
  section:['Telangana','తెలంగాణ'],
  title:['Central team visits Sangareddy as Telangana seeks drought relief','కరువు సాయం కోరిన తెలంగాణ, సంగారెడ్డిలో కేంద్ర బృందం పర్యటన'],
  summary:['A central team assessing drought damage heard from farmers in Sangareddy on December 1. The New Indian Express reported that Telangana has requested about ₹20,046 crore in relief.','కరువు నష్టాన్ని అంచనా వేస్తున్న కేంద్ర బృందం డిసెంబర్ 1న సంగారెడ్డిలో రైతులతో మాట్లాడింది. తెలంగాణ సుమారు 20,046 కోట్ల రూపాయల సాయం కోరిందని న్యూ ఇండియన్ ఎక్స్‌ప్రెస్ తెలిపింది.'],
  why:['For families following crop losses and rural water shortages back home, the team’s assessment is an important step in the relief process. The reported amount is the state’s request.','స్వస్థలాల్లో పంట నష్టం, గ్రామీణ నీటి కొరత పరిస్థితిని గమనిస్తున్న కుటుంబాలకు ఈ బృందం అంచనా కీలకం. పేర్కొన్న మొత్తం రాష్ట్రం కోరిన సాయం.'],
  sources:[['Telangana Today’s reporting from Sangareddy','https://telanganatoday.com/central-team-assesses-drought-hit-crops-in-sangareddy'],['The New Indian Express on the relief request','https://www.newindianexpress.com/states/telangana/2026/Dec/01/telangana-seeks-rs-20046-cr-in-drought-relief-from-centre']],
  photo:[['Fields in Telangana (file photo)','తెలంగాణలో పొలాలు (పాత చిత్రం)'],'Swaroop','https://commons.wikimedia.org/wiki/File:Fields_of_Telangana.jpg','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/']
 }
];
const xHighlights = [
 {
  id:'vizag-google-ai-hardware', cat:2, publishedOn:'2026-12-01',
  title:['Google plans an AI hardware facility and logistics hub in Visakhapatnam','విశాఖపట్నంలో ఏఐ హార్డ్‌వేర్ కేంద్రం, లాజిస్టిక్స్ హబ్‌కు గూగుల్ ప్రణాళిక'],
  summary:['Andhra Pradesh IT minister Nara Lokesh announced plans for an AI hardware integration facility and a logistics hub to support Google’s planned AI infrastructure in Visakhapatnam.','విశాఖపట్నంలో గూగుల్ ఏర్పాటు చేయాలనుకుంటున్న ఏఐ మౌలిక సదుపాయాలకు తోడుగా హార్డ్‌వేర్ అసెంబ్లీ కేంద్రం, లాజిస్టిక్స్ హబ్‌ను ఏర్పాటు చేసే ప్రణాళికలను ఆంధ్రప్రదేశ్ ఐటీ మంత్రి నారా లోకేశ్ వెల్లడించారు.'],
  why:['Readers following investment in Andhra Pradesh can track which facilities Google plans to build locally.','ఆంధ్రప్రదేశ్‌లో పెట్టుబడులను గమనిస్తున్న పాఠకులు గూగుల్ స్థానికంగా ఏ సదుపాయాలను ఏర్పాటు చేయాలనుకుంటుందో తెలుసుకోవచ్చు.'],
  xPost:'https://x.com/naralokesh/status/2127695090281750874',
  sources:[['PTI via ThePrint','https://theprint.in/economy/google-to-set-up-ai-hardware-integration-facility-logistics-hub-in-visakhapatnam/3114399/']]
 },
 {
  id:'pawan-kalyan-tirumala-visit', cat:2, publishedOn:'2026-12-01',
  title:['Andhra Deputy CM Pawan Kalyan visits Tirumala','తిరుమలను సందర్శించిన ఏపీ ఉప ముఖ్యమంత్రి పవన్ కల్యాణ్'],
  summary:['The Andhra Pradesh Deputy Chief Minister’s office shared Pawan Kalyan’s visit to the Tirumala Venkateswara Temple with his son, Akira Nandan.','తన కుమారుడు అకీరా నందన్‌తో కలిసి పవన్ కల్యాణ్ తిరుమల వెంకటేశ్వర స్వామి ఆలయాన్ని సందర్శించిన విషయాన్ని ఆంధ్రప్రదేశ్ ఉప ముఖ్యమంత్రి కార్యాలయం పంచుకుంది.'],
  why:['The visit was part of his Devasenani Deeksha and drew coverage in Andhra Pradesh and Telugu media.','దేవసేనాని దీక్షలో భాగంగా జరిగిన ఈ సందర్శనకు ఆంధ్రప్రదేశ్, తెలుగు మీడియాలో వార్తా ప్రాధాన్యం లభించింది.'],
  xPost:'https://x.com/APDeputyCMO/status/2127630824690663439',
  sources:[['India Today','https://www.indiatoday.in/movies/regional-cinema/story/pawan-kalyan-tirumala-visit-akira-nandan-126-day-devasenani-deeksha-3051066-2026-12-01']]
 },
 {
  id:'telangana-rising-summit-preparations', cat:3, publishedOn:'2026-12-01',
  title:['Telangana prepares for its December 7–9 Global Summit','డిసెంబర్ 7–9 గ్లోబల్ సమ్మిట్‌కు తెలంగాణ ఏర్పాట్లు'],
  summary:['The Siasat Daily reported that officials reviewed preparations at Bharat Future City. The official agenda lists three days of events in Hyderabad.','భారత్ ఫ్యూచర్ సిటీలో ఏర్పాట్లను అధికారులు సమీక్షించినట్లు ది సియాసత్ డైలీ తెలిపింది. హైదరాబాద్‌లో మూడు రోజుల పాటు కార్యక్రమాలు ఉంటాయని అధికారిక షెడ్యూల్ చెబుతోంది.'],
  why:['Readers following Telangana’s investment plans can check the agenda for sessions on business, education, and climate.','తెలంగాణ పెట్టుబడి ప్రణాళికలను గమనిస్తున్న పాఠకులు వ్యాపారం, విద్య, వాతావరణానికి సంబంధించిన చర్చల వివరాలను అధికారిక షెడ్యూల్‌లో చూడవచ్చు.'],
  xPost:'https://x.com/thesiasatdaily/status/2127780415788449945',
  sources:[['Invest Telangana agenda','https://invest.telangana.gov.in/global-summit-2026/agenda/'],['The Siasat Daily','https://www.siasat.com/over-3700-police-personnel-to-secure-telangana-rising-global-summit-3591366/']]
 },
 {
  id:'hyderabad-makkah-masjid-youth-gathering', cat:3, publishedOn:'2026-11-30',
  title:['Youth gather for dawn prayers at Hyderabad’s Makkah Masjid','హైదరాబాద్ మక్కా మసీదులో ఉదయ ప్రార్థనలకు యువత హాజరు'],
  summary:['The Siasat Daily reported that young people attended Fajr prayers at Makkah Masjid on November 30 as part of the Rijal Al-Fajr initiative.','రిజాల్ అల్-ఫజ్ర్ కార్యక్రమంలో భాగంగా నవంబర్ 30న మక్కా మసీదులో ఫజ్ర్ ప్రార్థనలకు యువత హాజరైనట్లు ది సియాసత్ డైలీ తెలిపింది.'],
  why:['It is a local example of how Hyderabad youth are taking part in a community initiative.','హైదరాబాద్ యువత ఒక సామాజిక కార్యక్రమంలో ఎలా పాల్గొంటున్నారో చూపించే స్థానిక ఉదాహరణ ఇది.'],
  xPost:'https://x.com/TheSiasatDaily/status/2127405639173386285',
  sources:[['The Siasat Daily','https://www.siasat.com/from-algeria-to-hyderabad-rijal-al-fajr-movement-inspires-youth-to-pray-fajr-3590436/']]
 },
 {
  id:'indian-founder-us-commute-post', cat:1, publishedOn:'2026-11-30',
  title:['Indian founder’s early U.S. commute photo sparks a work-culture discussion','అమెరికాలో ఉదయం ప్రయాణంపై భారతీయ వ్యాపారవేత్త పోస్ట్‌తో పని సంస్కృతిపై చర్చ'],
  summary:['Entrepreneur Vineeth K shared a photo he said showed heavy U.S. traffic at 6:30 a.m. His post drew responses about how work schedules differ.','ఉదయం 6:30 గంటలకు అమెరికాలో రద్దీని చూపిస్తోందని చెబుతూ వ్యాపారవేత్త వినీత్ కె ఒక ఫొటోను పంచుకున్నారు. పని వేళల్లో తేడాలపై ఆయన పోస్ట్‌కు స్పందనలు వచ్చాయి.'],
  why:['For Indians working across time zones, the post offers one person’s experience of an early commute.','వేర్వేరు సమయ మండలాల్లో పనిచేసే భారతీయులకు, పొద్దున్నే ప్రయాణం గురించి ఒక వ్యక్తి అనుభవాన్ని ఈ పోస్ట్ చూపిస్తుంది.'],
  xPost:'https://x.com/DealsDhamaka/status/2127393813832389120',
  sources:[['India Today','https://www.indiatoday.in/trending-news/story/indian-entrepreneur-post-on-traffic-in-us-at-630-am-highlights-work-culture-gap-3051104-2026-12-01']]
 }
];
const stories = [...xHighlights, ...editionStories, ...sampleStories];
const publishedStories = [];
const defaults = {lang:'en',metro:'Northern Virginia',topics:[0,1,2,3],topicVersion:2};
function restore(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
let prefs=restore('edition-prefs',defaults), saved=restore('edition-saved',[]), drafts=restore('edition-drafts',{});
if (prefs.topicVersion !== 2) {
 prefs = {...prefs, topicVersion:2, topics:prefs.topics.includes(2) ? [...new Set([...prefs.topics, 3])] : prefs.topics};
}
let filter='all', queue=[], chapter=0, speech, speed=1;
const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
const t=label=>prefs.lang==='te' ? te[label]??label : label;
const localized=pair=>pair[prefs.lang==='te'?1:0];
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const isDemoEdition = /^\/demo-edition\/?$/.test(location.pathname);
const matchesMetro = story => !story.metro || prefs.metro === story.metro;
const matchesSection = story => filter === 'all' || story.cat === filter || story.alsoTopic === filter;
const visibleStories = () => [...publishedStories, ...editionStories].filter(matchesMetro);
const storySection = story => story.section ? localized(story.section) : t(topics[story.cat]);
function render(){
 document.documentElement.lang=prefs.lang;
 const editionDate = $('edition-date');
 editionDate.textContent = new Intl.DateTimeFormat(prefs.lang === 'te' ? 'te-IN' : 'en-US', {
  dateStyle:'long', timeZone:'UTC'
 }).format(new Date(editionDate.dateTime));
 $('account').href=prefs.lang==='te'?'/login?lang=te':'/login';
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 $('metro').textContent=prefs.metro;
 $('language').textContent=prefs.lang==='te'?'తెలుగు / English':'English / తెలుగు';
 $('nav').innerHTML=['Top Stories',...topics].map((label,i)=>'<button data-filter="'+(i-1)+'" class="'+((i===0?filter==='all':filter===i-1)?'active':'')+'">'+t(label)+'</button>').join('');
 const editionFeed = isDemoEdition ? editionStories : visibleStories();
 const list = filter === 'saved' ? stories.filter(s => saved.includes(s.id))
  : editionFeed.filter(matchesSection);
 $('feed-title').textContent=filter==='all'?t(isDemoEdition ? 'Demo Edition' : 'Top Stories'):filter==='saved'?t('Saved'):t(topics[filter]);
 $('feed').classList.toggle('single',list.length===1);
 $('feed').classList.toggle('four-stories',list.length===4);
 $('feed').innerHTML = list.map(story => storyCard(story)).join('') ||
  '<p>'+t(filter==='saved'?'Saved stories will appear here.':'Choose Northern Virginia to see local coverage.')+'</p>';

 const highlights = isDemoEdition || filter === 'saved' ? [] : xHighlights.filter(matchesSection);
 $('from-x').hidden = highlights.length === 0;
 $('x-feed').innerHTML = highlights.map(story => storyCard(story, false)).join('');

 const archive = isDemoEdition || filter === 'saved' ? []
  : sampleStories.filter(matchesMetro).filter(matchesSection);
 $('story-archive').hidden = archive.length === 0;
 $('archive-feed').innerHTML = archive.map(story => storyCard(story, false)).join('');
}
function sourceAnchor(label, url) {
 return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
}
function storyCard(story, withPhoto = true) {
 const href = '#' + story.id;
 const title = esc(localized(story.title));
 const photo = withPhoto && story.img
  ? `<a href="${href}" aria-label="${title}"><img src="/${story.img}" alt=""></a>`
  : '';
 const isSaved = saved.includes(story.id);
 const links = story.xPost
  ? `<p class="story-source-links">${sourceAnchor(t('Original X post'), story.xPost)} · ${sourceAnchor(...story.sources[0])}</p>`
  : '';
 return `<article class="story${photo ? '' : ' text-only'}">${photo}<div>
  <p class="eyebrow">${storySection(story)}</p>
  <h3><a href="${href}">${title}</a></h3>
  <p class="summary">${esc(localized(story.summary))}</p>${links}</div>
  <button class="bookmark" data-save="${story.id}" aria-label="${t('Save story')}" aria-pressed="${isSaved}">${isSaved ? '♥' : '♡'}</button></article>`;
}
function open(html){$('panel').innerHTML=html;if(!$('dialog').open)$('dialog').showModal()}
function photoCredit(photo) {
 if (!photo) return '';
 const [description, author, original, license, terms] = photo;
 const licenseLabel = terms ? '<a href="'+esc(terms)+'" target="_blank" rel="noopener">'+esc(license)+'</a>' : esc(license);
 return '<figcaption>'+esc(localized(description))+' · <a href="'+esc(original)+'" target="_blank" rel="noopener">'+esc(author)+'</a> · '+licenseLabel+' · '+t('Resized')+'</figcaption>';
}
function storyRoute(){
 const s=stories.find(item=>'#'+item.id===location.hash);
 if(!s)return;
 const publishedDate = s.publishedOn ? new Intl.DateTimeFormat(prefs.lang === 'te' ? 'te-IN' : 'en-US',
  { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(s.publishedOn)) : '';
 const date = editionStories.includes(s) ? ' · ' + $('edition-date').textContent : publishedDate ? ' · ' + publishedDate : '';
 const switchLabel = prefs.lang === 'te' ? 'English' : 'తెలుగు';
 const photo = s.img ? '<figure class="story-photo"><img src="/'+s.img+'" alt="">'+photoCredit(s.photo)+'</figure>' : '';
 const sources = s.xPost ? [[t('Original X post'), s.xPost], ...s.sources] : s.sources;
 open('<article><div class="article-meta"><p class="eyebrow">'+storySection(s)+date+'</p><button class="outline story-language" data-story-language lang="'+(prefs.lang==='te'?'en':'te')+'">'+switchLabel+'</button></div><h2>'+esc(localized(s.title))+'</h2>'+photo+'<p>'+esc(localized(s.summary))+'</p><h3>'+t('Why it matters')+'</h3><p>'+esc(localized(s.why))+'</p><h3>'+t('Sources')+'</h3><ul>'+sources.map(([label,url])=>'<li>'+sourceAnchor(label,url)+'</li>').join('')+'</ul></article>');
}
function preferences(){
 open('<h2>'+t('Personalize')+'</h2><form id="preferences"><label>Language <select name="lang"><option value="en">English</option><option value="te">తెలుగు</option></select></label><label>US edition <select name="metro"><option>Northern Virginia</option><option>National</option></select></label><fieldset><legend>Topics</legend>'+topics.map((label,i)=>'<label><input type="checkbox" name="topic" value="'+i+'" '+(prefs.topics.includes(i)?'checked':'')+'> '+t(label)+'</label>').join('')+'</fieldset><button class="primary">Save preferences</button></form>');
 const form=$('preferences');form.elements.lang.value=prefs.lang;form.elements.metro.value=prefs.metro;
 form.onsubmit=event=>{event.preventDefault();const data=new FormData(form);const selected=data.getAll('topic').map(Number);if(!selected.length){form.querySelector('fieldset').insertAdjacentHTML('beforeend',form.querySelector('[role=alert]')?'':'<p role="alert">Choose at least one topic.</p>');return}prefs={lang:data.get('lang'),metro:data.get('metro'),topics:selected,topicVersion:2};save('edition-prefs',prefs);resetPlayer();filter='all';render();$('dialog').close()};
}
function resetPlayer(){speech=null;window.speechSynthesis?.cancel();$('player').hidden=true}
function player(){
 queue=visibleStories().filter(s=>prefs.topics.includes(s.cat));
 chapter=0;
 $('player').hidden=false;
 paintPlayer();
 speak();
}
function paintPlayer(){
 $('player').innerHTML=queue.length?'<div role="status">'+esc(localized(queue[chapter].title))+'</div><button data-audio="play">Play chapter</button><button data-audio="pause">Pause / resume</button><button data-audio="next" '+(chapter+1>=queue.length?'disabled':'')+'>Next chapter</button><button data-audio="speed">'+speed+'×</button><details><summary>Transcript</summary><ol>'+queue.map(s=>'<li><a href="#'+s.id+'">'+esc(localized(s.title))+'</a><p>'+esc(localized(s.summary)+' '+localized(s.why))+'</p></li>').join('')+'</ol></details><div id="audio-note" role="status"></div>':'<p>No stories match your selected topics. Update your topics or edition.</p>';
}
function speak(){
 if(!queue.length)return;
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance){$('audio-note').textContent='Speech is unavailable in this browser. Open the transcript to read the briefing.';return}
 const voice=synth.getVoices().find(v=>v.lang.toLowerCase().startsWith(prefs.lang));
 if(prefs.lang==='te'&&!voice){$('audio-note').textContent='A Telugu voice is unavailable on this device. You can still read the Telugu transcript.';return}
 speech=null;synth.cancel();
 const s=queue[chapter], utterance=new SpeechSynthesisUtterance([localized(s.title),localized(s.summary),localized(s.why)].join(' '));
 speech=utterance;utterance.lang=prefs.lang==='te'?'te-IN':'en-US';utterance.voice=voice??null;utterance.rate=speed;
 utterance.onend=()=>{if(speech!==utterance)return;if(chapter+1<queue.length){chapter++;paintPlayer();speak()}else $('audio-note').textContent='Briefing complete.'};
 utterance.onerror=()=>{if(speech===utterance)$('audio-note').textContent='Audio could not play. You can read the transcript below.'};
 synth.speak(utterance);
}
function desk(){
 open('<h2>Editorial desk</h2><p><a class="primary account-action" href="/editorial'+(prefs.lang==='te'?'?lang=te':'')+'">Open AI drafting desk</a></p><p>Review sample drafts and their sources. Review changes are saved in this browser.</p>'+sampleStories.map(s=>'<section class="draft"><p class="eyebrow">'+esc(drafts[s.id]?.status??'Needs review')+'</p><h3>'+esc(s.title[0])+'</h3><p>'+s.sources.map(([label,url])=>'<a href="'+url+'" target="_blank" rel="noopener">'+esc(label)+'</a>').join(' · ')+'</p><label>Draft summary<textarea id="draft-'+s.id+'">'+esc(drafts[s.id]?.text??s.summary[0])+'</textarea></label><button class="primary" data-review="'+s.id+'">Approve sample</button></section>').join(''));
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.dataset.filter!==undefined){filter=Number(b.dataset.filter);if(filter===-1)filter='all';render()}
 if(b.dataset.save){const id=b.dataset.save;saved=saved.includes(id)?saved.filter(item=>item!==id):[...saved,id];save('edition-saved',saved);render();document.querySelector('[data-save="'+id+'"]')?.focus()}
 if (b.hasAttribute('data-story-language')) {
  switchLanguage();
  storyRoute();
  $('panel').querySelector('[data-story-language]')?.focus();
 }
 if(b.dataset.review){const id=b.dataset.review;drafts[id]={text:$('draft-'+id).value,status:'Approved'};save('edition-drafts',drafts);desk()}
 if(b.dataset.audio==='play')speak();
 if(b.dataset.audio==='pause'&&window.speechSynthesis){const synth=window.speechSynthesis;if(synth.paused)synth.resume();else synth.pause()}
 if(b.dataset.audio==='next'&&chapter+1<queue.length){chapter++;paintPlayer();speak()}
 if(b.dataset.audio==='speed'){speed=speed===1?1.25:speed===1.25?1.5:1;paintPlayer();speak()}
});
$('saved').onclick=()=>{filter=filter==='saved'?'all':'saved';render()};
function switchLanguage(){prefs.lang=prefs.lang==='en'?'te':'en';save('edition-prefs',prefs);resetPlayer();render()}
$('language').onclick=switchLanguage;
$('edition').onclick=$('prefs').onclick=preferences;
$('play').onclick=player;
$('desk').onclick=desk;
$('close').onclick=()=>$('dialog').close();
$('dialog').addEventListener('close',()=>{if(stories.some(s=>'#'+s.id===location.hash))history.replaceState(null,'',location.pathname+location.search)});
addEventListener('hashchange',()=>{if(location.hash)storyRoute();else if($('dialog').open)$('dialog').close()});
$('wave').innerHTML=[12,21,15,35,49,77,59,33,64,102,137,88,54,81,40,61,52,30,39,22,14,21,10].map(h=>'<i style="height:'+h+'px"></i>').join('');
if (isDemoEdition) {
 $('demo-edition-link').setAttribute('aria-current', 'page');
 $('reader-main').insertBefore($('news'), $('briefing'));
}
render();storyRoute();
if (!isDemoEdition) {
 fetch('/api/published-stories').then(async response => {
  if (!response.ok) return;
  const data = await response.json();
  if (!data.stories.length) return;
  publishedStories.push(...data.stories);
  stories.unshift(...data.stories);
  render();
  if (!$('dialog').open) storyRoute();
 }).catch(() => {});
}
