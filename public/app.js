const $ = id => document.getElementById(id);
const topics = ['US Immigration','Local Community','Andhra & Telangana'];
const te = {'Account':'ఖాతా','Saved':'సేవ్ చేసినవి','A daily read for Indians in America':'అమెరికాలోని భారతీయుల కోసం వార్తలు','THE DAILY BRIEFING':'రోజువారీ వార్తలు','Morning, in five.':'ఐదు నిమిషాల్లో ఉదయ వార్తలు','Your morning news in English or Telugu.':'ఇంగ్లీష్ లేదా తెలుగులో మీ ఉదయ వార్తలు.','Play demo':'నమూనా వినండి','Personalize':'మీ ఎంపికలు','Top Stories':'ముఖ్య వార్తలు','US Immigration':'అమెరికా ఇమిగ్రేషన్','Local Community':'స్థానిక సమాజం','Andhra & Telangana':'ఆంధ్రప్రదేశ్, తెలంగాణ','Editorial desk':'సంపాదక విభాగం','Why it matters':'ఇది ఎందుకు ముఖ్యం','Sources':'మూలాలు'};
const stories = [
 {id:'visa-bulletin',cat:0,img:'capitol.jpg',title:['How to read the U.S. Visa Bulletin','అమెరికా వీసా బులెటిన్‌ను ఎలా చదవాలి?'],summary:['Priority dates, filing charts, and where to check which chart applies.','ప్రాధాన్యత తేదీలు, దరఖాస్తు పట్టికలు, వర్తించే పట్టికను ఎక్కడ చూడాలి?'],why:['For families waiting for an employment-based green card, knowing where to look makes it easier to follow changes each month.','ఉద్యోగ ఆధారిత గ్రీన్ కార్డు కోసం వేచి ఉన్న కుటుంబాలు నెలవారీ మార్పులను తెలుసుకోవచ్చు.'],sources:[['U.S. Department of State','https://travel.state.gov/content/travel/en/legal/visa-law0/visa-bulletin.html'],['USCIS filing charts','https://www.uscis.gov/visabulletininfo']]},
 {id:'community-events',cat:1,img:'community.jpg',title:['Where to find community events in Northern Virginia','ఉత్తర వర్జీనియాలో సామాజిక కార్యక్రమాలు ఎక్కడ చూడాలి?'],summary:['Start with Fairfax County’s public library calendar for local programs and meetups.','స్థానిక కార్యక్రమాల కోసం ఫెయిర్‌ఫ్యాక్స్ కౌంటీ గ్రంథాలయ క్యాలెండర్ చూడండి.'],why:['New arrivals can use public calendars to find gatherings and check registration before heading out.','కొత్తగా వచ్చినవారు స్థానిక కార్యక్రమాలను వెతికి, నమోదు వివరాలను ముందే చూసుకోవచ్చు.'],sources:[['Fairfax County Public Library calendar','https://librarycalendar.fairfaxcounty.gov/']]},
 {id:'state-updates',cat:2,img:'india.jpg',title:['Where to follow updates from Andhra Pradesh and Telangana','ఆంధ్రప్రదేశ్, తెలంగాణ తాజా సమాచారం ఎక్కడ చూడాలి?'],summary:['Two state portals to keep handy for public notices and government updates.','ప్రభుత్వ ప్రకటనల కోసం ఉపయోగపడే రెండు రాష్ట్ర పోర్టళ్లు.'],why:['Readers in the U.S. can check official notices and share the original links with family back home.','అమెరికాలోని పాఠకులు అధికారిక ప్రకటనల లింకులను స్వదేశంలోని కుటుంబ సభ్యులతో పంచుకోవచ్చు.'],sources:[['Andhra Pradesh government','https://www.ap.gov.in/'],['Telangana government','https://www.telangana.gov.in/']]}
];
const defaults = {lang:'en',metro:'Northern Virginia',topics:[0,1,2]};
function restore(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
let prefs=restore('edition-prefs',defaults), saved=restore('edition-saved',[]), drafts=restore('edition-drafts',{});
let filter='all', queue=[], chapter=0, speech, speed=1;
const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
const t=label=>prefs.lang==='te' ? te[label]??label : label;
const localized=pair=>pair[prefs.lang==='te'?1:0];
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const visibleStories=()=>stories.filter(s=>s.cat!==1||prefs.metro==='Northern Virginia');
function render(){
 document.documentElement.lang=prefs.lang;
 $('account').href=prefs.lang==='te'?'/login?lang=te':'/login';
 document.querySelectorAll('[data-t]').forEach(el=>el.textContent=t(el.dataset.t));
 $('metro').textContent=prefs.metro;
 $('language').textContent=prefs.lang==='te'?'తెలుగు / English':'English / తెలుగు';
 $('nav').innerHTML=['Top Stories',...topics].map((label,i)=>'<button data-filter="'+(i-1)+'" class="'+((i===0?filter==='all':filter===i-1)?'active':'')+'">'+t(label)+'</button>').join('');
 const list=filter==='saved'?stories.filter(s=>saved.includes(s.id)):visibleStories().filter(s=>filter==='all'||s.cat===filter);
 $('feed-title').textContent=filter==='all'?t('Top Stories'):filter==='saved'?t('Saved'):t(topics[filter]);
 $('feed').classList.toggle('single',list.length===1);
 $('feed').innerHTML=list.map(s=>'<article class="story"><a href="#'+s.id+'" aria-label="'+esc(localized(s.title))+'"><img src="'+s.img+'" alt=""></a><div><p class="eyebrow">'+t(topics[s.cat])+'</p><h3><a href="#'+s.id+'">'+esc(localized(s.title))+'</a></h3><p class="summary">'+esc(localized(s.summary))+'</p></div><button class="bookmark" data-save="'+s.id+'" aria-label="Save story" aria-pressed="'+saved.includes(s.id)+'">'+(saved.includes(s.id)?'♥':'♡')+'</button></article>').join('')||'<p>'+(filter==='saved'?'Saved stories will appear here.':'Local coverage is available for Northern Virginia in this demo.')+'</p>';
}
function open(html){$('panel').innerHTML=html;if(!$('dialog').open)$('dialog').showModal()}
function storyRoute(){
 const s=stories.find(item=>'#'+item.id===location.hash);
 if(!s)return;
 open('<article><p class="eyebrow">'+t(topics[s.cat])+' · DEMO</p><h2>'+esc(localized(s.title))+'</h2><img src="'+s.img+'" alt=""><p>'+esc(localized(s.summary))+'</p><h3>'+t('Why it matters')+'</h3><p>'+esc(localized(s.why))+'</p><h3>'+t('Sources')+'</h3><ul>'+s.sources.map(([label,url])=>'<li><a href="'+url+'" target="_blank" rel="noopener">'+esc(label)+'</a></li>').join('')+'</ul></article>');
}
function preferences(){
 open('<h2>'+t('Personalize')+'</h2><form id="preferences"><label>Language <select name="lang"><option value="en">English</option><option value="te">తెలుగు</option></select></label><label>US edition <select name="metro"><option>Northern Virginia</option><option>National</option></select></label><fieldset><legend>Topics</legend>'+topics.map((label,i)=>'<label><input type="checkbox" name="topic" value="'+i+'" '+(prefs.topics.includes(i)?'checked':'')+'> '+t(label)+'</label>').join('')+'</fieldset><button class="primary">Save preferences</button></form>');
 const form=$('preferences');form.elements.lang.value=prefs.lang;form.elements.metro.value=prefs.metro;
 form.onsubmit=event=>{event.preventDefault();const data=new FormData(form);const selected=data.getAll('topic').map(Number);if(!selected.length){form.querySelector('fieldset').insertAdjacentHTML('beforeend',form.querySelector('[role=alert]')?'':'<p role="alert">Choose at least one topic.</p>');return}prefs={lang:data.get('lang'),metro:data.get('metro'),topics:selected};save('edition-prefs',prefs);resetPlayer();filter='all';render();$('dialog').close()};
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
 $('player').innerHTML=queue.length?'<div role="status">'+esc(localized(queue[chapter].title))+'</div><button data-audio="play">Play chapter</button><button data-audio="pause">Pause / resume</button><button data-audio="next" '+(chapter+1>=queue.length?'disabled':'')+'>Next chapter</button><button data-audio="speed">'+speed+'×</button><details><summary>Transcript</summary><ol>'+queue.map(s=>'<li><a href="#'+s.id+'">'+esc(localized(s.title))+'</a><p>'+esc(localized(s.summary)+' '+localized(s.why))+'</p></li>').join('')+'</ol></details><div id="audio-note" role="status"></div>':'<p>No matching sample stories. Update your topics or edition.</p>';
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
 open('<h2>Editorial desk</h2><p><a class="primary account-action" href="/editorial'+(prefs.lang==='te'?'?lang=te':'')+'">Open AI drafting desk</a></p><p>Review sample drafts and their sources. Review changes are saved in this browser.</p>'+stories.map(s=>'<section class="draft"><p class="eyebrow">'+esc(drafts[s.id]?.status??'Needs review')+'</p><h3>'+esc(s.title[0])+'</h3><p>'+s.sources.map(([label,url])=>'<a href="'+url+'" target="_blank" rel="noopener">'+esc(label)+'</a>').join(' · ')+'</p><label>Draft summary<textarea id="draft-'+s.id+'">'+esc(drafts[s.id]?.text??s.summary[0])+'</textarea></label><button class="primary" data-review="'+s.id+'">Approve sample</button></section>').join(''));
}
document.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.dataset.filter!==undefined){filter=Number(b.dataset.filter);if(filter===-1)filter='all';render()}
 if(b.dataset.save){const id=b.dataset.save;saved=saved.includes(id)?saved.filter(item=>item!==id):[...saved,id];save('edition-saved',saved);render();document.querySelector('[data-save="'+id+'"]')?.focus()}
 if(b.dataset.review){const id=b.dataset.review;drafts[id]={text:$('draft-'+id).value,status:'Approved'};save('edition-drafts',drafts);desk()}
 if(b.dataset.audio==='play')speak();
 if(b.dataset.audio==='pause'&&window.speechSynthesis){const synth=window.speechSynthesis;if(synth.paused)synth.resume();else synth.pause()}
 if(b.dataset.audio==='next'&&chapter+1<queue.length){chapter++;paintPlayer();speak()}
 if(b.dataset.audio==='speed'){speed=speed===1?1.25:speed===1.25?1.5:1;paintPlayer();speak()}
});
$('saved').onclick=()=>{filter=filter==='saved'?'all':'saved';render()};
$('language').onclick=()=>{prefs.lang=prefs.lang==='en'?'te':'en';save('edition-prefs',prefs);resetPlayer();render()};
$('edition').onclick=$('prefs').onclick=preferences;
$('play').onclick=player;
$('desk').onclick=desk;
$('close').onclick=()=>$('dialog').close();
$('dialog').addEventListener('close',()=>{if(stories.some(s=>'#'+s.id===location.hash))history.replaceState(null,'',location.pathname+location.search)});
addEventListener('hashchange',()=>{if(location.hash)storyRoute();else if($('dialog').open)$('dialog').close()});
$('wave').innerHTML=[12,21,15,35,49,77,59,33,64,102,137,88,54,81,40,61,52,30,39,22,14,21,10].map(h=>'<i style="height:'+h+'px"></i>').join('');
render();storyRoute();
