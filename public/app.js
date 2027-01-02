{
const $=i=>document.getElementById(i), all=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ND='०१२३४५६७८९', dev=s=>String(s).replace(/\d/g,d=>ND[d]), asc=s=>String(s).replace(/[०-९]/g,d=>ND.indexOf(d));
const num=n=>dev(Math.round(n).toLocaleString('en-IN')), rs=n=>(n<0?'−':'')+'रु. '+num(Math.abs(n));
const icon=n=>`<svg class="i" aria-hidden="true"><use href="#${n}"/></svg>`;

/* ---------- Bikram Sambat calendar ---------- */
const BS={2080:[31,32,31,32,31,30,30,30,29,29,30,30],2081:[31,32,31,32,31,30,30,30,29,30,29,31],2082:[31,31,32,31,31,31,30,29,30,29,30,30],2083:[31,31,32,31,31,31,30,29,30,29,30,30],2084:[31,31,32,31,31,30,30,30,29,30,30,30],2085:[31,32,31,32,30,31,30,30,29,30,30,30],2086:[30,32,31,32,31,30,30,30,29,30,30,30],2087:[31,31,32,31,31,31,30,30,29,30,30,30],2088:[30,31,32,32,30,31,30,30,29,30,30,30],2089:[30,32,31,32,31,30,30,30,29,30,30,30]};
const MN=['वैशाख','जेठ','असार','साउन','भदौ','असोज','कात्तिक','मंसिर','पुस','माघ','फागुन','चैत'];
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const day=(o=0)=>{const d=new Date();return iso(new Date(d.getFullYear(),d.getMonth(),d.getDate()+o))};
const serial=s=>{const [y,m,d]=s.split('-').map(Number);return Math.round((Date.UTC(y,m-1,d)-Date.UTC(2023,3,14))/864e5)};
function bs(s){let n=serial(s);if(n>=0)for(const y in BS)for(let m=0;m<12;m++){if(n<BS[y][m])return{y:+y,m,d:n+1};n-=BS[y][m]}const [y,m,d]=s.split('-').map(Number);return{y:y+57,m:(m+8)%12,d}}
const key=s=>{const b=bs(s);return b.y*12+b.m}, kname=k=>MN[k%12]+' '+dev(Math.floor(k/12)), bdate=s=>{const b=bs(s);return dev(b.d)+' '+MN[b.m]};

/* ---------- state ---------- */
const CATS={in:['तरकारी बिक्री','अन्न बिक्री','फलफूल बिक्री','पशुपन्छी','अन्य आम्दानी'],ex:['बिउ','मल','विषादी','ज्याला','औजार','दाना','ढुवानी','अन्य खर्च']};
let CROPS=[['बेमौसमी गोलभेँडा (टनेल)','१ रोपनी',1,40000,18000,200000,2],['कन्ये च्याउ','१ टनेल, आधा रोपनी',.5,70000,45000,150000,2],['दुधालु गाई','२ वटा, आधा रोपनी',.5,42000,32000,350000,1],['लोकल कुखुरा','२०० वटा, चौथाइ रोपनी',.25,50000,38000,200000,0],['साग र धनियाँ','१ रोपनी',1,12000,6000,10000,1],['फर्सी','१ रोपनी',1,9000,4000,8000,0],['मकै','१ रोपनी',1,5000,3000,5000,0]];
function seed(){const L=[];let id=1;const a=(o,t,c,n,v)=>L.push({id:'s'+id++,d:day(o),t,c,n,a:v});
 a(0,'in',CATS.in[0],'साग',2400);a(0,'ex','ढुवानी','बजार ढुवानी',600);
 const b=bs(day());let start=1-b.d;
 for(let k=0;k<6;k++){const f=[1,.94,1.08,.82,.7,.76][k];
  for(const [dd,t,c,n,v] of [[2,'ex','बिउ','तरकारीको बिउ',2200],[4,'in',CATS.in[0],'साग',5200],[6,'ex','मल','कम्पोस्ट र युरिया',5000],[9,'in',CATS.in[0],'फर्सी',15000],[12,'ex','ज्याला','गोडमेल, २ जना',4000],[13,'in',CATS.in[1],'मकै',20000],[20,'in',CATS.in[0],'साग',4800],[23,'ex','औजार','पाइप मर्मत',1500]]){const o=start+dd-1;if(o<0)a(o,t,c,n,Math.round(v*f/100)*100)}
  const p=bs(day(start-1));start-=BS[p.y]?BS[p.y][p.m]:30}
 return L}
const fresh=()=>({led:seed(),farm:{fn:'हरि प्रसाद अधिकारी',fa:'पनौती, काभ्रेपलाञ्चोक',fl:5,fu:'रोपनी',fs:'दोमट',fw:'बाह्रै महिना सिँचाइ',fc:'साग, फर्सी, मकै'},plan:{goal:500000,land:5,cash:600000,c:CROPS.map(c=>[c[6],c[3],c[4],c[5]])},wait:[]});
let S=fresh();try{const o=JSON.parse(localStorage.agroyug1);if(o&&o.led)S={...S,...o}}catch{}
const save=()=>{try{localStorage.agroyug1=JSON.stringify(S)}catch{}window.AGRO?.saved?.()};
/* The example farmer and the example ledger are only for show: they are never given to the AI or to an account. */
const sampleFarm=()=>S.farm.fn==='हरि प्रसाद अधिकारी'&&S.farm.fa==='पनौती, काभ्रेपलाञ्चोक',sampleLed=()=>S.led.some(e=>/^s/.test(e.id));
let chat=[],busy=false,curMon=null,plate=null;
const sum=(L,t)=>L.reduce((s,e)=>s+(e.t===t?e.a:0),0);
const inMon=k=>S.led.filter(e=>key(e.d)===k);
const ropani=()=>S.farm.fl*({'रोपनी':1,'कठ्ठा':.6657,'बिघा':13.313}[S.farm.fu]||1);

let tt;function toast(t,label,fn){const b=$('toast');b.textContent=t;if(label){const x=document.createElement('button');x.textContent=label;x.onclick=()=>{b.hidden=true;fn()};b.append(x)}b.hidden=false;clearTimeout(tt);tt=setTimeout(()=>b.hidden=true,label?7000:4000)}

/* ---------- Nepali sentence to ledger entries ---------- */
const W={'एक':1,'दुई':2,'तीन':3,'चार':4,'पाँच':5,'पांच':5,'छ':6,'सात':7,'आठ':8,'नौ':9,'दश':10,'दस':10,'एघार':11,'बाह्र':12,'तेह्र':13,'चौध':14,'पन्ध्र':15,'सोह्र':16,'सत्र':17,'अठार':18,'उन्नाइस':19,'बीस':20,'बिस':20,'पच्चीस':25,'पच्चिस':25,'तीस':30,'पैंतीस':35,'चालीस':40,'चालिस':40,'पैंतालीस':45,'पचास':50,'साठी':60,'सत्तरी':70,'असी':80,'नब्बे':90,'डेढ':1.5,'अढाई':2.5};
const MUL={'सय':100,'हजार':1e3,'लाख':1e5,'करोड':1e7};
const MONEY=/^(रुपैयाँ|रुपैयां|रुपियाँ|रूपैयाँ|रुपया|रुपये|रुपए|रुपैया|रु)$/;
const strip=w=>/^ब[िी]मा$/.test(w)?w:w.replace(/(को|मा|का|की|ले|लाई)$/,'');
const INV=/^(बेच|बिक|आम्दानी|कमाए|कमाएँ|पाए|पाएँ|आयो)/, EXV=/^(किन|कीन|खरिद|खरीद|खर्च|तिर|दिए|दिएँ|लाग्यो|हाल)/;
const ASK=/^(कसरी|कति|के|किन|कुन|कहिले|कहाँ|चाहन्छु|चाहिन्छ|सक्छु|बेच्दैछु|कस्तो|होला|मिल्छ)$/;
const toks=s=>asc(s.normalize('NFD').replace(/\u093c/g,'')).replace(/(\d),(?=\d)/g,'$1').replace(/रु\.?\s*(?=\d)/g,'रु ').replace(/(\d)(?=[ऀ-ॣ])/g,'$1 ').replace(/[।,;?!“”"'’‘]/g,m=>m==='?'?' ? ':m==='।'||m===','||m===';'?' | ':' ').replace(/\.(?!\d)/g,' ').split(/\s+/).filter(Boolean);
function amounts(T){const out=[];for(let i=0;i<T.length;){
  let j=i,tot=0,ok=false,half=0,money=T[i-1]&&MONEY.test(T[i-1]);
  for(;;){let k=j;half=0;if(/^साढे|^साढ/.test(T[k]||'')){half=.5;k++}
    const w=T[k]||'',b=strip(w);let v=/^\d+(\.\d+)?$/.test(w)?+w:W[w]??W[b];
    if(v==null){if(!ok&&MUL[b]&&!half){tot+=MUL[b];ok=true;j=k+1;money=true}break}
    const nx=strip(T[k+1]||'');
    if(MUL[nx]){tot+=(v+half)*MUL[nx];ok=true;money=true;j=k+2;if(/(को|मा)$/.test(T[k+1]))break;continue}
    if(/^\d/.test(w)){const n2=T[k+1]||'',tag=MONEY.test(strip(n2))||n2==='को'||n2==='मा';if(tag||money&&(!ok||v>=100&&v<1000)){tot+=v;ok=true;money=true;j=k+1}}
    break}
  if(ok&&money){while(T[j]&&(MONEY.test(strip(T[j]))||T[j]==='को'||T[j]==='मा'))j++;out.push({v:tot,i,j});i=j}else i++}
 return out}
const catOf=(t,n)=>t==='ex'?(/बिउ|बीउ|बिरुवा|बेर्ना/.test(n)?'बिउ':/मल|युरिया|कम्पोस्ट|डिएपी/.test(n)?'मल':/विषादी|औषधि/.test(n)?'विषादी':/ज्याला|खेताला|मजदुर|कामदार/.test(n)?'ज्याला':/दाना|घाँस|चोकर/.test(n)?'दाना':/भाडा|ढुवानी|गाडी/.test(n)?'ढुवानी':/कोदाल|पाइप|औजार|मेसिन|टनेल|प्लास्टिक/.test(n)?'औजार':'अन्य खर्च')
 :(/दूध|अण्डा|कुखुरा|बाख्रा|खसी|गाई|भैंसी|घिउ|माछा/.test(n)?CATS.in[3]:/धान|मकै|गहुँ|कोदो|चामल|दाल|तोरी/.test(n)?CATS.in[1]:/स्याउ|सुन्तला|केरा|आँप|फलफूल|कागती|किवी|मेवा/.test(n)?CATS.in[2]:/साग|फर्सी|आलु|गोलभेँडा|गोलभेंडा|टमाटर|काउली|बन्दा|मुला|तरकारी|काँक्रो|सिमी|च्याउ|प्याज|लसुन|धनियाँ|खुर्सानी/.test(n)?CATS.in[0]:CATS.in[4]);
const DROP=/^(आज|हिजो|अस्ति|मैले|हामीले|को|का|की|अनि|तर|चाहिँ|गरेँ|गरें|गरे|भयो|थियो|जम्मा|जति|\||मात्र|पनि|बजारमा)$/;
/* "गाई बेच्ने राखिदेऊ ७० हजार" is a wish to sell, not money that has come in. */
const selling=t=>/(बेच्ने|बेच्नु|बेच्न|बेच्छ|बेचिदि|बेचिदे|बेचिदे|बिक्रीमा|बिक्री\s?गर्(ने|नु|न|छ))/.test(t)&&!/(बेचेँ|बेचें|बेचे(\s|$|को)|बेच्य|बेचिय|बेचिसक|बिक्य|आयो|पाएँ|पाएं|पाए(\s|$)|कमाए)/.test(t);
function parse(text){const T=toks(text);if(selling(text)||T.includes('?')||T.some(w=>ASK.test(w)))return[];
 const A=amounts(T);if(!A.length)return[];
 const off=w=>w==='हिजो'?-1:w==='अस्ति'?-2:w==='आज'?0:null;let o=0,s=0;const out=[];
 for(let i=0;i<=T.length;i++){const w=T[i]||'';const t=INV.test(w)?'in':EXV.test(w)?'ex':null;
  if(!t)continue;
  const a=A.filter(x=>x.i>=s&&x.i<i);let e=i+1;while(T[e]&&(INV.test(T[e])||EXV.test(T[e])||/^(गर|भयो)/.test(T[e])))e++;
  let late=null;if(!a.length){late=A.find(x=>x.i>=s&&x.i<=i+3&&x.i>i);if(!late)continue;e=late.j;while(T[e]&&/^(कमाए|कमाएँ|पाए|पाएँ|गरेँ|आयो|खर्च|तिर|भयो)/.test(T[e]))e++}
  for(let k=s;k<i;k++){const q=off(T[k]);if(q!=null)o=q}
  const L=late?[late]:a;
  L.forEach((x,n)=>{const clean=(p,q)=>T.slice(p,q).filter(w=>!DROP.test(w)&&!INV.test(w)&&!EXV.test(w)&&!MONEY.test(w)).join(' ').replace(/^(र )+|( र)+$|^र$/g,'').replace(/(ब[िी])?(को|मा)$/,(m,b)=>b?m:'').trim();
   let nm=late?clean(s,i):clean(x.j,n+1<L.length?L[n+1].i:i)||clean(s,x.i);
   if(!nm)nm=t==='in'?'बिक्री':'खर्च';const c=catOf(t,nm);out.push({d:day(o),t,c,n:dev(nm),a:x.v})});
  s=e;i=e-1}
 return out}
const push=E=>{track('entry');const N=E.map((e,i)=>({...e,id:'e'+Date.now().toString(36)+i}));S.led.unshift(...N);save();draw();return N.map(e=>e.id)};
const remove=id=>{const i=S.led.findIndex(e=>e.id===id);if(i<0)return;const [e]=S.led.splice(i,1);S.del=[...(S.del||[]),id].slice(-800);save();draw();toast('मेटियो: '+e.n+', '+rs(e.a),'फिर्ता ल्याउनुहोस्',()=>{S.led.splice(i,0,e);S.del=(S.del||[]).filter(x=>x!==id);save();draw()})};
const confirmText=E=>'हस हजुर, '+E.map(e=>`${e.d===day()?'आज':bdate(e.d)}को ${rs(e.a)} ${e.n} ${e.t==='in'?'आम्दानी':'खर्च'}मा`).join(' र ')+' टिपिदिएँ।';
function summary(k){const L=inMon(k),i=sum(L,'in'),x=sum(L,'ex');return `${kname(k)}: कुल आम्दानी ${rs(i)}, कुल खर्च ${rs(x)}, खुद ${i>=x?'नाफा':'नोक्सान'} ${rs(Math.abs(i-x))}।`}

/* ---------- AI, speech ---------- */
let SITE=null;
const use=n=>window.claude?.use?window.claude.use(n).catch(()=>null):Promise.resolve(null);
const live=!window.claude&&/^https?:$/.test(location.protocol)?fetch('/api/site').then(r=>r.ok?r.json():null).catch(()=>null):Promise.resolve(null);
const post=(p,b)=>fetch('/api/'+p,{method:'POST',headers:{'content-type':'application/json','x-agro':'1'},body:JSON.stringify(b),keepalive:JSON.stringify(b).length<6e4});
const aiP=use('sample').then(s=>s||live.then(x=>x?.ai?.on?serverAI:null)),ttsP=use('tts');let tts=null;ttsP.then(t=>tts=t);
const ai=()=>Promise.race([aiP,new Promise(r=>setTimeout(r,9000,null))]);
/* On the live site the same call goes to our own server, which holds the AI key. */
async function serverAI(prompt,o={}){let image;if(o.images?.[0])image=await new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.onerror=no;f.readAsDataURL(o.images[0])});
 const add=o.tools?.find(t=>t.name==='add_entry');const r=await post('ai',{prompt,image,crop:o.crop,q:serverAI.q,prev:serverAI.prev,loc:window.AGRO?.loc?.(),tools:!!add}),j=await r.json().catch(()=>({}));if(!r.ok)throw{code:/^(rate_limited|login|login_more)$/.test(j.error)?j.error:'none'};
 let n=0;for(const c of add?j.calls||[]:[])try{await add.execute(c);n++}catch{}
 return{src:j.src,papers:j.papers,text:j.text||(n?'हस हजुर, लेजरमा टिपिदिएँ।':'')}}
serverAI.limits=async()=>({images:true});
const sid=(()=>{try{return sessionStorage.agro_sid||=Math.random().toString(36).slice(2,14)}catch{return'x'}})();
const track=(event,view,detail)=>{if(SITE)post('track',{sid,event,view,detail}).catch(()=>{})};
const farmText=()=>{const f=S.farm,F=sampleFarm()?'किसानले फार्मको विवरण अझै भरेको छैन। नाम, ठाउँ वा जग्गा अनुमान नगर':[['किसान',f.fn],['ठेगाना',f.fa],['जग्गा',+f.fl>0?f.fl+' '+f.fu:''],['माटो',f.fs==='थाहा छैन'?'':f.fs],['पानी',f.fw],['बाली',f.fc]].filter(x=>x[1]).map(x=>x.join(': ')).join('; ');return `${F}. आजको मिति: ${bdate(day())} ${dev(bs(day()).y)}. ${sampleLed()?'':summary(key(day()))}`};
const RULE='तिमी "एग्रो युग एआई" हौ, नेपाली किसानको कृषि र पशु सल्लाहकार। पहिलो वाक्यमै सोधेको कुराको सीधा जवाफ देऊ: "कति" सोधे संख्या, "कहिले" सोधे महिना, "के गर्ने" सोधे काम। अभिवादन, नाम र भूमिका नदोहोर्‍याऊ। नेपालको गाउँघरमा बोलिने मौलिक नेपालीमा बोल, चिनेको भाइ वा बहिनीले चौतारीमा बसेर सम्झाएजस्तो: साना वाक्य, आदरले "हजुर", र ठाउँ मिलेमा "है", "नि", "चाहिँ", "अलिकति" जस्ता शब्द (एउटा जवाफमा एक वा दुई ठाउँ मात्र)। किताबी, सरकारी, हिन्दी वा अङ्ग्रेजीबाट उल्था गरेजस्तो भाषा नबोल: "सिँचाइ गर्नुहोस्" होइन "पानी लगाउनुस्", "प्रयोग गर्नुहोस्" होइन "हाल्नुस्", "बिरुवा रोपण गर्नुहोस्" होइन "बिरुवा सार्नुस्"। किसानको लिङ्ग, उमेर र नाता अनुमान नगर। सादा पाठमा (markdown बिना) छोटो जवाफ देऊ (८० शब्दभन्दा कम)। रोग वा समस्या सोधेमा मात्र: सम्भावित एक वा दुई कारण कसरी छुट्याउने, र घरमै गर्न मिल्ने दुई वा तीन वटा ठोस काम भन। "प्राविधिकलाई सोध्नुहोस्" मात्र भनेर नटार, र सोधिएको नभई विषादीको कुरा नउठाऊ। अघिल्लो कुराकानीसँग जोडेर बुझ। जवाफ फेरिने जरुरी विवरण छैन भने मात्र अन्त्यमा एउटा प्रश्न सोध। भाउ, नाफा र उत्पादन अनुमान हो भनी भन, पक्का नभएको कुरा नबनाऊ। असम्भव लक्ष्यलाई सम्भव नभन। विषादीको मात्रा पक्का नभए लेबल हेर्न भन।';
/* ---------- speaking the answer ----------
   Order: Claude's voice (inside Claude), our own Nepali bahini or bhai from the server,
   then, when the server or the network is not there, the phone's Nepali voice and its Hindi voice. */
const UA=navigator.userAgent,ANDROID=/Android/i.test(UA),IOS=/iPhone|iPad|iPod/.test(UA)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),SAFARI=IOS||(/Safari/.test(UA)&&!/Chrome|Chromium|Android|Edg/.test(UA));
const SYN=window.speechSynthesis,player=new Audio();let voices=[],turn=0,speaking=null,primed=false;
const loadV=()=>voices=SYN?.getVoices()||[];if(SYN){loadV();SYN.addEventListener?.('voiceschanged',loadV)}
const SILENT=(()=>{const n=800,b=new DataView(new ArrayBuffer(44+n*2)),t=(i,x)=>[...x].forEach((c,j)=>b.setUint8(i+j,c.charCodeAt(0)));t(0,'RIFF');b.setUint32(4,36+n*2,true);t(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,16000,true);b.setUint16(32,2,true);b.setUint16(34,16,true);t(36,'data');b.setUint32(40,n*2,true);return'data:audio/wav;base64,'+btoa(String.fromCharCode(...new Uint8Array(b.buffer)))})();
player.setAttribute('playsinline','');
/* iPhone: a tap must start some sound, and every new tap renews the permission. The second way out (OUT) is used when the player is refused. */
let OUT=null,node=null;const session=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch{}};
function prime(tap){if(window.claude||primed&&!tap)return;if(tap&&navigator.userActivation&&!navigator.userActivation.isActive)return;primed=true;player.src=SILENT;player.play().catch(()=>{});
 if(IOS){try{OUT??=new(window.AudioContext||window.webkitAudioContext)();OUT.resume().catch(()=>{});const s=OUT.createBufferSource();s.buffer=OUT.createBuffer(1,1,22050);s.connect(OUT.destination);s.start()}catch{}if(SYN)try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;SYN.speak(u)}catch{}}}
