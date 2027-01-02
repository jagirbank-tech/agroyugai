/* Government support: open calls of the farmer's district, lasting schemes, a ready application letter; and spoken commands for the whole app. */
{
const A=window.AGRO,{$,esc,dev,asc,icon,speak,toast,S,save,MN,link,strip}=A,{place,dOpts,server,sorry,rp}=A.x,DIST=window.DIST;
const plain=s=>String(s).replace(/[ँंः‍‌\s]/g,'').replace(/[िी]/g,'ि').replace(/[ुू]/g,'ु'),tel=p=>'tel:'+String(p).replace(/[^\d+]/g,'');
const on=v=>!!A.site()&&A.site().settings.features[v]!==false,say=n=>`${MN[Math.floor(n/100)%100-1]} ${dev(n%100)}`;
const QN=/[?？]|(^|\s)(कहिले|कसरी|कहाँ|कहां|कति|कुन|किन|के|कसलाई)(\s|$)/;
/* The farmer really told us where: a saved place, or a filled-in farm. */
const known=()=>!!(S.loc?.n||A.loc()),dist=()=>place().d;
const setD=n=>{const d=DIST.find(d=>d[0]===n);if(d){S.loc={n,d:n,lat:d[1],lon:d[2]};save()}};
const find=w=>{const p=plain(strip(w));return p.length>2&&DIST.find(d=>{const k=plain(d[0]);return k===p||p.length>3&&(k.startsWith(p)||p.startsWith(k.slice(0,Math.max(4,k.length-1))))})?.[0]};
A.x.find=find;A.x.setD=setD;A.x.known=known;
const CACHE={};async function grants(d){const c=CACHE[d];if(c&&Date.now()-c.got<6e5)return c;let r;try{r=await fetch('/api/grants?d='+encodeURIComponent(d))}catch{throw Error('इन्टरनेट जोडिएको छैन।')}const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'जानकारी आएन।');j.got=Date.now();return CACHE[d]=j}
const mine=(j,d)=>j.rows.filter(x=>x.d.includes(d)),all0=j=>j.rows.filter(x=>!x.d.length);
const due=x=>x.due?`म्याद ${say(x.due)}सम्म${x.left<1?', आज वा भोलि सकिन्छ':''}`:'म्याद लेखिएको छैन, फोन गरेर सोध्नुहोस्';
let wide=false;
const card=(x,i)=>`<div class="gr"><h3>${esc(x.title)}</h3><p><span class="due${x.left!=null&&x.left<5?' soon':''}">${due(x)}</span><br><span class="note">${x.d.length?esc(x.d.join(', ')):'नेपालभरि'}, सूचना निस्केको ${say(x.issued)}</span></p><div class="row"><a class="btn" href="${link(x.file||x.page)}" target="_blank" rel="noopener">सरकारी सूचना हेर्नुहोस्</a><button class="btn line" data-nv="${i}">निवेदन बनाउनुहोस्</button></div></div>`;
const scheme=s=>`<details class="sch" id="sc-${esc(s.id)}"><summary>${esc(s.name)}</summary><p>${esc(s.about)}</p>${s.steps?.length?`<ol>${s.steps.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}<div class="row">${s.href&&s.btn?`<a class="btn" href="${link(s.href)}" target="_blank" rel="noopener">${esc(s.btn)}</a>`:''}${s.href2&&s.btn2?`<a class="btn line" href="${link(s.href2)}" target="_blank" rel="noopener">${esc(s.btn2)}</a>`:''}${s.phone?`<a class="btn line" href="${tel(s.phone)}">${icon('tel')}${dev(esc(s.phone))}</a>`:''}<button class="btn line" data-read="${esc([s.name,s.about,...(s.steps||[])].join('। '))}">${icon('spk')}सुन्नुहोस्</button></div>${s.source?`<p class="note src" style="margin-top:12px">स्रोत: ${s.srcHref?`<a href="${link(s.srcHref)}" target="_blank" rel="noopener">${esc(s.source)}</a>`:esc(s.source)}</p>`:''}</details>`;
let NOW=null,want='';
A.open.anudan=async()=>{const box=$('abox');if(!await server(box))return;const d=dist(),pick=`<div class="pick"><label class="sr" for="ad">जिल्ला</label><select id="ad">${dOpts(d)}</select><button class="btn gold" id="as">${icon('spk')}सुन्नुहोस्</button></div>`;
 box.innerHTML=pick+'<p>सूचना ल्याउँदैछु…</p>';const bind=()=>{$('ad').onchange=e=>{setD(e.target.value);wide=false;A.open.anudan()}};bind();
 let j;try{j=await grants(d)}catch(e){return sorry(box,e,A.open.anudan)}if(dist()!==d||!$('ad'))return;
 const L=[...mine(j,d),...all0(j)],O=j.rows.filter(x=>!L.includes(x)),o=j.office;NOW={j,d,L:[...L,...O]};
 box.innerHTML=pick+`<h2 style="font-size:26px">${esc(d)}मा निवेदन खुला${L.length?`: ${dev(L.length)}`:''}</h2>${L.map((x,i)=>card(x,i)).join('')||`<p style="margin:8px 0 14px">${!j.at||o&&!o.read?`${esc(d)} हेर्ने कार्यालयको सूचना अहिले पढ्न सकिएन। तल फोन गरेर वा वेबसाइटमा हेर्नुहोस्।`:`${esc(d)} हेर्ने कार्यालयको वेबसाइटमा अहिले खुला निवेदन भेटिएन। नयाँ सूचना आउनेबित्तिकै यहाँ देखिन्छ।`}</p>`}
 ${o?`<div class="pc"><div><h3>जिल्लाको कृषि कार्यक्रम कार्यालय</h3><p class="note">राष्ट्रिय कृषि आधुनिकीकरण कार्यक्रम, ${esc(o.d.join(' र '))}</p></div><div class="row">${o.phone?`<a class="sm g" href="${tel(o.phone)}" data-call>${icon('tel')}${dev(esc(o.phone))}</a>`:''}${o.url?`<a class="sm" href="${link(o.url)}" target="_blank" rel="noopener">वेबसाइट</a>`:''}</div></div>`:''}
 ${O.length?`<p style="margin:18px 0"><button class="btn line" id="aw">${wide?'अरू जिल्लाका लुकाउनुहोस्':`अरू जिल्लामा खुला ${dev(O.length)} हेर्नुहोस्`}</button></p>${wide?O.map((x,i)=>card(x,L.length+i)).join(''):''}`:''}
 <h2 class="sec" style="font-size:26px">सधैँ काम लाग्ने सरकारी सहायता</h2>${j.schemes.map(scheme).join('')}
 <p class="note src">खुला निवेदन: <a href="https://namp.gov.np/" target="_blank" rel="noopener">राष्ट्रिय कृषि आधुनिकीकरण कार्यक्रम</a> र जिल्ला कार्यालयका वेबसाइटबाट${j.at?`, ${ago(j.at)}`:''}। योग्यता र कागजपत्र सूचनामै हेर्नुहोस्। निवेदन स्वीकार गर्ने काम सरकारी कार्यालयको हो, यो एपको होइन। आफ्नो पालिकाको कृषि शाखाका कार्यक्रम यहाँ छैनन्, त्यहाँ पनि सोध्नुहोस्।</p>`;
 bind();$('as').onclick=e=>speak(text(j,d,4),e.currentTarget);if($('aw'))$('aw').onclick=()=>{wide=!wide;A.open.anudan()};
 if(want){const n=$('sc-'+want);want='';if(n){n.open=true;n.scrollIntoView({block:'start'})}}};
const ago=t=>{const h=Math.floor((Date.now()-t)/36e5);return h<1?'भर्खरै हेरिएको':h<24?dev(h)+' घण्टाअघि हेरिएको':dev(Math.floor(h/24))+' दिनअघि हेरिएको'};
function text(j,d,n){const L=[...mine(j,d),...all0(j)];return L.length?`${d}मा अहिले ${dev(L.length)} वटा निवेदन खुला छ। ${L.slice(0,n).map(x=>`${x.title.replace(/[।\s]+$/,'')}, ${x.due?'म्याद '+say(x.due)+'सम्म':'म्याद लेखिएको छैन'}`).join('। ')}। ${j.office&&!j.office.read?`${d}कै कार्यालयको सूचना भने पढ्न सकिएन${j.office.phone?', '+dev(j.office.phone)+' मा सोध्नुहोस्':''}। `:''}निवेदन दिन किसान सूचीकरण नम्बर चाहिन्छ।`:!j.at||j.office&&!j.office.read?`${d}को कार्यालयको सूचना अहिले पढ्न सकिएन।${j.office?.phone?' '+dev(j.office.phone)+' मा फोन गरेर सोध्नुहोस्।':''}`:`${d}मा अहिले खुला निवेदन भेटिएन। किसान सूचीकरण नम्बर भने अहिले नै लिएर राख्नुहोस्, नयाँ अनुदानमा त्यही चाहिन्छ।`}

/* ---------- application letter: made on the phone, nothing is sent to us ---------- */
function letter(x){const F=A.sampleFarm()?{}:S.farm,me=S.me||{},D=$('rq'),t=NOW.j.today,o=x.d.length?`श्री कार्यक्रम कार्यान्वयन एकाइ, ${x.d[0]}`:'श्री कार्यक्रम व्यवस्थापन एकाइ, खुमलटार, ललितपुर',blank='........................';
 D.innerHTML=`<form class="f" id="nv"><h2 id="rqt" style="font-size:26px">निवेदन</h2><p class="note">सूचनामा कार्यालयकै फारम भए त्यही भर्नुहोस्। खाली ठाउँ भरेर सही गर्नुहोस्। यो लेख हामीकहाँ आउँदैन।</p><label for="nx">निवेदनको लेख<textarea id="nx"></textarea></label><div class="row"><button class="btn" type="button" id="n1">कपी गर्नुहोस्</button><button class="btn line" type="button" id="n2">पठाउनुहोस्</button><button class="btn line" type="button" id="n3">छाप्नुहोस्</button><button class="btn line" type="button" data-cl>बन्द</button></div></form>`;
 $('nx').value=`मिति: ${dev(Math.floor(t/1e4))} ${say(t)}\n\n${o}\n\nविषय: ${x.title.replace(/\s*सू?चना[।\s]*$/,'').replace(/\s*(सम्बन्धी|सम्बन्धि)$/,'')} सम्बन्धमा।\n\nमहोदय,\n\nतहाँ कार्यालयबाट ${dev(Math.floor(x.issued/1e4))} ${say(x.issued)} मा प्रकाशित सूचनाअनुसार कार्यक्रममा सहभागी हुन यो निवेदन पेश गरेको छु। मेरो विवरण तल छ।\n\nनाम: ${F.fn||me.name||blank}\nठेगाना: ${F.fa||me.district||blank}\nफोन: ${me.phone?dev(me.phone):blank}\nकिसान सूचीकरण नम्बर: ${blank}\nजग्गा: ${+F.fl>0?dev(F.fl)+' '+F.fu:blank}\nमुख्य बाली वा पशु: ${F.fc||blank}\nके कामका लागि सहयोग चाहिएको: ${blank}\n\nसूचनामा मागिएका कागजपत्र यसैसाथ राखेको छु। आवश्यक प्रक्रिया अघि बढाइदिनुहुन अनुरोध गर्दछु।\n\nनिवेदक\n\nसही: ${blank}\nनाम: ${F.fn||me.name||blank}`;
 const v=()=>$('nx').value;$('n1').onclick=async()=>{try{await navigator.clipboard.writeText(v())}catch{$('nx').select();document.execCommand('copy')}toast('कपी भयो')};
 $('n2').onclick=()=>navigator.share?navigator.share({text:v()}).catch(()=>{}):window.open('https://wa.me/?text='+encodeURIComponent(v()),'_blank','noopener');
 $('n3').onclick=()=>{const p=document.createElement('div');p.id='pr';p.textContent=v();document.body.append(p);document.body.classList.add('pl');D.close();print();document.body.classList.remove('pl');p.remove()};
 D.showModal();$('nx').setSelectionRange(0,0);$('nx').scrollTop=0;$('n1').focus()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-nv]');if(b&&NOW)letter(NOW.L[+b.dataset.nv])});

/* ---------- spoken commands ---------- */
const PG=[['anudan',/^(अनुदान|सहुलियत)/,'सरकारी अनुदान'],['mausam',/^मौसम/,'मौसम'],['ledger',/^(लेजर|खाता|बहीखाता|हिसाब)/,'लेजर'],['kinbech',/^(किनबेच|किनमेल)/,'किनबेच'],['bazar',/^(बजार|भाउ)/,'बजार भाउ'],['doctor',/^(डाक्टर|डक्टर)/,'कृषि डाक्टर'],['saman',/^(सामान|एग्रोभेट)/,'कृषि सामान'],['yojana',/^योजना/,'योजना'],['rog',/^(रोग|फोटो|क्यामेरा)/,'रोग पहिचान'],['farm',/^(फार्म|फाराम|प्रोफाइल)/,'मेरो फार्म'],['sabai',/^(सबै|मेनु|सेवा)/,'सबै सेवा'],['home',/^(होम|होमपेज|गृहपृष्ठ|सुरु)/,'सुरुको पाना']];
const DO=/^(खोल|खोल्नु|खोल्नुस्?|खोल्नुहोस्|खोलि?देऊ|खोलि?देउ|खोलि?दिनु(स्?|होस्)?|खोल्दे|जाऊ|जाउ|जाउँ|लैजाऊ|लैजाउ)$/,SHOW=/^(देखाऊ|देखाउ|देखाउनु(स्?|होस्)?)$/;
const CROP=['धान','मकै','गहुँ','कोदो','फापर','जौ','तोरी','आलु','गोलभेँडा','गोलभेडा','काउली','बन्दा','प्याज','लसुन','अदुवा','बेसार','अलैँची','अलैंची','खुर्सानी','काँक्रो','भन्टा','मुला','साग','सुन्तला','कागती','स्याउ','केरा','आँप','किवी','कफी','चिया','उखु','मसुरो','भटमास','च्याउ','मौरी','माछा','गाई','भैंसी','भैँसी','बाख्रा','कुखुरा','बंगुर'];
const NUM={'एक':1,'दुई':2,'तीन':3,'चार':4,'पाँच':5,'छ':6,'सात':7,'आठ':8,'नौ':9,'दश':10,'दस':10,'बाह्र':12,'पन्ध्र':15,'बीस':20,'बिस':20,'पच्चीस':25,'तीस':30,'पचास':50,'आधा':.5,'डेढ':1.5,'अढाई':2.5};
const isQ=(T,t)=>QN.test(t)||T.includes('?')||T.some(w=>/^(लगाउने|गर्ने|पाइन्छ|हुन्छ|मिल्छ)$/.test(w));
/* "मेरो पाँच रोपनी जग्गा छ, झापामा धान लगाउँछु" fills the farm profile. */
function farm(T,t){if(T.length>28||isQ(T,t)||!T.some(w=>/^(मेरो|मसँग|मसंग|मैले|म|हाम्रो|हामीसँग)$/.test(w))||T.some(w=>/^(बेच|किन|भाडा|रु$|रुपैयाँ|हजार|लाख|तिर)/.test(w)))return;
 const o={},u=T.findIndex(w=>/^(रोपनी|रोपनि|कठ्ठा|कट्ठा|बिघा|विघा)/.test(w)),n=u>0?NUM[T[u-1]]||+T[u-1]||0:0;
 if(u>0&&n>0&&n<5000){o.fl=n;o.fu=/^रोप/.test(T[u])?'रोपनी':/^क/.test(T[u])?'कठ्ठा':'बिघा'}
 if(u<0&&!T.some(w=>/^(फार्म|घर|ठाउँ|जिल्ला|खेती|नाम)/.test(w)))return;
 const d=T.map(find).find(Boolean);if(d)o.fa=d;
 const c=[...new Set(CROP.filter(c=>T.some(w=>plain(strip(w))===plain(c))))];if(c.length)o.fc=c.join(', ');
 const i=T.findIndex(w=>/^नाम$/.test(w));if(i>=0){const k=T.slice(i+1).findIndex(w=>/^(हो|रहेको|\|)$/.test(w)),N=T.slice(i+1,k<0?i+3:i+1+k).slice(0,3).join(' ');if(N)o.fn=N}
 if(!Object.keys(o).length)return;
 const old={...S.farm},loc=S.loc;if(A.sampleFarm())S.farm={fn:'',fa:'',fl:0,fu:'रोपनी',fs:'थाहा छैन',fw:'',fc:''};Object.assign(S.farm,o);if(d)setD(d);save();A.refresh();
 toast('मेरो फार्ममा राखियो','फिर्ता ल्याउनुहोस्',()=>{S.farm=old;S.loc=loc;save();A.refresh()});
 return{t:`हस हजुर, मेरो फार्ममा राखेँ: ${[o.fn,o.fa,o.fl&&dev(o.fl)+' '+o.fu,o.fc].filter(Boolean).join(', ')}। अब सल्लाह यही हेरेर दिन्छु।`,link:['मेरो फार्म','#farm']}}
const ask0=A.ask;A.ask=async(T,t)=>{
 if(T.length<5&&T.some(w=>/^(फेरि|दोहोर्\S*)$/.test(w))&&(T.length<2||T.some(w=>/^(भन|सुना)/.test(w)))){const m=A.chat().filter(x=>x.r==='a').at(-1);if(m)return{t:m.t,link:m.link}}
 if(!A.site())return ask0(T,t);
 const W=T.filter(w=>w!=='|');
 if(W.length<6&&!QN.test(t)){const v=W.some(w=>DO.test(w)),p=(v||W.length<4&&W.some(w=>SHOW.test(w)))&&PG.find(p=>W.some(w=>p[1].test(w)));
  if(p&&(p[0]==='home'||on(p[0]))&&(v||!/^(ledger|bazar|mausam|anudan)$/.test(p[0])||W.some(w=>/^लेजर/.test(w)))){setTimeout(()=>A.go(p[0]),60);return{t:`हस, ${p[2]} खोलेँ।`,link:[p[2],'#'+p[0]]}}}
 const f=on('farm')&&farm(T,t);if(f)return f;
 if(on('anudan')&&W.length<12&&navigator.onLine&&!A.amounts(T).length){const hit=W.some(w=>/^(अनुदान|सब्सिडी)/.test(w)),d=W.map(find).find(Boolean);
  if(hit||/सूचीकरण|सुचीकरण|सूचिकरण|सुचिकरण|ब[िी]मा|कर्जा|ऋण|किसान कार्ड|परिचय\s?पत्र/.test(t))try{const P=plain(t),j=await grants(d||dist()),s=j.schemes.find(s=>(s.match||[]).some(m=>P.includes(plain(m))));
   /* A loan question that is not about getting one, or a longer one about a scheme, goes to the AI, which gets the same facts. */
   if(s&&(W.length<8)&&(s.id!=='karja'||/सहुलियत|सस्तो|कृषि|पाइन्छ|पाउ|लिन/.test(t))){want=s.id;return{t:`${s.about}${s.steps?.[0]?' पहिलो काम: '+s.steps[0]:''}`,link:[s.name,'#anudan']}}
   if(hit&&!s){if(d)setD(d);if(!d&&!known())return{t:'तपाईं कुन जिल्लाको हो? “झापामा के अनुदान छ” भनेर सोध्नुस् न।',link:['जिल्ला छान्नुहोस्','#anudan']};if(W.length<8)return{t:text(j,d||dist(),2),link:['निवेदन र फारम','#anudan']}}}catch{}}
 return ask0(T,t)};

/* The round microphone on every page that has none of its own. */
const fm=$('fm'),mics=['home','sahayak','kinbech'];const show=()=>{const v=document.querySelector('.view:not([hidden])')?.id.slice(2);fm.hidden=!v||mics.includes(v)||!on('sahayak')};
addEventListener('hashchange',()=>setTimeout(show));A.live.then(()=>setTimeout(show));show();
if(location.hash==='#anudan')A.open.anudan();
}
