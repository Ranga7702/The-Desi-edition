const $ = id => document.getElementById(id);
const topics = ['US Immigration', 'Indians in America', 'Andhra Pradesh', 'Telangana'];
const te = {
 'National':'అమెరికా అంతటా',
 'Choose news location':'వార్తల కోసం ప్రాంతాన్ని ఎంచుకోండి',
 'News location':'వార్తల ప్రాంతం',
 'Metro areas':'నగర ప్రాంతాలు',
 'U.S. states and districts':'అమెరికా రాష్ట్రాలు, జిల్లాలు',
 'Use my current location':'నా ప్రస్తుత స్థానాన్ని ఉపయోగించండి',
 'Finding your area…':'మీ ప్రాంతాన్ని గుర్తిస్తున్నాం…',
 'Location access was blocked. Choose an area from the list.':'స్థానాన్ని తెలుసుకోవడానికి అనుమతి లేదు. జాబితా నుంచి ప్రాంతాన్ని ఎంచుకోండి.',
 'Could not detect your area. Choose an area from the list.':'మీ ప్రాంతాన్ని గుర్తించలేకపోయాం. జాబితా నుంచి ప్రాంతాన్ని ఎంచుకోండి.',
 'No stories match this section.':'ఈ విభాగంలో కథనాలు లేవు.',
 'Latest News':'తాజా వార్తలు', 'View section':'విభాగాన్ని చూడండి', 'More stories':'మరిన్ని వార్తలు',
 'Event photo':'కార్యక్రమ దృశ్యం', 'File photo':'పాత చిత్రం', 'Illustrative photo':'ప్రతీకాత్మక చిత్రం', 'AI illustration':'ఏఐ దృశ్యచిత్రం',
 'From the linked source':'అనుసంధానించిన వార్తా మూలం ఆధారంగా',
 'Older stories':'పాత కథనాలు', 'Newer stories':'కొత్త కథనాలు',
 'From X':'ఎక్స్‌లో వార్తలు','Original X post':'ఎక్స్‌లో అసలు పోస్ట్','From the archive':'పాత కథనాలు','Demo Edition':'నమూనా సంచిక','Account':'ఖాతా','Saved':'సేవ్ చేసినవి','A daily read for Indians in America':'అమెరికాలోని భారతీయుల కోసం వార్తలు','THE DAILY BRIEFING':'రోజువారీ వార్తలు','The Morning Briefing':'ఉదయ వార్తలు','Hear the stories in this edition in English or Telugu.':'ఈ సంచికలోని వార్తలను ఇంగ్లీష్ లేదా తెలుగులో వినండి.','Play briefing':'వార్తలు వినండి','Personalize':'మీ ఎంపికలు','Top Stories':'ముఖ్య వార్తలు','US Immigration':'అమెరికా ఇమిగ్రేషన్','Indians in America':'అమెరికాలో భారతీయులు','Andhra Pradesh':'ఆంధ్రప్రదేశ్','Telangana':'తెలంగాణ','Editorial desk':'సంపాదక విభాగం','Why it matters':'ఇది ఎందుకు ముఖ్యం','Sources':'మూలాలు','Resized':'పరిమాణం మార్చిన చిత్రం','Save story':'వార్తను సేవ్ చేయండి','Saved stories will appear here.':'సేవ్ చేసిన వార్తలు ఇక్కడ కనిపిస్తాయి.','Choose Northern Virginia to see local coverage.':'స్థానిక వార్తల కోసం ఉత్తర వర్జీనియా ఎంచుకోండి.'};