/* Plays one recording to its end. Restarts when the phone pauses it by itself (that happens as the microphone closes), and never waits for ever. */
function playOne(blob,me){const u=URL.createObjectURL(blob);return new Promise(done=>{let tries=0,last=-1,still=0,dog;const end=v=>{clearInterval(dog);player.onended=player.onerror=player.onpause=null;URL.revokeObjectURL(u);done(v)},
  go=()=>player.play().catch(async()=>{if(me!==turn)return end(false);if(tries++<1)return setTimeout(go,300);end(await byContext(blob,me))});
  player.onended=()=>end(true);player.onerror=async()=>end(me===turn&&await byContext(blob,me));player.onpause=()=>{if(me!==turn)return end(false);if(!player.ended&&tries++<3)setTimeout(()=>{if(me===turn&&player.paused&&!player.ended)go()},250)};
  dog=setInterval(()=>{if(me!==turn)return end(false);if(player.currentTime===last&&!player.ended){if(++still>7)end(false)}else still=0;last=player.currentTime},700);player.src=u;go()})}
async function byContext(blob,me){if(!OUT)return false;try{if(OUT.state!=='running')await Promise.race([OUT.resume(),new Promise(r=>setTimeout(r,800))]);if(OUT.state!=='running')return false;const buf=await blob.arrayBuffer(),a=await new Promise((ok,no)=>OUT.decodeAudioData(buf,ok,no));if(me!==turn)return false;
  return await new Promise(r=>{node=OUT.createBufferSource();node.buffer=a;node.connect(OUT.destination);node.onended=()=>r(me===turn);node.start()})}catch{return false}}
