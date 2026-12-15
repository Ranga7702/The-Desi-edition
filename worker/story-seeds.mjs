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
  photo:[['U.S. Capitol','అమెరికా క్యాపిటల్ భవనం'],'Architect of the Capitol','https://commons.wikimedia.org/wiki/File:United_States_Capitol_-_west_front.jpg','Public domain']
 },
 {
  id:'falls-church-youth-bharatanatyam',cat:1,location:{state:'VA',metro:'northern-virginia'},img:'bharatanatyam.jpg',
  section:['Northern Virginia','ఉత్తర వర్జీనియా'],
  title:['Youth Bharatanatyam festival set for December 12 in Falls Church','డిసెంబర్ 12న ఫాల్స్ చర్చ్‌లో యువ భరతనాట్య ఉత్సవం'],
  summary:['Jackson Middle School will host solo and group performances and a panel on sustaining Indian classical arts in the United States.','జాక్సన్ మిడిల్ స్కూల్‌లో సోలో, బృంద నృత్య ప్రదర్శనలతో పాటు అమెరికాలో భారతీయ శాస్త్రీయ కళల పరిరక్షణపై చర్చ జరగనుంది.'],
  why:['Northern Virginia families can see the schedule and ask the organizer about attending. Performer registration has closed.','ఉత్తర వర్జీనియాలోని కుటుంబాలు కార్యక్రమ వివరాలను చూసి, హాజరు గురించి నిర్వాహకులను అడగవచ్చు. ప్రదర్శకుల నమోదు ముగిసింది.'],
  photo:[['Bharatanatyam (illustrative photo)','భరతనాట్యం (ప్రతీకాత్మక చిత్రం)'],'Real96kmaratha','https://commons.wikimedia.org/wiki/File:Bharatnatyam_Indian_Classical_Dance.jpg','CC BY 4.0','https://creativecommons.org/licenses/by/4.0/']
 },
 {
  id:'andhra-pradesh-winter-outlook',cat:2,img:'visakhapatnam.jpg',
  section:['Andhra Pradesh','ఆంధ్రప్రదేశ్'],
  title:['Seasonal forecast points to a mild winter in Andhra Pradesh','ఆంధ్రప్రదేశ్‌లో తక్కువ చలి ఉండొచ్చని శీతాకాల అంచనా'],
  summary:['The India Meteorological Department outlook covers December through February. The Times of India reports that minimum temperatures are expected to be near or above normal across most of the state.','భారత వాతావరణ శాఖ అంచనా డిసెంబర్ నుంచి ఫిబ్రవరి వరకు వర్తిస్తుంది. రాష్ట్రంలోని చాలా ప్రాంతాల్లో కనిష్ఠ ఉష్ణోగ్రతలు సాధారణ స్థాయిలో లేదా అంతకంటే ఎక్కువగా ఉండొచ్చని టైమ్స్ ఆఫ్ ఇండియా తెలిపింది.'],
  why:['For families planning winter visits to Andhra Pradesh, city and district forecasts can help them plan for their travel dates.','శీతాకాలంలో ఆంధ్రప్రదేశ్‌కు వెళ్లే కుటుంబాలు తమ ప్రయాణ తేదీలకు సంబంధించిన నగర, జిల్లా వాతావరణ అంచనాలను చూసుకోవచ్చు.'],
  photo:[['RK Beach, Visakhapatnam','ఆర్కే బీచ్, విశాఖపట్నం'],'Ganesh boddu','https://commons.wikimedia.org/wiki/File:RK_Beach_Vizag.jpg','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/']
 },
 {
  id:'telangana-drought-assessment',cat:3,img:'telangana.jpg',
  section:['Telangana','తెలంగాణ'],
  title:['Central team visits Sangareddy as Telangana seeks drought relief','కరువు సాయం కోరిన తెలంగాణ, సంగారెడ్డిలో కేంద్ర బృందం పర్యటన'],
  summary:['A central team assessing drought damage heard from farmers in Sangareddy on December 1. The New Indian Express reported that Telangana has requested about ₹20,046 crore in relief.','కరువు నష్టాన్ని అంచనా వేస్తున్న కేంద్ర బృందం డిసెంబర్ 1న సంగారెడ్డిలో రైతులతో మాట్లాడింది. తెలంగాణ సుమారు 20,046 కోట్ల రూపాయల సాయం కోరిందని న్యూ ఇండియన్ ఎక్స్‌ప్రెస్ తెలిపింది.'],
  why:['For families following crop losses and rural water shortages back home, the team’s assessment is an important step in the relief process. The reported amount is the state’s request.','స్వస్థలాల్లో పంట నష్టం, గ్రామీణ నీటి కొరత పరిస్థితిని గమనిస్తున్న కుటుంబాలకు ఈ బృందం అంచనా కీలకం. పేర్కొన్న మొత్తం రాష్ట్రం కోరిన సాయం.'],
  photo:[['Fields in Telangana (file photo)','తెలంగాణలో పొలాలు (పాత చిత్రం)'],'Swaroop','https://commons.wikimedia.org/wiki/File:Fields_of_Telangana.jpg','CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/']
 }
];
const xHighlights = [
 {
  id:'vizag-google-ai-hardware', cat:2, publishedOn:'2026-12-01',
  title:['Google plans an AI hardware facility and logistics hub in Visakhapatnam','విశాఖపట్నంలో ఏఐ హార్డ్‌వేర్ కేంద్రం, లాజిస్టిక్స్ హబ్‌కు గూగుల్ ప్రణాళిక'],
  summary:['Andhra Pradesh IT minister Nara Lokesh announced plans for an AI hardware integration facility and a logistics hub to support Google’s planned AI infrastructure in Visakhapatnam.','విశాఖపట్నంలో గూగుల్ ఏర్పాటు చేయాలనుకుంటున్న ఏఐ మౌలిక సదుపాయాలకు తోడుగా హార్డ్‌వేర్ అసెంబ్లీ కేంద్రం, లాజిస్టిక్స్ హబ్‌ను ఏర్పాటు చేసే ప్రణాళికలను ఆంధ్రప్రదేశ్ ఐటీ మంత్రి నారా లోకేశ్ వెల్లడించారు.'],
  why:['Readers following investment in Andhra Pradesh can track which facilities Google plans to build locally.','ఆంధ్రప్రదేశ్‌లో పెట్టుబడులను గమనిస్తున్న పాఠకులు గూగుల్ స్థానికంగా ఏ సదుపాయాలను ఏర్పాటు చేయాలనుకుంటుందో తెలుసుకోవచ్చు.'],
 },
 {
  id:'pawan-kalyan-tirumala-visit', cat:2, publishedOn:'2026-12-01',
  title:['Andhra Deputy CM Pawan Kalyan visits Tirumala','తిరుమలను సందర్శించిన ఏపీ ఉప ముఖ్యమంత్రి పవన్ కల్యాణ్'],
  summary:['The Andhra Pradesh Deputy Chief Minister’s office shared Pawan Kalyan’s visit to the Tirumala Venkateswara Temple with his son, Akira Nandan.','తన కుమారుడు అకీరా నందన్‌తో కలిసి పవన్ కల్యాణ్ తిరుమల వెంకటేశ్వర స్వామి ఆలయాన్ని సందర్శించిన విషయాన్ని ఆంధ్రప్రదేశ్ ఉప ముఖ్యమంత్రి కార్యాలయం పంచుకుంది.'],
  why:['The visit was part of his Devasenani Deeksha and drew coverage in Andhra Pradesh and Telugu media.','దేవసేనాని దీక్షలో భాగంగా జరిగిన ఈ సందర్శనకు ఆంధ్రప్రదేశ్, తెలుగు మీడియాలో వార్తా ప్రాధాన్యం లభించింది.'],
 },
 {
  id:'telangana-rising-summit-preparations', cat:3, publishedOn:'2026-12-01',
  title:['Telangana prepares for its December 7–9 Global Summit','డిసెంబర్ 7–9 గ్లోబల్ సమ్మిట్‌కు తెలంగాణ ఏర్పాట్లు'],
  summary:['The Siasat Daily reported that officials reviewed preparations at Bharat Future City. The official agenda lists three days of events in Hyderabad.','భారత్ ఫ్యూచర్ సిటీలో ఏర్పాట్లను అధికారులు సమీక్షించినట్లు ది సియాసత్ డైలీ తెలిపింది. హైదరాబాద్‌లో మూడు రోజుల పాటు కార్యక్రమాలు ఉంటాయని అధికారిక షెడ్యూల్ చెబుతోంది.'],
  why:['Readers following Telangana’s investment plans can check the agenda for sessions on business, education, and climate.','తెలంగాణ పెట్టుబడి ప్రణాళికలను గమనిస్తున్న పాఠకులు వ్యాపారం, విద్య, వాతావరణానికి సంబంధించిన చర్చల వివరాలను అధికారిక షెడ్యూల్‌లో చూడవచ్చు.'],
 },
 {
  id:'hyderabad-makkah-masjid-youth-gathering', cat:3, publishedOn:'2026-11-30',
  title:['Youth gather for dawn prayers at Hyderabad’s Makkah Masjid','హైదరాబాద్ మక్కా మసీదులో ఉదయ ప్రార్థనలకు యువత హాజరు'],
  summary:['The Siasat Daily reported that young people attended Fajr prayers at Makkah Masjid on November 30 as part of the Rijal Al-Fajr initiative.','రిజాల్ అల్-ఫజ్ర్ కార్యక్రమంలో భాగంగా నవంబర్ 30న మక్కా మసీదులో ఫజ్ర్ ప్రార్థనలకు యువత హాజరైనట్లు ది సియాసత్ డైలీ తెలిపింది.'],
  why:['It is a local example of how Hyderabad youth are taking part in a community initiative.','హైదరాబాద్ యువత ఒక సామాజిక కార్యక్రమంలో ఎలా పాల్గొంటున్నారో చూపించే స్థానిక ఉదాహరణ ఇది.'],
 },
 {
  id:'indian-founder-us-commute-post', cat:1, publishedOn:'2026-11-30',
  title:['Indian founder’s early U.S. commute photo sparks a work-culture discussion','అమెరికాలో ఉదయం ప్రయాణంపై భారతీయ వ్యాపారవేత్త పోస్ట్‌తో పని సంస్కృతిపై చర్చ'],
  summary:['Entrepreneur Vineeth K shared a photo he said showed heavy U.S. traffic at 6:30 a.m. His post drew responses about how work schedules differ.','ఉదయం 6:30 గంటలకు అమెరికాలో రద్దీని చూపిస్తోందని చెబుతూ వ్యాపారవేత్త వినీత్ కె ఒక ఫొటోను పంచుకున్నారు. పని వేళల్లో తేడాలపై ఆయన పోస్ట్‌కు స్పందనలు వచ్చాయి.'],
  why:['For Indians working across time zones, the post offers one person’s experience of an early commute.','వేర్వేరు సమయ మండలాల్లో పనిచేసే భారతీయులకు, పొద్దున్నే ప్రయాణం గురించి ఒక వ్యక్తి అనుభవాన్ని ఈ పోస్ట్ చూపిస్తుంది.'],
 }
];