const sampleStories = [
 {id:'visa-bulletin',cat:0,img:'capitol.jpg',title:['How to read the U.S. Visa Bulletin','అమెరికా వీసా బులెటిన్‌ను ఎలా చదవాలి?'],summary:['Priority dates, filing charts, and where to check which chart applies.','ప్రాధాన్యత తేదీలు, దరఖాస్తు పట్టికలు, వర్తించే పట్టికను ఎక్కడ చూడాలి?'],why:['For families waiting for an employment-based green card, knowing where to look makes it easier to follow changes each month.','ఉద్యోగ ఆధారిత గ్రీన్ కార్డు కోసం వేచి ఉన్న కుటుంబాలు నెలవారీ మార్పులను తెలుసుకోవచ్చు.'],sources:[['U.S. Department of State','https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html'],['USCIS filing charts','https://www.uscis.gov/visabulletininfo']]},
 {id:'community-events',cat:1,location:{state:'VA',metro:'northern-virginia'},img:'community.jpg',title:['Where to find community events in Northern Virginia','ఉత్తర వర్జీనియాలో సామాజిక కార్యక్రమాలు ఎక్కడ చూడాలి?'],summary:['Start with Fairfax County’s public library calendar for local programs and meetups.','స్థానిక కార్యక్రమాల కోసం ఫెయిర్‌ఫ్యాక్స్ కౌంటీ గ్రంథాలయ క్యాలెండర్ చూడండి.'],why:['New arrivals can use public calendars to find gatherings and check registration before heading out.','కొత్తగా వచ్చినవారు స్థానిక కార్యక్రమాలను వెతికి, నమోదు వివరాలను ముందే చూసుకోవచ్చు.'],sources:[['Fairfax County Public Library calendar','https://librarycalendar.fairfaxcounty.gov/']]},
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
  id:'falls-church-youth-bharatanatyam',cat:1,location:{state:'VA',metro:'northern-virginia'},img:'bharatanatyam.jpg',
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
const defaults = {lang:'en',area:'national',locationMode:'auto',topics:[0,1,2,3],topicVersion:2};
function restore(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
let prefs=restore('edition-prefs',defaults), saved=restore('edition-saved',[]), drafts=restore('edition-drafts',{});
if (prefs.topicVersion !== 2) {
 prefs = {...prefs, topicVersion:2, topics:prefs.topics.includes(2) ? [...new Set([...prefs.topics, 3])] : prefs.topics};
}
if (!prefs.area) {
 const area = prefs.metro === 'Northern Virginia' ? 'metro:northern-virginia' : 'national';
 prefs = {...prefs, area, locationMode:'auto'};
}
const usSectionNames = ['us-immigration', 'indians-in-america'];
const initialSection = usSectionNames.indexOf(new URLSearchParams(location.search).get('section'));
const initialNewsPage = Number(new URLSearchParams(location.search).get('news-page'));
let usArchive = null;
let usMore = [];
const storyRequests = new Set();
let filter=initialSection === -1 ? 'all' : initialSection, queue=[], chapter=0, speech, speed=1;
const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
const t=label=>prefs.lang==='te' ? te[label]??label : label;
const localized=pair=>pair[prefs.lang==='te'?1:0];
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const isDemoEdition = /^\/demo-edition\/?$/.test(location.pathname);
function selectedLocation(value) {
 const [kind, id] = value.split(':');
 if (kind === 'metro' && Object.hasOwn(metros, id)) return {state:metros[id][1], metro:id, label:metros[id][0]};
 if (kind === 'state' && Object.hasOwn(states, id)) return {state:id, label:states[id]};
 return {label:t('National')};
}
function localityRank(story) {
 const area = selectedLocation(prefs.area);
 if (!area.state || !story.location) return 0;
 if (story.location.state !== area.state) return -1;
 return area.metro && area.metro === story.location.metro ? 2 : 1;
}
function orderByLocation(list, includeOtherStates = false) {
 return list.filter(story => includeOtherStates || localityRank(story) >= 0).sort((a,b) => localityRank(b) - localityRank(a));
}
const matchesSection = story => filter === 'all' || story.cat === filter || story.alsoTopic === filter;
const visibleStories = (includeOtherStates = false) => orderByLocation([
 ...publishedStories.filter(story => !story.regional || (filter === 'all' && story.featured === true)), ...editionStories,
], includeOtherStates);
const storySection = story => story.section ? localized(story.section) : t(topics[story.cat]);
function sectionHref(category, page = 1) {
 const state = {2: 'ap', 3: 'ts'}[category];
 if (state) return '/ap-ts?state=' + state + (prefs.lang === 'te' ? '&lang=te' : '');
 return '/?section=' + usSectionNames[category] + (page > 1 ? '&news-page=' + page : '');
}
function trackReaderPage() {
 const path = isDemoEdition ? '/demo-edition' : usSectionNames[filter] ? sectionHref(filter) : '/';
 window.desiPageView?.(path);
}
function formatEditionDate(day) {
 return new Intl.DateTimeFormat(prefs.lang === 'te' ? 'te-IN' : 'en-US', {
  dateStyle:'long', timeZone:'UTC'
 }).format(new Date(day));
}
function render(){
 document.documentElement.lang=prefs.lang;
 const editionDate = $('edition-date');
 editionDate.textContent = formatEditionDate(editionDate.dateTime);
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 const area = selectedLocation(prefs.area);
 $('metro').textContent = area.label;
 $('edition').setAttribute('aria-label', t('Choose news location') + ' · ' + area.label);
 $('language').textContent=prefs.lang==='te'?'తెలుగు / English':'English / తెలుగు';
 $('nav').innerHTML = ['Top Stories', ...topics].map((label, i) => {
  const category = i - 1;
  if (category >= 2 && !isDemoEdition) {
   return `<a class="state-section-link" href="${esc(sectionHref(category))}">${t(label)}</a>`;
  }
  const active = category === -1 ? filter === 'all' : filter === category;
  return `<button data-filter="${category}" class="${active ? 'active' : ''}">${t(label)}</button>`;
 }).join('');
 const editionFeed = isDemoEdition ? editionStories : visibleStories(filter === 1 || filter === 'all');
 const olderEdition = usArchive?.category === filter ? usArchive : null;
 const list = filter === 'saved' ? stories.filter(s => saved.includes(s.id))
  : olderEdition ? orderByLocation(olderEdition.stories, true)
  : editionFeed.filter(story => matchesSection(story) && (filter !== 'all' || story.featured !== false));
 $('feed-title').textContent=filter==='all'?t(isDemoEdition ? 'Demo Edition' : 'Top Stories'):filter==='saved'?t('Saved'):t(topics[filter]);
 $('feed').classList.toggle('single',list.length===1);
 $('feed').classList.toggle('four-stories',list.length===4);
 $('feed').innerHTML = list.map(story => storyCard(story)).join('') ||
  '<p>'+t(filter==='saved'?'Saved stories will appear here.':'No stories match this section.')+'</p>';
 const page = olderEdition?.page ?? 1;
 const more = olderEdition ? page < olderEdition.lastPage : usMore[filter];
 const newer = page > 1 ? `<a href="${sectionHref(filter, page-1)}">${t('Newer stories')}</a>` : '';
 const older = more ? `<a href="${sectionHref(filter, page+1)}">${t('Older stories')}</a>` : '';
 $('us-news-pages').innerHTML = isDemoEdition || (!newer && !older) ? '' : `<nav class="regional-pages">${newer}${older}</nav>`;

 renderLatestStories(list);
 renderLocationCoverage(list, area);

 const archive = isDemoEdition || filter === 'saved' || olderEdition ? []
  : orderByLocation(sampleStories).filter(matchesSection);
 $('story-archive').hidden = archive.length === 0;
 $('archive-feed').innerHTML = archive.map(story => storyCard(story, false)).join('');
}
function renderLatestStories(topStories) {
 const latest = $('latest-news');
 latest.hidden = isDemoEdition || filter !== 'all' || !publishedStories.length;
 if (latest.hidden) return;
 const container = $('latest-sections');
 const expanded = new Set(Array.from(container.querySelectorAll('details[open]'), group => group.dataset.category));
 const featuredIds = new Set(topStories.map(story => story.id));
 const items = orderByLocation(publishedStories.filter(story => !featuredIds.has(story.id)), true);
 latest.hidden = !items.length;
 container.innerHTML = topics.map((topic, category) => {
  const stories = items.filter(story => story.cat === category);
  if (!stories.length) return '';
  const first = stories.slice(0, 3);
  const rest = stories.slice(3);
  const cards = entries => entries.map(story => storyCard(story, true, true)).join('');
  const label = t(topic);
  return `<section class="latest-section" aria-labelledby="latest-label-${category}">
   <div class="latest-section-heading"><h3 id="latest-label-${category}">${label}</h3>
   <a href="${esc(sectionHref(category))}" aria-label="${t('View section')} ${label}">${t('View section')}</a></div>
   <div class="compact-feed latest-grid">${cards(first)}</div>
   ${rest.length ? `<details class="latest-more" data-category="${category}"${expanded.has(String(category)) ? ' open' : ''}>
     <summary>${t('More stories')} (${rest.length})</summary><div class="compact-feed latest-grid">${cards(rest)}</div></details>` : ''}
  </section>`;
 }).join('');
}
function renderLocationCoverage(list, area) {
 const coverage = $('location-coverage');
 if (!coverage) return;
 coverage.hidden = isDemoEdition || !area.state || (filter !== 'all' && filter !== 1);
 if (coverage.hidden) return;
 const ranked = list.reduce((best, story) => Math.max(best, localityRank(story)), 0);
 if (prefs.lang === 'te') {
  coverage.textContent = ranked === 2 ? area.label + ' పరిసర ప్రాంత వార్తలు ముందు ఉన్నాయి.'
   : ranked === 1 ? states[area.state] + ' రాష్ట్ర వార్తలు ముందు ఉన్నాయి.'
     : area.label + ' ప్రాంత కథనాలు అందుబాటులోకి వచ్చే వరకు జాతీయ వార్తలు చూపిస్తున్నాం.';
 } else {
  coverage.textContent = ranked === 2 ? 'Stories near ' + area.label + ' appear first.'
   : ranked === 1 ? states[area.state] + ' stories appear first.'
     : 'Showing national coverage while we look for stories near ' + area.label + '.';
 }
}
function sourceAnchor(label, url) {
 return `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
}
function storyCard(story, withPhoto = true, compact = false) {
 const href = story.regional ? '/ap-ts/' + story.id + (prefs.lang === 'te' ? '?lang=te' : '') : '#' + story.id;
 const heading = compact ? 'h4' : 'h3';
 const title = esc(localized(story.title));
 const photo = withPhoto && story.img
  ? `<a class="story-card-photo" href="${href}" aria-label="${title}"><img src="/${esc(story.img)}" alt=""${compact ? ' loading="lazy"' : ''}>${story.imageLabel ? `<span>${t(story.imageLabel)}</span>` : ''}</a>`
  : '';
 const isSaved = saved.includes(story.id);
 const links = story.xPost
  ? `<p class="story-source-links">${sourceAnchor(t('Original X post'), story.xPost)} · ${sourceAnchor(...story.sources[0])}</p>`
  : '';
 return `<article class="story${photo ? '' : ' text-only'}">${photo}<div>
  ${compact ? '' : `<p class="eyebrow">${storySection(story)}</p>`}
  <a class="story-preview" href="${href}"><${heading}>${title}</${heading}>
  <p class="summary">${esc(localized(story.summary))}</p></a>${links}</div>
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
 const id = location.hash.slice(1);
 const s=stories.find(item=>item.id===id);
 if (!s && !isDemoEdition && /^x-[a-f0-9]{32}$/.test(id) && !storyRequests.has(id)) {
  storyRequests.add(id);
  fetch('/api/published-stories/'+id).then(async response => {
   if (!response.ok) return;
   const data = await response.json();
   if (data.story && !stories.some(item=>item.id===id)) stories.unshift(data.story);
   if (location.hash !== '#'+id) return;
   if (data.url) location.assign(data.url + (prefs.lang === 'te' ? '?lang=te' : ''));
   else if (!$('dialog').open) storyRoute();
  }).catch(() => {}).finally(() => storyRequests.delete(id));
 }
 if(!s || s.regional)return false;
 const editionDate = $('edition-date');
 const articleDay = editionStories.includes(s) ? (editionDate.dataset.archiveDate ?? editionDate.dateTime) : s.publishedOn;
 const date = (articleDay ? ' · ' + formatEditionDate(articleDay) : '') + (s.sourceReport ? ' · ' + t('From the linked source') : '');
 const switchLabel = prefs.lang === 'te' ? 'English' : 'తెలుగు';
 const photo = s.img ? '<figure class="story-photo"><img src="/'+esc(s.img)+'" alt="'+esc(s.photo ? localized(s.photo[0]) : '')+'">'
  +(s.imageLabel ? '<p class="story-image-label">'+t(s.imageLabel)+'</p>' : '')+photoCredit(s.photo)+'</figure>' : '';
 const sources = s.xPost ? [[t('Original X post'), s.xPost], ...s.sources] : s.sources;
 const paragraphs = s.body ? localized(s.body) : [localized(s.summary)];
 const article = paragraphs.map(paragraph => '<p>'+esc(paragraph)+'</p>').join('');
 open('<article><div class="article-meta"><p class="eyebrow">'+storySection(s)+date+'</p><button class="outline story-language" data-story-language lang="'+(prefs.lang==='te'?'en':'te')+'">'+switchLabel+'</button></div><h2>'+esc(localized(s.title))+'</h2>'+photo+article+'<h3>'+t('Why it matters')+'</h3><p>'+esc(localized(s.why))+'</p><h3>'+t('Sources')+'</h3><ul>'+sources.map(([label,url])=>'<li>'+sourceAnchor(label,url)+'</li>').join('')+'</ul></article>');
 window.desiPageView?.((isDemoEdition ? '/demo-edition' : '/') + '#' + s.id);
 return true;
}
function locationOptions() {
 const option = (value,label) => `<option value="${value}">${esc(label)}</option>`;
 const metroList = Object.entries(metros).map(([id,[label]]) => option('metro:'+id,label)).join('');
 const stateList = Object.entries(states).sort((a,b) => a[1].localeCompare(b[1]))
  .map(([id,label]) => option('state:'+id,label)).join('');
 return option('national',t('National')) + `<optgroup label="${t('Metro areas')}">${metroList}</optgroup>
  <optgroup label="${t('U.S. states and districts')}">${stateList}</optgroup>`;
}

function preferences() {
 open(`<h2>${t('Personalize')}</h2>
  <form id="preferences">
   <label>Language <select name="lang"><option value="en">English</option><option value="te">తెలుగు</option></select></label>
   <label for="news-area">${t('News location')}</label>
   <select id="news-area" name="area">${locationOptions()}</select>
   <div class="location-controls"><button type="button" class="outline" id="detect-location">${t('Use my current location')}</button></div>
   <p id="location-status" class="form-status" role="status"></p>
   <fieldset><legend>Topics</legend>${topics.map((label,i) => `<label><input type="checkbox" name="topic"
     value="${i}" ${prefs.topics.includes(i) ? 'checked' : ''}> ${t(label)}</label>`).join('')}</fieldset>
   <button class="primary">Save preferences</button>
  </form>`);
 const form = $('preferences');
 form.elements.lang.value = prefs.lang;
 form.elements.area.value = prefs.area;
 const detect = $('detect-location');
 const status = $('location-status');
 form.elements.area.onchange = () => { form.dataset.manual = 'true'; };
 detect.onclick = async () => {
  delete form.dataset.manual;
  detect.disabled = true;
  status.textContent = t('Finding your area…');
  try {
   const area = await detectArea();
   if (!form.isConnected || !$('dialog').open || form.dataset.manual) return;
   setNewsArea(area, 'auto');
   form.elements.area.value = area;
   status.textContent = selectedLocation(area).label;
  } catch (error) {
   if (!form.isConnected || form.dataset.manual) return;
   status.textContent = t(error?.code === 1 ? 'Location access was blocked. Choose an area from the list.'
    : 'Could not detect your area. Choose an area from the list.');
  } finally {
   detect.disabled = false;
  }
 };
 form.onsubmit = event => {
  event.preventDefault();
  const data = new FormData(form);
  const selected = data.getAll('topic').map(Number);
  if (!selected.length) {
   form.querySelector('fieldset').insertAdjacentHTML('beforeend', form.querySelector('[role=alert]') ? '' : '<p role="alert">Choose at least one topic.</p>');
   return;
  }
  prefs = {...prefs, lang:data.get('lang'), area:data.get('area'), topics:selected,
   locationMode:form.dataset.manual ? 'manual' : prefs.locationMode};
  save('edition-prefs', prefs);
  resetPlayer();
  filter = 'all';
  render();
  $('dialog').close();
 };
}

function setNewsArea(area, mode) {
 prefs = {...prefs, area, locationMode:mode};
 save('edition-prefs', prefs);
 resetPlayer();
 render();
}

function inRing(lng, lat, ring) {
 let inside = false;
 for (let i = 0, prev = ring.length - 1; i < ring.length; prev = i++) {
  const [aLng, aLat] = ring[i];
  const [bLng, bLat] = ring[prev];
  if ((aLat > lat) !== (bLat > lat) && lng < (bLng - aLng) * (lat - aLat) / (bLat - aLat) + aLng) {
   inside = !inside;
  }
 }
 return inside;
}

function detectState(lng, lat, boundaries) {
 for (const [state, shape] of Object.entries(boundaries)) {
  const polygons = shape.type === 'Polygon' ? [shape.coordinates] : shape.coordinates;
  if (polygons.some(([outer, ...holes]) => inRing(lng, lat, outer) && !holes.some(hole => inRing(lng, lat, hole)))) return state;
 }
 return null;
}

function detectMetro(lat, lng, state) {
 const longitudeScale = Math.cos(lat * Math.PI / 180);
 let result = null;
 let distance = 65;
 for (const [id, [, metroState, metroLat, metroLng]] of Object.entries(metros)) {
  if (metroState !== state) continue;
  const estimate = 111 * Math.hypot(lat - metroLat, (lng - metroLng) * longitudeScale);
  if (estimate >= distance) continue;
  distance = estimate;
  result = id;
 }
 return result;
}

async function detectArea() {
 if (!navigator.geolocation) throw new Error('Geolocation is unavailable.');
 const {coords} = await new Promise((resolve,reject) => navigator.geolocation.getCurrentPosition(resolve,reject,{
  enableHighAccuracy:false, timeout:10000, maximumAge:300000,
 }));
 if (coords.accuracy > 100000) throw new Error('The reported location is too broad.');
 const response = await fetch('/state-boundaries.json');
 if (!response.ok) throw new Error('Location lookup is unavailable.');
 const {states:boundaries} = await response.json();
 const state = detectState(coords.longitude, coords.latitude, boundaries);
 if (!state) throw new Error('No U.S. state matched.');
 const metro = coords.accuracy <= 25000 ? detectMetro(coords.latitude, coords.longitude, state) : null;
 return metro ? 'metro:' + metro : 'state:' + state;
}

async function refreshBrowserLocation() {
 if (prefs.locationMode !== 'auto' || $('dialog').open) return;
 const area = await detectArea().catch(() => 'national');
 if (prefs.locationMode === 'auto' && !$('dialog').open && area !== prefs.area) setNewsArea(area, 'auto');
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
 if (b.dataset.filter !== undefined) {
  filter = Number(b.dataset.filter);
  if (filter === -1) filter = 'all';
  if (!isDemoEdition) {
   const url = new URL(location.href);
   const section = usSectionNames[filter];
   if (section) url.searchParams.set('section', section);
   else url.searchParams.delete('section');
   url.searchParams.delete('news-page');
   usArchive = null;
   history.replaceState(null, '', url);
  }
  render();
  trackReaderPage();
 }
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
$('dialog').addEventListener('close',()=>{
 if(stories.some(s=>'#'+s.id===location.hash)) {
  history.replaceState(null,'',location.pathname+location.search);
  trackReaderPage();
 }
});
addEventListener('hashchange',()=>{
 if(location.hash)storyRoute();
 else {
  if($('dialog').open)$('dialog').close();
  trackReaderPage();
 }
});
$('wave').innerHTML=[12,21,15,35,49,77,59,33,64,102,137,88,54,81,40,61,52,30,39,22,14,21,10].map(h=>'<i style="height:'+h+'px"></i>').join('');
if (isDemoEdition) {
 $('demo-edition-link').setAttribute('aria-current', 'page');
 $('reader-main').insertBefore($('news'), $('briefing'));
}
render();
if (!storyRoute() && (!location.hash || isDemoEdition)) trackReaderPage();
if (!isDemoEdition) {
 refreshBrowserLocation().catch(() => {});
 fetch('/api/published-stories?scope=all').then(async response => {
  if (!response.ok) return;
  const data = await response.json();
  usMore = data.usMore ?? [];
  publishedStories.push(...data.stories);
  const known = new Set(stories.map(story=>story.id));
  stories.unshift(...data.stories.filter(story=>!known.has(story.id)));
  render();
  if (!$('dialog').open && !storyRoute()) trackReaderPage();
 }).catch(() => {});
 if (initialSection >= 0 && Number.isSafeInteger(initialNewsPage) && initialNewsPage > 1) {
  fetch('/api/published-stories?category='+initialSection+'&page='+initialNewsPage).then(async response => {
   if (!response.ok) return;
   const data = await response.json();
   if (filter !== initialSection || !new URLSearchParams(location.search).has('news-page')) return;
   usArchive = {...data, category:initialSection};
   const known = new Set(stories.map(story=>story.id));
   stories.unshift(...data.stories.filter(story=>!known.has(story.id)));
   render();
  }).catch(() => {});
 }
}