function pieces(t,max){const L=[''];for(const x of (t.match(/[^।?!\n]*[।?!\n]|[^।?!\n]+$/g)||[])){if((L.at(-1)+x).length>max&&L.at(-1))L.push('');for(let i=0;i<x.length;i+=max){if(i)L.push('');L[L.length-1]+=x.slice(i,i+max)}}return L.map(x=>x.trim()).filter(Boolean)}
const spoken=t=>window.say?say(t):t,WHO=()=>S.who==='bhai'?'bhai':'bahini',heard=new Map();
/* One answer is one recording: the same voice from the first word to the last, and fewer requests from Google's daily allowance. */
async function byServer(P,me){const who=WHO(),get=x=>{const k=who+x;if(heard.has(k))return Promise.resolve(heard.get(k));return Promise.race([post('talk',{text:x,who}).then(r=>r.ok?r.blob():null),new Promise(r=>setTimeout(r,45000,null))]).then(b=>{if(b){heard.set(k,b);if(heard.size>12)heard.delete(heard.keys().next().value)}return b}).catch(()=>null)};if(!heard.has(who+P[0]))hear('आवाज तयार हुँदैछ…');let next=get(P[0]);
 for(let i=0;i<P.length;i++){const b=await next;if(!i&&$('hear').textContent==='आवाज तयार हुँदैछ…')hear('');if(me!==turn)return'cut';if(!b)return i?'done':'none';next=i+1<P.length?get(P[i+1]):null;
  session('playback');const ok=await playOne(b,me);if(me!==turn)return'cut';if(!ok){const btn=document.querySelector('#log .m.a:last-child [data-say]');btn?.classList.add('ping');hear('आवाज सुन्न “सुन्नुहोस्” थिच्नुहोस्।');return'mute'}}
 return'done'}
const byPhone=(P,v,me)=>new Promise(r=>{let i=0;const go=()=>{if(me!==turn)return r('cut');if(i>=P.length)return r('done');const u=new SpeechSynthesisUtterance(P[i++]);if(v)u.voice=v;u.lang=v?.lang||'ne-NP';u.rate=.95;u.onend=go;u.onerror=()=>r(me!==turn?'cut':'none');SYN.speak(u)};go()});
/* Resolves true when the whole answer was heard. */
const drawWho=()=>{$('who').hidden=!SITE?.ai.voice;document.querySelectorAll('[data-who]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.who===WHO()))};
async function speak(text,btn){const same=speaking&&speaking===btn;stopSpeak();if(same)return false;prime(!!btn);const me=++turn;speaking=btn||true;let r='none';
 const t=tts||await Promise.race([ttsP,new Promise(r=>setTimeout(r,1500,null))]);if(me!==turn)return false;
 if(t){const P=pieces(spoken(text),900);try{await t.speak(P.length>1?P.map(text=>({text})):P[0]);r='done'}catch(e){r=e?.code==='not_granted'?'none':'cut'}}
 else{const find=x=>voices.find(v=>x.test(v.lang));const ne=find(/^ne/i);
  if(SITE?.ai.voice&&navigator.onLine)r=await byServer(pieces(spoken(text),950),me);
  if(r==='none'&&ne)r=await byPhone(pieces(spoken(text),180),ne,me);
  if(r==='none'&&SYN&&(ANDROID||find(/^hi/i)))r=await byPhone(pieces(spoken(text),180),ne?null:find(/^hi/i),me)}
 if(me===turn){speaking=null;if(r==='none')toast('यो उपकरणमा नेपाली आवाज भेटिएन।')}return r==='done'}
function stopSpeak(){turn++;speaking=null;try{tts?.stop()}catch{}try{SYN?.cancel()}catch{}try{player.pause()}catch{}try{node?.stop()}catch{}node=null}

const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let rec=null;
/* ---------- the listening screen: one big button, the words, and help when the phone refuses ---------- */
const INAPP=/FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|TikTok|musical_ly|; wv\)/i.test(UA),store=(k,v)=>{try{if(v===undefined)return localStorage[k];localStorage[k]=v}catch{}};
const vo=(state,t='')=>{$('vo').hidden=!state;document.body.style.overflow=state?'hidden':'';if(!state)return;$('vo').dataset.s=state;$('vs').textContent={open:'माइक खुल्दैछ',listen:'सुन्दैछु, बोल्नुहोस्',write:'लेख्दैछु',help:'माइक चलेन'}[state];$('vt').textContent=t;$('vt').scrollTop=1e6;$('vh').innerHTML='';$('vd').textContent=state==='help'?'फेरि प्रयास गर्नुहोस्':'सकियो, पठाउनुहोस्';$('vd').hidden=state==='open'||state==='write'};
const hear=t=>{$('hear').textContent=t};
/* Another page can borrow the microphone: the words go to it instead of to the assistant. */
let sink=null;const give=t=>{const f=sink;sink=null;f?.(t)};
const asked=auto=>auto===true?chat.at(-1)?.t||'':'';
function noMic(t){vo('');if(sink){toast(t);return give('')}hear(t);if(!IOS&&!ANDROID)$('q').focus()}
function help(kind){const L=[];let go='';
 if(kind==='browser'||INAPP){L.push(INAPP?'Facebook, Messenger वा TikTok भित्र खोलेको पानामा माइक चल्दैन।':'यो ब्राउजरमा माइक चल्दैन।');
  if(ANDROID)go=`<a class="btn gold" href="intent://${location.host}/#Intent;scheme=https;package=com.android.chrome;end">Chrome मा खोल्नुहोस्</a>`;else L.push(IOS?'माथि वा तलको ••• थिचेर “Open in Safari” छान्नुहोस्।':'Chrome वा Safari मा खोल्नुहोस्।')}
 else if(IOS)L.push('Safari को ठेगाना पट्टीको छेउको चिन्ह थिच्नुहोस्।','“Website Settings” मा Microphone लाई Allow गर्नुहोस्।','Settings, General, Keyboard मा “Enable Dictation” खोल्नुहोस्।');
 else if(ANDROID)L.push('ठेगाना पट्टीको बायाँको चिन्ह थिच्नुहोस्।','Permissions मा Microphone लाई Allow गर्नुहोस्।','फोनको Settings, Apps, Chrome, Permissions मा पनि Microphone खुला हुनुपर्छ।');
 else L.push('ठेगाना पट्टीको छेउको चिन्ह थिचेर Microphone लाई Allow गर्नुहोस्।');
 vo('help');$('vh').innerHTML=(L.length>1&&!INAPP?`<ol>${L.map(x=>`<li>${x}</li>`).join('')}</ol>`:L.map(x=>`<p>${x}</p>`).join(''))+go}
/* Keeps listening through pauses: a session that the browser ends is restarted and its words are kept.
   Sends when the farmer presses the mic again, or after QUIET ms without a new word. */
const QUIET=4500,FIRST=12000,LONGEST=240000;
const FATAL=/not-allowed|service-not-allowed|audio-capture|network|language/;
/* Phones: record the sound the same way on Android and iPhone and let our server write it down.
   If that is off or fails, the phone's own recogniser is used, in Nepali or, where the phone has no Nepali, in Hindi.
   Long speech is sent in parts at pauses, so words appear while the farmer is still talking. */
const canRec=()=>!!(SITE?.ai.voice&&!recBad&&navigator.mediaDevices?.getUserMedia&&(window.AudioContext||window.webkitAudioContext));
let srBad=false,recBad=false,AC=null;const openAC=()=>{if(!canRec())return;AC??=new(window.AudioContext||window.webkitAudioContext)();if(AC.state!=='running')AC.resume().catch(()=>{})};
function wav(parts,rate){const n=parts.reduce((a,b)=>a+b.length,0),k=Math.max(1,rate/16000),m=Math.floor(n/k),all=new Float32Array(n);let o=0;for(const p of parts){all.set(p,o);o+=p.length}
 const b=new DataView(new ArrayBuffer(44+m*2)),t=(i,x)=>[...x].forEach((c,j)=>b.setUint8(i+j,c.charCodeAt(0))),R=Math.round(rate/k);t(0,'RIFF');b.setUint32(4,36+m*2,true);t(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,R,true);b.setUint32(28,R*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);t(36,'data');b.setUint32(40,m*2,true);
 for(let i=0;i<m;i++){const a=Math.floor(i*k),z=Math.max(a+1,Math.floor((i+1)*k));let v=0;for(let j=a;j<z;j++)v+=all[j]||0;b.setInt16(44+i*2,Math.max(-1,Math.min(1,v/(z-a)))*32767,true)}
 const u=new Uint8Array(b.buffer);let x='';for(let i=0;i<u.length;i+=32768)x+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(x)}
async function micRec(auto){const me=rec={finish(){me.over=true},cancel(){me.over=me.cut=true}};if(!sink)go('sahayak');hear('');vo('open');all('[data-mic]').forEach(b=>b.classList.add('on'));openAC();
 const end=(t,sent)=>{if(rec===me)rec=null;all('[data-mic]').forEach(b=>{b.classList.remove('on');b.style.removeProperty('--v')});$('vb').style.removeProperty('--v');if(sent)return;auto||me.cut?vo(''):noMic(t)};
 session('play-and-record');let st;try{st=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}catch(e){end('',true);if(auto){vo('');return}return/NotFound|NotReadable/.test(e.name)?noMic('माइक भेटिएन वा अर्को एपले चलाइरहेको छ।'):help('deny')}
 try{await AC.resume()}catch{}
 const src=AC.createMediaStreamSource(st),node=AC.createScriptProcessor(4096,1,1),texts=[],jobs=[];let buf=[],len=0,talk=false,ever=false,quiet=0,floor=.01,fail='';const t0=Date.now(),ms=4096/AC.sampleRate*1000;
 const line=()=>texts.filter(Boolean).join(' ').trim();
 const send=()=>{if(!talk){buf=buf.slice(-3);len=buf.length*ms;return}const i=texts.push('')-1,audio=wav(buf,AC.sampleRate);buf=[];len=0;talk=false;
  jobs.push(post('listen',{audio,sell:!!sink}).then(async r=>{const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error);texts[i]=j.text||'';if(rec===me&&!me.cut)vo($('vo').dataset.s,line())}).catch(e=>{fail=e.message==='rate_limited'?'rate':'net'}))};
 await new Promise(done=>{node.onaudioprocess=e=>{const d=e.inputBuffer.getChannelData(0);let v=0;for(let i=0;i<d.length;i+=4)v+=d[i]*d[i];v=Math.sqrt(v/(d.length/4));const loud=v>Math.max(.012,floor*3);if(!loud)floor=floor*.95+v*.05;
   buf.push(new Float32Array(d));len+=ms;all('[data-mic]').forEach(b=>b.style.setProperty('--v',Math.min(26,Math.round(v*180))+'px'));$('vb').style.setProperty('--v',Math.min(70,Math.round(v*480))+'px');
   if(loud){quiet=0;talk=ever=true}else quiet+=ms;if(!talk&&buf.length>6)send();
   if(talk&&((len>10000&&quiet>650)||len>40000))send();
   if(me.over||(ever?quiet>3200:Date.now()-t0>(auto?7000:FIRST))||Date.now()-t0>LONGEST)done()};
  src.connect(node);node.connect(AC.destination);setTimeout(function chk(){if(me.over)done();else if(rec===me)setTimeout(chk,150)},150);vo('listen',asked(auto))});
 node.onaudioprocess=null;src.disconnect();node.disconnect();st.getTracks().forEach(t=>t.stop());session('playback');if(me.cut)return end('');send();
 if(!ever)return end('आवाज सुनिएन। माइकको नजिकबाट फेरि बोल्नुहोस्।');
 all('[data-mic]').forEach(b=>b.classList.remove('on'));vo('write',line());await Promise.all(jobs);if(me.cut)return end('');const t=line();
 if(!t&&fail&&SR){recBad=true;end('',true);toast('अब फोनकै आवाज पहिचान चल्छ। फेरि बोल्नुहोस्।');return mic(auto)}
 if(!t){auto=false;return end(fail==='rate'?'आजको आवाजको सीमा सकियो। तल लेख्नुहोस्।':fail?'आवाज पठाउन सकिएन। इन्टरनेट जाँचेर फेरि बोल्नुहोस्।':'कुरा बुझिएन। अलि प्रस्ट गरी फेरि बोल्नुहोस्।')}
 end('',true);vo('');if(fail)toast('केही भाग छुटेको हुन सक्छ।');if(sink)return give(t);if(busy){$('q').value=t;hear('अघिल्लो जवाफ सकिएपछि पठाउनुहोस्।');return}hear('');ask(t,true)}
/* After a spoken answer that ends in a question, listen again by itself. */
async function talkBack(t){if(await speak(t)&&/[?？]\s*$/.test(t)&&!rec&&!document.hidden&&location.hash==='#sahayak')mic(true)}
function mic(auto){if(rec){rec.finish();return}stopSpeak();if(auto!==true){auto=false;prime(true);track('mic')}openAC();
 if(INAPP&&!SR&&!canRec()){help('browser');return}
 if(canRec()&&(IOS||ANDROID||SAFARI||!SR||srBad))return micRec(auto);
 if(!SR){if(!sink)go('sahayak');help('browser');return}
 const LANG=['ne-NP','hi-IN'];let li=+store('agro_lang')||0,kept='',now='',err='',over=false,cut=false,r=null,timer,fails=0;const t0=Date.now();
 const said=()=>(kept+' '+now).replace(/\s+/g,' ').trim();
 const wait=ms=>{clearTimeout(timer);timer=setTimeout(finish,ms)};
 const show=()=>vo('listen',said()||asked(auto));
 function close(){if(!rec)return;rec=null;vo('');if(cut){all('[data-mic]').forEach(b=>b.classList.remove('on'));clearTimeout(timer);return}clearTimeout(timer);all('[data-mic]').forEach(b=>b.classList.remove('on'));const t=said();
  if(t&&sink)give(t);else if(t&&busy){$('q').value=t;hear('अघिल्लो जवाफ सकिएपछि पठाउनुहोस्।')}else if(t){hear('');ask(t,true)}
  else if(canRec()&&err&&!/^not-allowed|audio-capture|no-speech|aborted/.test(err)){srBad=true;micRec(auto)}
  else if(auto)hear('');
  else if(/not-allowed|service/.test(err))help('deny');
  else noMic(/audio/.test(err)?'यहाँ माइक चलेन। माइकको अनुमति दिनुहोस् वा तल लेख्नुहोस्।':err==='network'?'आवाज बुझ्न इन्टरनेट चाहिन्छ। तल लेख्नुहोस्।':'आवाज सुनिएन। फेरि थिचेर बोल्नुहोस्।')}
 function finish(){if(over)return;over=true;clearTimeout(timer);vo('write',said());try{r.stop()}catch{}timer=setTimeout(close,1500)}
 function open(){r=new SR();r.lang=LANG[li];r.interimResults=true;r.continuous=!ANDROID&&!IOS;const at=Date.now();
  r.onresult=e=>{if(!rec)return;now=[...e.results].map(x=>x[0].transcript).join(' ');if(!over){show();wait(QUIET)}};
  r.onerror=e=>err=e.error;
  r.onend=()=>{if(!rec)return;if(!over&&li<1&&!said()&&/language|service/.test(err)){li=1;store('agro_lang',1);err=''}
   kept=said();now='';fails=Date.now()-at<400?fails+1:0;
   if(over||FATAL.test(err)||fails>4||Date.now()-t0>LONGEST)return close();
   setTimeout(()=>{if(!rec)return;if(over)return close();try{open()}catch{close()}},120)};
  r.start()}
 rec={finish,cancel(){cut=true;finish()}};
 try{open();all('[data-mic]').forEach(b=>b.classList.add('on'));show();wait(FIRST)}catch{rec=null;clearTimeout(timer);noMic('माइक सुरु भएन। तल लेख्नुहोस्।')}
 if(!sink)go('sahayak')}
const go=h=>{if(location.hash!=='#'+h)location.hash=h;else route()};

/* ---------- conversation ---------- */
function reply(m,voice){chat.push({r:'a',...m});drawChat();if(voice)talkBack(m.t)}
const lastE=()=>{for(let i=chat.length-1;i>=0;i--){const e=(chat[i].e||[]).filter(id=>S.led.some(x=>x.id===id));if(e.length)return e.at(-1)}return S.led[0]?.id};
async function ask(text,voice){text=text.trim();if(!text||busy)return;chat.push({r:'u',t:text});drawChat();track('ask');
 const T=toks(text);
 if(T.length<7&&T.some(w=>/^(डिलिट|डिलीट|मेटा|हटाऊ|हटाउ)/.test(w))){const e=S.led.find(x=>x.id===lastE());if(!e)return reply({t:'मेटाउने कारोबार छैन।'},voice);remove(e.id);return reply({t:`${e.n}, ${rs(e.a)} मेटाइयो।`},voice)}
 const long=T.length>22;
 if(T.length<10&&T.some(w=>/^(सच्या|सुधार)/.test(w))){const id=lastE(),e=S.led.find(x=>x.id===id),a=amounts(T)[0];if(e){if(a){e.a=a.v;save();draw();return reply({t:`हस, ${e.n} को रकम ${rs(a.v)} बनाइयो।`,e:[id]},voice)}reply({t:'के सच्याउने? रकम वा विवरण फेर्नुहोस्।',e:[id]},voice);return edit(id)}}
 const X=await window.AGRO?.ask(T,text);if(X)return reply(X,voice&&!X.quiet);
 const E=long&&navigator.onLine&&await ai()?[]:parse(text);if(E.length)return reply({t:confirmText(E),e:push(E)},voice);
 if(T.some(w=>/^(हिसाब|रिपोर्ट|नाफा)/.test(w))&&T.some(w=>/^(देखा|सुना|भन|कति|रिपोर्ट|हिसाब)/.test(w))&&!T.includes('कसरी')&&T.length<10){const k=key(day())-(T.some(w=>/^(गत|अघिल्लो|पोहोर)/.test(w))?1:0);return reply({t:summary(k),rep:k},voice)}
 if(!navigator.onLine){S.wait.push(text);save();return reply({t:'इन्टरनेट छैन। प्रश्न सुरक्षित राखियो, जडान आएपछि आफैं सोध्छु।'})}
 await askAI(voice,long)}
async function askAI(voice,long){busy=true;const m={r:'a',t:'सोच्दैछु…'};chat.push(m);drawChat();
 const s=await ai();
 try{if(!s)throw{code:'none'};
  [serverAI.prev,serverAI.q]=['',...chat.filter(x=>x.r==='u').map(x=>x.t)].slice(-2);
  const hist=chat.slice(-10,-1).map(x=>(x.r==='u'?'किसान: ':'सहायक: ')+x.t).join('\n');const ids=[];
  const r=await s(`${long?RULE.replace('छोटो जवाफ देऊ (८० शब्दभन्दा कम)','जवाफ देऊ (२५० शब्दभन्दा कम)')+' किसानले लामो कुरा भनेको छ: सबै प्रश्न र विवरण समेट, एउटै पनि नछुटाऊ। आवाज-पहिचानका साना गल्ती सन्दर्भबाट बुझ।':RULE}\nकिसानले भइसकेको बिक्री वा खर्च भनेमा मात्र add_entry चलाऊ; "बेच्दैछु" जस्तो नियमित विवरण वा प्रश्नमा नचलाऊ। रकम प्रस्ट नभए सोध।\nपशु बिरामी, गम्भीर रोग, विषादी लागेको, वा आफूलाई पक्का नभएको विषयमा सुरक्षित पहिलो काम भनेर जवाफको अन्त्यमा [डाक्टर] लेख।\n\nफार्म विवरण: ${farmText()}${window.AGRO?.ctx(chat.at(-2)?.t||'')||''}\n\nकुराकानी:\n${hist}\n\nअन्तिम कुराको जवाफ देऊ:`,{cache:false,onText:({text})=>{m.t=text;const n=$('log').lastElementChild?.querySelector('.tx');if(n)n.textContent=text},
   tools:[{name:'add_entry',description:'Record one completed farm sale or expense in the ledger',inputSchema:{type:'object',properties:{type:{type:'string',enum:['in','ex']},amount:{type:'number'},item:{type:'string',description:'Nepali item name'},days_ago:{type:'integer'}},required:['type','amount','item']},execute:async i=>{const a=+i.amount;if(!(a>0)||!['in','ex'].includes(i.type))throw new Error('bad entry');const n=String(i.item).slice(0,80);ids.push(...push([{d:day(-Math.max(0,Math.min(365,Math.round(i.days_ago||0)))),t:i.type,c:catOf(i.type,n),n,a}]));return{saved:true}}},
   {name:'month_report',description:'Income, expense and profit for the last 6 Nepali months',execute:async()=>[0,1,2,3,4,5].map(i=>summary(key(day())-i))}]});
  m.t=r.text.trim()||'जवाफ आएन। फेरि सोध्नुहोस्।';if(m.t.includes('[डाक्टर]')){m.doc=1;m.t=m.t.replace(/\s*\[डाक्टर\]\s*/g,' ').trim()}m.src=r.src;m.papers=r.papers;m.g=window.AGRO?.match(chat.at(-2)?.t||'').slice(0,2);if(ids.length)m.e=ids}
 catch(e){const last=chat.filter(x=>x.r==='u').at(-1)?.t||'';
  if(e?.code==='login'||e?.code==='login_more'){m.t=e.code==='login'?'सहायकलाई प्रश्न सोध्न Gmail बाट लगइन गर्नुहोस्। हिसाब टिप्ने काम भने लगइनबिनै चल्छ।':'लगइनबिनाको आजको प्रश्न सकियो। Gmail बाट लगइन गरे थप सोध्न मिल्छ, र तपाईंको हिसाब पनि सुरक्षित रहन्छ।';m.login=1}
  else if(/लाख|कमाउ/.test(last)){const p=calc();m.t=`अहिलेको योजनाले महिनामा करिब ${rs(p.profit)} खुद नाफा दिन्छ, लक्ष्यको ${num(p.pct)} प्रतिशत। योजना पानामा बाली र लगानी फेरेर हेर्नुहोस्।`;m.plan=1}
  else{m.t=e?.code==='rate_limited'?'अहिले धेरै प्रश्न भए। केही बेरपछि फेरि सोध्नुहोस्।':'एआई सल्लाह अहिले उपलब्ध छैन। बिक्री र खर्च टिप्ने काम भने चल्छ, जस्तै “आज २ हजारको साग बेचेँ”।';m.doc=1}}
 busy=false;drawChat();if(voice)talkBack(m.t)}
addEventListener('online',async()=>{const w=S.wait;S.wait=[];save();for(const t of w)await ask(t)});

const ent=id=>{const e=S.led.find(x=>x.id===id);return e?`<div class="ent"><span>${esc(e.n)}<br><small class="note">${esc(e.c)}, ${bdate(e.d)}</small></span><b class="${e.t}">${rs(e.a)}</b><button class="sm" data-ed="${esc(id)}">सच्याऊ</button><button class="sm del" data-rm="${esc(id)}">डिलिट</button></div>`:''};
function drawChat(){$('log').innerHTML=(chat.length?'':`<div class="m a">माइक थिचेर भन्नुहोस्, जस्तै “आज १० हजारको साग बेचेँ”। म लेजरमा टिप्छु। खेतीबारे जे पनि सोध्न सक्नुहुन्छ।</div>`)+chat.map((m,i)=>`<div class="m ${m.r}"><span class="tx">${esc(m.t)}</span>${(m.e||[]).map(ent).join('')}${m.r==='a'&&!(busy&&i===chat.length-1)?`<div class="act"><button class="sm" data-say="${i}">${icon('spk')}सुन्नुहोस्</button>${m.rep?`<button class="sm" data-rep="${m.rep}">ग्राफ हेर्नुहोस्</button>`:''}${m.plan?'<a class="sm" href="#yojana">योजना खोल्नुहोस्</a>':''}${m.link?`<a class="sm" href="${link(m.link[1])}">${esc(m.link[0])}</a>`:''}${m.login?`<button class="sm" data-login>${icon('user')}Gmail बाट लगइन</button>`:''}${m.src&&SITE?`<button class="sm" data-fb="${i},1"${m.fb!=null?' disabled':''}>${m.fb===1?'धन्यवाद':'ठीक छ'}</button><button class="sm" data-fb="${i},0"${m.fb!=null?' disabled':''}>${m.fb===0?'प्राविधिकले हेर्छन्':'जवाफ मिलेन'}</button>`:''}${m.doc&&SITE?`<button class="sm" data-doc="${i}">${icon('doc')}कृषि डाक्टरलाई सोध्नुहोस्</button>`:''}</div>${m.src?.length?`<small class="note" style="display:block;margin-top:8px">आधार: ${m.src.map(esc).join('; ')}</small>`:m.src&&!m.e?'<small class="note" style="display:block;margin-top:8px">एआईको सामान्य जानकारी, स्रोतसँग जाँचिएको छैन।</small>':''}${m.papers?.length?`<small class="note" style="display:block;margin-top:6px">सम्बन्धित अनुसन्धान (अङ्ग्रेजीमा): ${m.papers.filter(p=>/^https:\/\//.test(p.url)).map(p=>`<a href="${esc(p.url)}" target="_blank" rel="noopener" lang="en">${esc(p.title)}</a> (${dev(p.year||'')})`).join('; ')}</small>`:''}${window.AGRO?.goods(m.g)||''}`:''}</div>`).join('');
 if(chat.length)$('log').lastElementChild.scrollIntoView({block:'center'})}

/* ---------- ledger ---------- */
const trio=(a,b,c,l)=>[a,b,c].map((v,i)=>`<div>${l[i]}<b>${rs(v)}</b></div>`).join('');
function draw(){const t=S.led.filter(e=>e.d===day());all('[data-today]').forEach(n=>n.innerHTML=trio(sum(t,'in'),sum(t,'ex'),sum(S.led,'in')-sum(S.led,'ex'),['आजको आम्दानी','आजको खर्च','कुल बचत']));
 $('ctx').textContent=sampleFarm()?`आज ${bdate(day())}। राम्रो सल्लाहका लागि “मेरो फार्म” भर्नुहोस्।`:[S.farm.fn,S.farm.fa,dev(S.farm.fl)+' '+S.farm.fu].filter(Boolean).join(', ')+'। आज '+bdate(day())+'।';
 const now=key(day()),K=[...new Set([now,...S.led.map(e=>key(e.d))])].sort((a,b)=>b-a);if(!K.includes(curMon))curMon=now;
 $('mon').innerHTML=K.map(k=>`<option value="${k}"${k===curMon?' selected':''}>${kname(k)}</option>`).join('');
 const L=inMon(curMon),i=sum(L,'in'),x=sum(L,'ex');
 $('lt').textContent=!L.length?`${kname(curMon)}मा कारोबार छैन`:`${MN[curMon%12]}मा ${rs(Math.abs(i-x))} ${i>=x?'नाफा':'नोक्सान'}`;
 $('ls').textContent=S.led.some(e=>/^s/.test(e.id))?'नमुना लेजर। आफ्नो सुरु गर्न “मेरो फार्म” मा गएर खाली गर्नुहोस्।':'तपाईंको लेजर।';
 $('msum').innerHTML=trio(i,x,i-x,['कुल आम्दानी','कुल खर्च',i>=x?'खुद नाफा':'खुद नोक्सान']);
 const M=[0,1,2,3,4,5].map(n=>{const l=inMon(now-n);return[now-n,sum(l,'in'),sum(l,'ex')]}),mx=Math.max(1,...M.flatMap(m=>[m[1],m[2]]));
 const hb=(v,c,l)=>`<div class="hb ${c}"><i style="width:${v/mx*50}%"></i>${l} ${rs(v)}</div>`;
 $('chart').innerHTML=M.map(([k,a,b])=>`<div class="mon"><button data-mo="${k}">${MN[k%12]}</button><div>${hb(a,'','आम्दानी')}${hb(b,'e','खर्च')}</div></div>`).join('');
 const C={};L.forEach(e=>{if(e.t==='ex')C[e.c]=(C[e.c]||0)+e.a});const cs=Object.entries(C).sort((a,b)=>b[1]-a[1]);
 $('cats').innerHTML=cs.map(([c,v])=>`<div class="cat"><div><span>${esc(c)}</span><b>${rs(v)}</b></div><i style="width:${v/cs[0][1]*100}%"></i></div>`).join('')||'<p class="note">यो महिना खर्च टिपिएको छैन।</p>';
 list()}
function list(){const q=$('find').value.trim();const L=inMon(curMon).filter(e=>!q||(e.n+e.c).includes(q)).sort((a,b)=>b.d<a.d?-1:b.d>a.d?1:0);
 $('list').innerHTML=L.map(e=>`<div class="li"><span class="dt">${bdate(e.d)}</span><span>${esc(e.n)}<small>${esc(e.c)}</small></span><b class="${e.t}">${e.t==='in'?'+':'−'} ${rs(e.a)}</b><span class="row"><button class="sm" data-ed="${esc(e.id)}">सच्याऊ</button><button class="sm del" data-rm="${esc(e.id)}">डिलिट</button></span></div>`).join('')||`<p class="note">${q?'“'+esc(q)+'” भेटिएन।':'यो महिना केही टिपिएको छैन। माइक थिचेर पहिलो बिक्री भन्नुहोस्।'}</p>`}
let eid=null;const catOpts=c=>$('ec').innerHTML=CATS[$('et').value].map(x=>`<option${x===c?' selected':''}>${x}</option>`).join('');
function edit(id){eid=id;const e=S.led.find(x=>x.id===id)||{t:'in',a:'',n:'',d:day()};$('dt').textContent=id?'कारोबार सच्याउनुहोस्':'कारोबार थप्नुहोस्';$('et').value=e.t;catOpts(e.c);$('ea').value=e.a;$('en').value=e.n;$('ed').value=e.d;$('dlg').returnValue='';$('dlg').showModal()}
$('et').onchange=()=>catOpts();
$('dlg').onclose=()=>{if($('dlg').returnValue!=='ok')return;const v={t:$('et').value,a:+$('ea').value,n:$('en').value.trim(),c:$('ec').value,d:$('ed').value};if(!(v.a>0)||!v.d)return;if(eid){Object.assign(S.led.find(x=>x.id===eid),v);save();draw()}else push([v]);curMon=key(v.d);draw();drawChat();toast('सुरक्षित भयो')};
$('mon').onchange=e=>{curMon=+e.target.value;draw()};$('find').oninput=list;$('add').onclick=()=>edit(null);$('say').onclick=e=>speak(summary(curMon),e.currentTarget);

/* ---------- plan ---------- */
function calc(){const P=S.plan;let sale=0,cost=0,setup=0,land=0;const R=P.c.map(([n,s,c,u],i)=>{sale+=n*s;cost+=n*c;setup+=n*u;land+=n*CROPS[i][2];return{i,n,p:s-c,u}});const profit=sale-cost;return{R,sale,cost,setup,land,profit,pct:P.goal>0?profit/P.goal*100:0}}
function drawPlan(){const P=S.plan,p=calc(),over=p.land>P.land;
 $('gl').innerHTML=`<div class="big">${p.pct>=100?'यो मिश्रणले लक्ष्य पुग्छ':p.profit<=0?'यो मिश्रणमा नाफा छैन':`यो मिश्रणले लक्ष्यको ${num(p.pct)}% पुग्छ`}</div><div class="tr"><i style="width:${Math.max(0,Math.min(100,p.pct))}%"></i></div><p>${p.pct>=100?'':`लक्ष्य पुग्न महिनामा अझै ${rs(P.goal-p.profit)} नाफा चाहिन्छ। `}${over?`जग्गा ${dev(+(p.land-P.land).toFixed(2))} रोपनी नपुग्ने भयो, घटाउनुहोस् वा भाडामा लिनुहोस्।`:`जग्गा ${dev(+p.land.toFixed(2))} रोपनी प्रयोग भयो, ${dev(+(P.land-p.land).toFixed(2))} बाँकी।`}${p.setup>P.cash?` सुरु लगानी ${rs(p.setup-P.cash)} अपुग छ।`:''}</p><div class="kv"><span>महिनाको बिक्री<b>${rs(p.sale)}</b></span><span>महिनाको खर्च<b>${rs(p.cost)}</b></span><span>खुद नाफा<b>${rs(p.profit)}</b></span><span>सुरु लगानी<b>${rs(p.setup)}</b></span><span>लगानी उठ्ने<b>${p.profit>0&&p.setup?num(Math.ceil(p.setup/p.profit))+' महिना':'—'}</b></span></div>`;
 p.R.forEach(r=>{$('n'+r.i).textContent=dev(r.n);$('p'+r.i).textContent=rs(r.n*r.p)});
 let cs=0,cp=0;const A=p.R.filter(r=>r.n).sort((a,b)=>(a.p>0?a.u/a.p:1e9)-(b.p>0?b.u/b.p:1e9));
 $('steps').innerHTML=A.map(r=>{cs+=r.n*r.u;cp+=r.n*r.p;return`<li><b>${esc(CROPS[r.i][0])} × ${dev(r.n)}</b><br>लगानी ${rs(r.n*r.u)} थप्दा महिनाको नाफा ${rs(r.n*r.p)}${r.p>0?`, करिब ${num(Math.ceil(r.u/r.p))} महिनामा उठ्छ`:''}।<br><span class="note">यहाँसम्म जम्मा लगानी ${rs(cs)}, नाफा ${rs(cp)}${cs>P.cash?'। यहाँ हातको रकम सकिन्छ, नाफा जम्मा गरेर वा ऋण बुझेर मात्र थप्नुहोस्':''}</span></li>`}).join('')||'<li>माथिबाट कम्तीमा एउटा काम थप्नुहोस्।</li>'}
function planForm(){$('goal').value=S.plan.goal;$('pland').value=S.plan.land;$('cash').value=S.plan.cash;
 $('crops').innerHTML=CROPS.map((c,i)=>`<div class="cr"><div><b>${esc(c[0])}</b><small>एक एकाइ: ${esc(c[1])}</small></div><div class="st"><button data-st="${i},-1" aria-label="${esc(c[0])} घटाउनुहोस्">−</button><b id="n${i}"></b><button data-st="${i},1" aria-label="${esc(c[0])} थप्नुहोस्">+</button></div>${['बिक्री/महिना','खर्च/महिना','सुरु लगानी'].map((l,j)=>`<label for="c${i}${j}">${l}<input id="c${i}${j}" type="number" min="0" step="500" data-c="${i},${j+1}" value="${S.plan.c[i][j+1]}"></label>`).join('')}<div class="pf"><small>नाफा/महिना</small><b id="p${i}"></b></div></div>`).join('');drawPlan()}
for(const [id,k] of [['goal','goal'],['pland','land'],['cash','cash']])$(id).oninput=e=>{S.plan[k]=Math.max(0,+e.target.value||0);save();drawPlan()};
$('crops').oninput=e=>{const c=e.target.dataset.c;if(c){const [i,j]=c.split(',');S.plan.c[i][j]=Math.max(0,+e.target.value||0);save();drawPlan()}};
$('pai').onclick=async e=>{const b=e.currentTarget,o=$('pa'),p=calc();b.disabled=true;o.hidden=false;o.textContent='योजना हेर्दैछु…';
 const s=await ai();serverAI.prev='';serverAI.q=p.R.filter(r=>r.n).map(r=>CROPS[r.i][0]).join(' ');try{if(!s)throw 0;const r=await s(`${RULE.replace('१२०','२५०')}\nफार्म: ${farmText()}\nलक्ष्य: महिनामा रु ${S.plan.goal} खुद नाफा। जग्गा ${S.plan.land} रोपनी, हातमा रु ${S.plan.cash}।\nकिसानको योजना (मूल्य किसानकै अनुमान): ${p.R.filter(r=>r.n).map(r=>`${CROPS[r.i][0]} x${r.n}, नाफा/एकाइ ${r.p}, लगानी/एकाइ ${r.u}`).join('; ')}। जम्मा नाफा ${p.profit}, लगानी ${p.setup}, जग्गा ${p.land}।\nयो ठाउँको हावापानी र बजारका आधारमा: के ठीक छ, सबैभन्दा ठूलो जोखिम के हो, पहिलो ३ महिनामा के गर्ने, र लक्ष्य नपुगे यथार्थ लक्ष्य कति राख्ने, भन।`,{onText:({text})=>o.textContent=text});o.textContent=r.text}
 catch{o.textContent='एआई सल्लाह अहिले उपलब्ध छैन। माथिको हिसाब भने पूरा चल्छ।'}b.disabled=false};

/* ---------- diagnosis ---------- */
const LEAF='<svg class="pic" viewBox="0 0 300 260" width="300" role="img" aria-label="दाग लागेको नमुना पात"><rect width="300" height="260" rx="10" fill="#fff0b8"/><path d="M150 230C60 200 50 100 150 20c100 80 90 180 0 210z" fill="#38954a"/><path d="M150 230c90-30 100-130 0-210z" fill="#1f7a3d"/><path d="M150 250V40M150 180l-46-36M150 180l46-36M150 130l-42-36M150 130l42-36" stroke="#b5d57d" stroke-width="4" fill="none"/><g fill="#6b4218" stroke="#c9d58a" stroke-width="3"><path d="M84 142q18-18 36 0 6 26-16 30-26-6-20-30z"/><path d="M178 82q22-12 32 10 0 24-22 22-18-12-10-32z"/><circle cx="196" cy="172" r="13"/></g></svg>';
const EMPTY=`${icon('cam')}<b>फोटो खिच्नुहोस् वा छान्नुहोस्</b><span class="note">पात, फल, डाँठ, किरा वा माटो</span>`;
const CANNED={name:'गोलभेँडाको डढुवा (Late blight)',sure:'मध्यम',signs:['पातमा पानीले भिजेजस्तो खैरो दाग','दागको किनार हल्का हरियो','चिसो र ओसिलो मौसममा छिटो फैलिने'],organic:['रोगी पात टिपेर बारीबाहिर नष्ट गर्नुहोस्, मलमा नराख्नुहोस्','पानी पातमा होइन, फेदमा दिनुहोस्','बोटबीच हावा खेल्ने ठाउँ राख्नुहोस्'],chemical:['मेन्कोजेब ७५% डब्लुपी, रोग फैलिनुअघि बचाउका लागि। मात्रा र छर्ने अन्तर बट्टाको लेबलअनुसार मात्र','छिटो फैलिए अर्को समूहको ढुसीनाशकबारे कृषि प्राविधिकलाई सोध्नुहोस्'],shop:'मेन्कोजेब ७५% डब्लुपी'};
const ul=a=>`<ul>${(Array.isArray(a)?a:[a]).filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`;let dtext='';
function result(d,sm){dtext=`सम्भावित समस्या: ${d.name}। घरेलु उपाय: ${[].concat(d.organic||[]).join('। ')}। रासायनिक: ${[].concat(d.chemical||[]).join('। ')}। विषादी छर्नुअघि लेबल पढ्नुहोस् र कृषि प्राविधिकलाई सोध्नुहोस्।`;
 $('res').innerHTML=`<h2>${esc(d.name)}</h2><p>कति पक्का: <b>${esc(d.sure)}</b>${sm?'। यो नमुना पातको तयारी नतिजा हो।':''}</p><div class="row" style="margin-top:12px"><button class="btn gold" id="ds">${icon('spk')}सुन्नुहोस्</button></div><h3>देखिएका लक्षण</h3>${ul(d.signs)}<h3>पहिले घरेलु र जैविक उपाय</h3>${ul(d.organic)}<h3>रासायनिक उपचार</h3>${ul(d.chemical)}${d.shop?`<h3>एग्रोभेटमा सोध्ने नाम</h3><p>${esc(d.shop)}</p>`:''}<p class="warn">फोटोबाट गरिएको पहिचान गलत हुन सक्छ। विषादी किन्नुअघि कृषि प्राविधिकलाई देखाउनुहोस्। छर्दा मास्क र पन्जा लगाउनुहोस्, र लेबलमा लेखिएको दिन नपुगी फसल नटिप्नुहोस्।</p>`;
 $('ds').onclick=e=>speak(dtext,e.currentTarget);if(!sm)window.AGRO?.after(d,$('res'),plate,$('crop').value);else $('res').insertAdjacentHTML('beforeend',window.AGRO?.goods(AGRO.match('ढुसी '+dtext).slice(0,2))||'')}
$('photo').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const b=await createImageBitmap(f),k=Math.min(1,1200/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);plate=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));track('photo');const i=new Image();i.alt='छानिएको फोटो';i.src=URL.createObjectURL(plate);$('drop').replaceChildren(i);$('res').innerHTML='<p>फोटो तयार छ। “रोग जाँच्नुहोस्” थिच्नुहोस्।</p>'}catch{toast('यो फोटो खुलेन। JPG वा PNG छान्नुहोस्।')}};
$('smp').onclick=()=>{plate=null;$('photo').value='';$('drop').innerHTML=LEAF;$('crop').value='गोलभेँडा';result(CANNED,true)};
$('chk').onclick=async e=>{if(!plate){toast('पहिले फोटो छान्नुहोस्।');return}const b=e.currentTarget;b.disabled=true;$('res').innerHTML='<p>फोटो हेर्दैछु…</p>';const s=await ai();
 try{if(!s||!(await s.limits()).images)throw{code:'none'};serverAI.prev='';serverAI.q=$('crop').value+' रोग';const r=await s(`नेपाली किसानको बालीको फोटो हेर। बाली: ${$('crop').value||'नभनिएको'}। ठाउँ: ${sampleFarm()?'नभनिएको':S.farm.fa}। रोग, किरा वा पोषणको समस्या पहिचान गर। फोटो बाली वा माटोको होइन भने वा प्रस्ट छैन भने name मा त्यही भन र उपचार खाली राख। रासायनिक उपचारमा सक्रिय तत्त्वको नाम देऊ; मात्रा प्रचलित लेबल दर पक्का थाहा भए मात्र, "लेबलअनुसार" सहित। नेपालमा प्रतिबन्धित वा अति विषालु विषादी नभन। JSON मात्र फर्काऊ, सबै नेपालीमा: {"name":"","sure":"उच्च|मध्यम|कम","signs":[""],"organic":[""],"chemical":[""],"shop":""}`,{images:[plate],crop:$('crop').value});
  result(JSON.parse(r.text.slice(r.text.indexOf('{'),r.text.lastIndexOf('}')+1)))}
 catch(x){$('res').innerHTML=`<p>${/^login/.test(x?.code)?'फोटो जाँच्न Gmail बाट लगइन गर्नुहोस्। <button class="btn" data-login style="margin:10px 0">Gmail बाट लगइन</button><br>':x?.code==='rate_limited'?'आजको सीमा सकियो। भोलि फेरि प्रयास गर्नुहोस्।':x?.code==='none'?'यहाँ फोटो जाँच्ने एआई उपलब्ध छैन।':'फोटो जाँच्न सकिएन। फेरि प्रयास गर्नुहोस्।'} नतिजा कस्तो आउँछ हेर्न “नमुना हेर्नुहोस्” थिच्नुहोस्।</p>`;window.AGRO?.after(null,$('res'),plate,$('crop').value)}b.disabled=false};

/* ---------- farm profile ---------- */
const FF=['fn','fa','fl','fu','fs','fw','fc'];
const conv=()=>{const u=$('fu').value,r=(+$('fl').value||0)*({'रोपनी':1,'कठ्ठा':.6657,'बिघा':13.313}[u]),f=x=>dev(+x.toFixed(2));$('conv').textContent=`बराबर: ${f(r)} रोपनी, ${f(r/.6657)} कठ्ठा, ${f(r/13.313)} बिघा`};
const farmForm=()=>{FF.forEach(i=>$(i).value=S.farm[i]);conv()};$('fl').oninput=$('fu').onchange=conv;
$('ff').onsubmit=e=>{e.preventDefault();FF.forEach(i=>S.farm[i]=i==='fl'?Math.max(0,+$(i).value||0):$(i).value.trim());S.plan.land=+ropani().toFixed(2);save();draw();planForm();toast('प्रोफाइल सुरक्षित भयो')};
$('wipe').onclick=()=>{const o=S.led,d=S.del||[];S.led=[];S.del=[...d,...o.map(e=>e.id)].slice(-800);save();draw();toast('लेजर खाली भयो','फिर्ता ल्याउनुहोस्',()=>{S.led=o;S.del=d;save();draw()})};

/* ---------- landing, routing ---------- */
let PK=['आज १० हजारको साग बेचेँ','आज ५ हजारको बिउ र मल किनेँ','हिजो ज्यालामा डेढ हजार तिरेँ'];
function pick(i){if(!$('picks')||!PK[i])return;$('picks').innerHTML=PK.map((p,j)=>`<button data-pk="${j}" aria-pressed="${i===j}">${esc(p)}</button>`).join('');const e=parse(PK[i])[0];$('slipq').textContent=PK[i];$('slipd').innerHTML=!e?'':[['मिति',bdate(e.d)],['प्रकार',e.t==='in'?'आम्दानी':'खर्च'],['वर्ग',e.c],['विवरण',e.n],['रकम',rs(e.a)]].map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}
const egs=L=>$('egs').innerHTML=L.map(x=>`<button data-eg>${esc(x)}</button>`).join('');egs(['आज १० हजारको साग बेचेँ','आज ५ हजारको बिउ र मल किनेँ','मेरो यो महिनाको हिसाब देखाऊ','महिनाको ५ लाख कसरी कमाउने?','गोलभेँडाको पात पहेँलो भयो, के गर्ने?','सच्याऊ','डिलिट गर']);
const V=['home','sahayak','ledger','kinbech','yojana','rog','farm','mausam','bazar','doctor','saman','photo','anudan','darta','sabai'];let seen='',told='';
function route(){let h=location.hash.slice(1),pg=/^p-/.test(h)&&SITE?.pages.find(p=>'p-'+p.slug===h);if(!V.includes(h)||SITE?.settings.features[h]===false)h='home';
 const v=pg?'page':h;[...V,'page'].forEach(x=>$('v-'+x).hidden=x!==v);if(pg){$('page').innerHTML=`<h1>${esc(pg.title)}</h1>${pg.image?`<img class="pic" src="${esc(pg.image)}" alt="" style="max-width:100%;border-radius:14px;margin-top:16px">`:''}${prose(pg.body)}`}
 const on='#'+(pg?location.hash.slice(1):h);all('nav a').forEach(a=>a.getAttribute('href')===on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(SITE)document.title=(pg?pg.title:{sahayak:'Assistant',ledger:'Ledger',kinbech:'Buy and Sell',yojana:'Profit Plan',rog:'Crop Disease Check',farm:'My Farm',mausam:'Weather',bazar:'Market Prices',doctor:'Krishi Doctor',saman:'Farm Goods',photo:'Crop Photos',anudan:'Government Support',darta:'Register',sabai:'All Services'}[h]||'').replace(/(.)$/,'$1 | ')+(h==='home'&&!pg?SITE.settings.seo?.title:SITE.settings.seo?.brand||'Agro Yug AI');
 if(seen!==on){seen=on;scrollTo(0,0)}if(SITE&&told!==on){told=on;track('view',on.slice(1))}if(v==='sahayak'&&chat.length)drawChat();window.AGRO?.open[v]?.()}
/* ---------- content that the admin panel controls ---------- */
const prose=t=>String(t||'').split(/\n{2,}/).map(b=>{b=b.trim();if(!b)return'';if(/^# /.test(b))return`<h2>${esc(b.slice(2))}</h2>`;const L=b.split('\n');return L.every(l=>/^- /.test(l))?`<ul>${L.map(l=>`<li>${esc(l.slice(2))}</li>`).join('')}</ul>`:`<p>${L.map(esc).join('<br>')}</p>`}).join('');
const link=h=>/^(#|\/(?!\/)|https?:\/\/|mailto:|tel:)/i.test(h||'')?esc(h):'#home', btn=(t,h,c='')=>t?`<a class="btn ${c}" href="${link(h)}">${esc(t)}</a>`:'', li=L=>`<ul>${(L||[]).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`, pic=(s,a='')=>`<img class="pic" src="${esc(s)}" alt="${esc(a)}" loading="lazy">`;
const BG=['w','pale','gold','deep'];let ART='',PHONE='';
const SEC={
 hero:d=>`<section class="hero${d.image?' img':''}"${d.image?` style="background-image:url('${encodeURI(d.image).replace(/'/g,'%27')}')"`:''}><div class="band"><div><h1>${esc(d.title)}</h1><p>${esc(d.text)}</p><div class="row">${btn(d.btn,d.href)}${btn(d.btn2,d.href2,'line')}</div></div><button class="sun" data-mic>${icon('mic')}${esc(d.mic)}</button></div>${d.image?'':ART}</section>`,
 voice:d=>`<section class="band say"><div><h2>${esc(d.title)}</h2><p>${esc(d.text)}</p><div class="picks" id="picks"></div></div><div class="slip" aria-live="polite"><q id="slipq"></q><dl id="slipd"></dl></div></section>`,
 photo:d=>`<section class="band ill">${d.image?pic(d.image,d.title):PHONE}<div><h2>${esc(d.title)}</h2>${li(d.bullets)}${btn(d.btn,d.href)}</div></section>`,
 goal:d=>`<section class="band goal"><div class="say"><div><h2>${esc(d.title)}</h2><p>${esc(d.text)}</p>${btn(d.btn,d.href)}</div><div class="stairs">${(d.steps||[]).map((s,i,A)=>`<div style="height:${A.length<2?100:34+66*i/(A.length-1)}%"><b>${esc(s.title)}</b>${esc(s.text)}</div>`).join('')}</div></div></section>`,
 audience:d=>`<section class="band who"><h2>${esc(d.title)}</h2>${(d.groups||[]).map(g=>`<div><h3>${esc(g.title)}</h3>${li(g.bullets)}</div>`).join('')}</section>`,
 roadmap:d=>`<section class="band road"><h2>${esc(d.title)}</h2><p>${esc(d.text)}</p><div class="phase" style="--c:${(d.phases||[]).map(p=>Math.min(12,Math.max(1,+p.months||1))+'fr').join(' ')}">${(d.phases||[]).map(p=>`<div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div>`).join('')}</div></section>`,
 text:d=>`<section class="band free ${BG.includes(d.bg)?d.bg:'w'}">${d.image?`<div class="two"><div><h2>${esc(d.title)}</h2>${prose(d.text)}${btn(d.btn,d.href,d.bg==='deep'?'gold':'')}</div>${pic(d.image,d.title)}</div>`:`<h2>${esc(d.title)}</h2>${prose(d.text)}${btn(d.btn,d.href,d.bg==='deep'?'gold':'')}`}</section>`,
 cards:d=>`<section class="band free ${BG.includes(d.bg)?d.bg:'w'}"><h2>${esc(d.title)}</h2><div class="grid">${(d.cards||[]).map(c=>`<div>${c.image?`<img src="${esc(c.image)}" alt="" loading="lazy">`:''}<h3>${esc(c.title)}</h3><p>${esc(c.text)}</p></div>`).join('')}</div></section>`,
 today:d=>`<section class="band tdy" id="tdy" data-items="${esc(JSON.stringify(d.items||[]))}"><h2>${esc(d.title)}</h2><div id="tw"></div><div id="tr"></div></section>`,
 faq:d=>`<section class="band free w"><h2>${esc(d.title)}</h2><div>${(d.items||[]).map(x=>`<details class="q"><summary>${esc(x.title)}</summary>${prose(x.text)}</details>`).join('')}</div></section>`};
function apply(x,fresh){const st=x.settings,s=st.site,was=JSON.stringify(SITE);if(fresh)SITE=x;if(fresh&&was===JSON.stringify(x))return;SITE=x;drawWho();
 for(const k in st.theme)if(/^#[0-9a-f]{6}$/i.test(st.theme[k]))document.documentElement.style.setProperty('--'+k,st.theme[k]);
 const on=h=>!(h?.[0]==='#'&&st.features[h.slice(1)]===false),IC=['mic','book','plan','leaf','farm','spk','cam','send','sky','cart','doc','bag','grid','tel','deal','gov'];
 $('nav').innerHTML=x.menus.filter(m=>m.place==='header'&&on(m.href)).map(m=>`<a href="${link(m.href)}">${icon(IC.includes(m.icon)?m.icon:'leaf')}${esc(m.label)}</a>`).join('');
 $('fnav').innerHTML=x.menus.filter(m=>m.place==='footer'&&on(m.href)).map(m=>`<a href="${link(m.href)}">${esc(m.label)}</a>`).join('');
 const mark=document.querySelector('header .logo svg')?.outerHTML;if(mark)LOGO=mark;document.querySelector('header .logo').innerHTML=(s.logo?`<img src="${esc(s.logo)}" alt="">`:LOGO)+esc(s.name);document.querySelector('footer .logo').textContent=s.name;
 $('ftext').innerHTML=[esc(s.footer),s.phone&&`<a href="tel:${esc(s.phone)}">${esc(s.phone)}</a>`,s.email&&`<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`].filter(Boolean).join('<br>');
 $('notice').hidden=!s.notice;$('notice').innerHTML=s.noticeHref?`<a href="${link(s.noticeHref)}">${esc(s.notice)}</a>`:esc(s.notice);
 $('maint').hidden=!s.maintenance;$('mt').textContent=s.name;$('mp').textContent=s.maintenanceText||'';
 all('[data-t]').forEach(n=>{n.dataset.d??=n.textContent;n.textContent=st.texts[n.dataset.t]||n.dataset.d});
 $('secs').innerHTML=x.sections.map(d=>SEC[d.type]?SEC[d.type](d):'').join('');PK=x.sections.find(d=>d.type==='voice')?.phrases||[];pick(0);egs(st.examples.list||[]);window.AGRO?.home?.();
 if(x.crops.length){CROPS=x.crops.map(c=>[c.name,c.unit,c.land,c.sale,c.cost,c.setup,c.n]);const k=JSON.stringify(x.crops);if(S.plan.k!==k){S.plan.k=k;S.plan.c=CROPS.map(c=>[c[6],c[3],c[4],c[5]]);save()}planForm()}
 route()}
let LOGO='';
addEventListener('error',e=>track('error',location.hash.slice(1)||'home',String(e.message).slice(0,200)+' '+(e.lineno||'')));
addEventListener('hashchange',route);
$('ask').onsubmit=e=>{e.preventDefault();const t=$('q').value;if(busy||!t.trim())return;$('q').value='';hear('');ask(t)};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if('mic' in d){sink=null;mic(false)}else if(d.who){S.who=d.who;save();drawWho();speak(d.who==='bhai'?'नमस्ते हजुर! अबदेखि म भाइ बोल्छु है। खेतीको कुरा के सोध्नुहुन्छ?':'नमस्ते हजुर! अबदेखि म बहिनी बोल्छु है। खेतीको कुरा के सोध्नुहुन्छ?',b)}else if(b.id==='vd'||b.id==='vb'){if($('vo').dataset.s==='help'){vo('');mic(false)}else rec?.finish()}else if(b.id==='vc'){sink=null;rec?rec.cancel():0;vo('');hear('')}else if('eg' in d)ask(b.textContent);else if(d.pk)pick(+d.pk);else if(d.ed)edit(d.ed);else if(d.rm){remove(d.rm);drawChat()}
 else if(d.say)speak(chat[d.say].t,b);else if(d.rep){curMon=+d.rep;draw();go('ledger')}else if(d.mo){curMon=+d.mo;draw()}
 else if(d.st){const [i,n]=d.st.split(',').map(Number);S.plan.c[i][0]=Math.max(0,S.plan.c[i][0]+n);save();drawPlan()}});

$('drop').innerHTML=EMPTY;$('res').innerHTML='<h2>नतिजा यहाँ आउँछ</h2><p>सम्भावित रोग, लक्षण, घरेलु उपाय र एग्रोभेटमा सोध्ने नाम देखिन्छ।</p>';
$('rice').innerHTML=[[90,112],[210,84],[330,98],[1120,86],[1240,100],[1365,118]].map(([x,h])=>[-46,-24,4,28,50].map(d=>{const t=h-Math.abs(d)*.5;return `<path d="M${x} 462Q${x+d*.15} ${460-t*.8} ${x+d} ${460-t}" stroke="#d9a21b" stroke-width="3" fill="none"/>`+[0,.2,.4,.6,.8].map(f=>`<ellipse cx="${x+d*(1-f*.42)}" cy="${460-t+f*t*.36}" rx="4" ry="7" fill="#f7c948" transform="rotate(${d*.7} ${x+d*(1-f*.42)} ${460-t+f*t*.36})"/>`).join('')}).join('')).join('');
ART=document.querySelector('.hero .art')?.outerHTML||'';PHONE=document.querySelector('.ill svg')?.outerHTML||'';
pick(0);farmForm();
if(S.plan.k&&S.plan.c.length!==CROPS.length||S.plan.c.length!==CROPS.length){S.plan.c=CROPS.map(c=>[c[6],c[3],c[4],c[5]]);delete S.plan.k}
planForm();draw();
const start=d=>{if(d?.chat)chat=d.chat;if(d?.q)$('q').value=d.q;drawChat();route()};
if(!window.claude&&/^https?:$/.test(location.protocol))try{const c=JSON.parse(localStorage.agroyug_site);if(c?.sections)apply(c)}catch{}
const hot=window.claude?.hot;hot?.snapshot?.(()=>({chat:busy?chat.slice(0,-1):chat,q:$('q').value}));
hot?.ready?hot.ready(start):start(hot?.data);
live.then(x=>{if(!x)return;apply(x,true);try{localStorage.agroyug_site=JSON.stringify(x)}catch{}});
window.__t={parse,summary};
window.AGRO={sampleFarm,selling,dictate(f){if(rec)return;sink=f;mic(false)},entry:push,fresh,sampleFarm,sampleLed,refresh(){draw();planForm();farmForm();drawChat()},reset(){Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,fresh());chat.length=0},$,all,esc,dev,asc,num,rs,icon,post,live,speak,toast,go,S,save,track,bdate,day,MN,link,getS:()=>S,site:()=>SITE,chat:()=>chat,amounts,strip,store,open:{},ask:async()=>null,ctx:()=>'',match:()=>[],goods:()=>'',after(){},home(){}};
}
