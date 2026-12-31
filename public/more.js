/* Weather, market, Krishi Doctor, farm goods, crop photos. Uses the helpers that app.js leaves in window.AGRO. */
{
const A=window.AGRO,{$,all,esc,dev,asc,num,rs,icon,post,live,speak,toast,go,S,save,track,MN,link,amounts,strip,store}=A;
const HOME='https://agroyugai-website.vercel.app/';
const get=async p=>{let r;try{r=await fetch('/api/'+p)}catch{throw Error('इन्टरनेट जोडिएको छैन।')}const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'जानकारी आएन।');return j};
/* The copy inside Claude has no server: point to the live site there. */
const server=async box=>{if(await live)return true;box.innerHTML=`<p>यो सेवा लाइभ साइटमा चल्छ।</p><p style="margin-top:14px"><a class="btn" href="${HOME}${location.hash}" target="_blank" rel="noopener">लाइभ साइट खोल्नुहोस्</a></p>`;return false};
const sorry=(box,e,again)=>{box.innerHTML=`<p>${esc(e.message)}</p><button class="btn line" style="margin-top:12px">फेरि प्रयास गर्नुहोस्</button>`;box.querySelector('button').onclick=again};
const tel=p=>'tel:'+String(p).replace(/[^\d+]/g,''), dir=(a,b)=>`https://www.google.com/maps/dir/?api=1&destination=${a},${b}`;
const plain=s=>String(s).replace(/[ँं‍‌\s]/g,'');

/* ---------- place: the farm's district unless the farmer picks another or uses GPS ---------- */
const DIST=window.DIST;
function place(){const p=S.loc;if(p?.lat)return p;const a=plain(S.farm.fa),d=DIST.find(d=>a.includes(plain(d[0]).slice(0,6)))||DIST.find(d=>d[0]==='काठमाडौँ');return{n:d[0],d:d[0],lat:d[1],lon:d[2]}}
const where=()=>place().n==='मेरो ठाउँ'?'तपाईंको ठाउँ':place().n;
const setD=n=>{const d=DIST.find(d=>d[0]===n);if(d){S.loc={n,d:n,lat:d[1],lon:d[2]};save()}};
const dOpts=(v,first)=>(first?`<option value="">${first}</option>`:'')+DIST.map(d=>d[0]).sort((a,b)=>a.localeCompare(b,'ne')).map(n=>`<option${n===v?' selected':''}>${n}</option>`).join('');
const gps=()=>new Promise((ok,no)=>{if(!navigator.geolocation)return no(Error('यो फोनमा ठाउँ पत्ता लागेन। जिल्ला छान्नुहोस्।'));navigator.geolocation.getCurrentPosition(p=>{const lat=+p.coords.latitude.toFixed(3),lon=+p.coords.longitude.toFixed(3);
 if(!(lat>=26&&lat<=30.7&&lon>=79.8&&lon<=88.5))return no(Error('तपाईं नेपालबाहिर हुनुहुन्छ। जिल्ला छान्नुहोस्।'));
 const d=[...DIST].sort((a,b)=>(a[1]-lat)**2+(a[2]-lon)**2-(b[1]-lat)**2-(b[2]-lon)**2)[0][0];S.loc={n:'मेरो ठाउँ',d,lat,lon};save();ok()},()=>no(Error('ठाउँको अनुमति मिलेन। जिल्ला छान्नुहोस्।')),{timeout:12000,maximumAge:6e5})});
const picker=()=>`<div class="pick"><label class="sr" for="pd">जिल्ला</label><select id="pd">${S.loc?.n==='मेरो ठाउँ'?'<option selected value="">मेरो ठाउँ</option>':''}${dOpts(S.loc?.n==='मेरो ठाउँ'?'':place().n)}</select><button class="btn line" id="pg">${icon('pin')}मेरो ठाउँ</button></div>`;
function bindPick(box,again){box.querySelector('#pd').onchange=e=>{setD(e.target.value);again()};box.querySelector('#pg').onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{await gps();again()}catch(x){toast(x.message);b.disabled=false}}}

/* ---------- weather ---------- */
const SKY=[[/thunder/,'चट्याङसहित पानी','storm'],[/snow|sleet/,'हिउँ','snow'],[/heavyrain/,'भारी वर्षा','rain'],[/lightrain/,'हल्का पानी','rain'],[/rain/,'पानी','rain'],[/fog/,'कुहिरो','fog'],[/partlycloudy/,'आंशिक बदली','part'],[/cloudy/,'बदली','cloud'],[/fair/,'धेरैजसो सफा','part'],[/./,'सफा','sun']];
const sky=c=>SKY.find(x=>x[0].test(c||'clear'));
const CL='<path d="M12 31h23a8 8 0 0 0 1-16 11 11 0 0 0-21-1A8.500 8.500 0 0 0 12 31z" fill="#c3d3c6" stroke="#7f9a86" stroke-width="1.500"/>',SUN=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#f7c948" stroke="#e39b0b" stroke-width="1.500"/>`,DROP='<path d="M15 35l-2 6M23 35l-2 6M31 35l-2 6" stroke="#3f8fc4" stroke-width="3" stroke-linecap="round"/>';
const art=c=>{const k=sky(c)[2];return`<svg viewBox="0 0 48 46" role="img" aria-label="${sky(c)[1]}">${{sun:SUN(24,23,12)+'<path d="M24 3v5M24 38v5M4 23h5M39 23h5M10 9l3.500 3.500M34.500 33.500L38 37M38 9l-3.500 3.500M13.500 33.500L10 37" stroke="#e39b0b" stroke-width="3" stroke-linecap="round"/>',part:SUN(33,13,9)+CL,cloud:CL,rain:CL+DROP,storm:CL+'<path d="M25 30l-6 8h6l-3 7 9-10h-6l3-5z" fill="#f7c948" stroke="#e39b0b"/>',snow:CL+'<g fill="#6ba7cc"><circle cx="14" cy="38" r="2.500"/><circle cx="23" cy="41" r="2.500"/><circle cx="32" cy="38" r="2.500"/></g>',fog:'<path d="M8 14h30M12 22h28M7 30h30M13 38h22" stroke="#9db3a3" stroke-width="4" stroke-linecap="round"/>'}[k]}</svg>`};
const WD=['आइतबार','सोमबार','मङ्गलबार','बुधबार','बिहीबार','शुक्रबार','शनिबार'],dayName=(d,i)=>i===0?'आज':i===1?'भोलि':WD[new Date(d+'T00:00:00Z').getUTCDay()];
const deg=n=>dev(n).replace('-','−')+'°', mm=n=>n<.2?'पानी छैन':dev(n<10?n:Math.round(n))+' मिमि पानी';
let WX=null,wk='';
async function wx(){const p=place(),k=p.lat.toFixed(2)+','+p.lon.toFixed(2);if(WX&&wk===k&&Date.now()-WX.got<18e5)return WX;const w=await get(`weather?lat=${p.lat}&lon=${p.lon}`);w.got=Date.now();WX=w;wk=k;return w}
/* Plain farm rules on top of the forecast. */
function advice(w){const D=w.days,L=[],n=i=>dayName(D[i].d,i),W=(t,x)=>L.push([1,t,x]),N=(t,x)=>L.push([0,t,x]);
 const wet=D.slice(0,3).findIndex(d=>d.mm>=3),big=D.slice(0,5).findIndex(d=>d.mm>=40),cold=D.slice(0,4).findIndex(d=>d.min<=3),hot=D.slice(0,4).findIndex(d=>d.max>=36),wind=D.slice(0,3).findIndex(d=>d.wind>=8);
 if(big>=0)W(`${n(big)} भारी वर्षाको पूर्वानुमान, करिब ${dev(Math.round(D[big].mm))} मिमि`,'कुलो र पानी निकास सफा गर्नुहोस्। तयार भएको बाली पहिले नै भित्र्याउनुहोस्।');
 if(wet>=0)W(`${n(wet)} पानी पर्ने पूर्वानुमान छ`,'विषादी र युरिया त्यसअघि नछर्नुहोस्, बगेर जान्छ। काटेको बाली छोप्नुहोस्।');
 if(cold>=0)W(`${n(cold)} तापक्रम ${dev(D[cold].min)} डिग्रीसम्म झर्छ, तुसारो पर्न सक्छ`,'बेर्ना र तरकारी साँझमा परालले वा प्लास्टिकले छोप्नुहोस्। अघिल्लो साँझ हल्का सिँचाइ गर्नुहोस्।');
 if(hot>=0)W(`${n(hot)} ${dev(D[hot].max)} डिग्रीसम्म गर्मी`,'सिँचाइ बिहान सबेरै वा साँझ गर्नुहोस्। गाईवस्तुलाई छहारी र पानी पुर्‍याउनुहोस्।');
 if(wind>=0)W(`${n(wind)} हावा चल्छ`,'टनेल र थाँक्रा कस्नुहोस्। त्यो दिन केही नछर्नुहोस्।');
 if(D.slice(0,4).filter(d=>d.hum>=78&&d.max>=14&&d.max<=27).length>=2)N('ओसिलो र चिसो मौसम छ, डढुवा लाग्न सक्छ','आलु र गोलभेँडाको तल्लो पात हेर्नुहोस्। पानी पातमा होइन, फेदमा दिनुहोस्।');
 if(wet<0&&wind<0)N('आज र भोलि छर्ने काम गर्न मिल्छ','बिहान सबेरै वा साँझ, हावा नचलेको बेला मात्र छर्नुहोस्।');
 if(D.slice(0,6).reduce((s,d)=>s+d.mm,0)<2)N('६ दिनसम्म पानीको पूर्वानुमान छैन','सिँचाइको योजना बनाउनुहोस्। छापो हालेमा माटोको चिस्यान जोगिन्छ।');
 return L}
const dayText=(w,i)=>{const d=w.days[i];return`${dayName(d.d,i)} ${sky(d.s)[1]}, न्यूनतम ${dev(d.min)}, अधिकतम ${dev(d.max)} डिग्री, ${d.mm<.2?'पानीको पूर्वानुमान छैन':'करिब '+dev(d.mm)+' मिलिमिटर पानी'}`};
A.open.mausam=async()=>{const box=$('mbox');if(!await server(box))return;box.innerHTML=picker()+'<p>मौसम ल्याउँदैछु…</p>';bindPick(box,A.open.mausam);
 let w;try{w=await wx()}catch(e){const n=document.createElement('div');box.lastElementChild.replaceWith(n);return sorry(n,e,A.open.mausam)}
 const ad=advice(w),hrs=w.hours.filter((h,i)=>i%3===0);
 box.innerHTML=picker()+`<div class="wx"><div class="t">${art(w.now.s)}${deg(w.now.c)}</div><div><h2 style="color:#fff">${esc(place().n)}</h2><p>${sky(w.now.s)[1]}। हावामा चिस्यान ${dev(w.now.hum)}%, हावा ${dev(Math.round(w.now.wind*3.6))} किमि प्रतिघण्टा।</p><button class="btn gold" id="wsay" style="margin-top:14px">${icon('spk')}सुन्नुहोस्</button></div>
 <div class="hrs">${hrs.map(h=>`<div>${dev(+h.t.slice(11,13)%12||12)} ${+h.t.slice(11,13)<4?'राति':+h.t.slice(11,13)<11?'बिहान':+h.t.slice(11,13)<16?'दिउँसो':+h.t.slice(11,13)<20?'साँझ':'राति'}${art(h.s)}<b>${deg(h.c)}</b></div>`).join('')}</div></div>
 <h2>खेतमा के गर्ने</h2><ul class="adv">${ad.map(([b,t,x])=>`<li${b?' class="w"':''}><b>${esc(t)}</b>${esc(x)}</li>`).join('')}</ul>
 <h2>${num(w.days.length)} दिनको मौसम</h2><div>${w.days.map((d,i)=>`<div class="dy"><b>${dayName(d.d,i)}</b>${art(d.s)}<span>${sky(d.s)[1]}<br><span class="note">${mm(d.mm)}</span></span><span class="wd note">हावा ${dev(Math.round(d.wind*3.6))} किमि</span><b class="r">${deg(d.max)} <span class="note">${deg(d.min)}</span></b></div>`).join('')}</div>
 <p class="note src">पूर्वानुमान हो, फरक पर्न सक्छ। तथ्याङ्क: <a href="https://www.met.no/en" target="_blank" rel="noopener">MET Norway</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>, दिनअनुसार मिलाइएको।${w.old?' अहिले नयाँ जानकारी आएन, यो पुरानो हो।':''}</p>`;
 bindPick(box,A.open.mausam);$('wsay').onclick=e=>speak(`${where()}को मौसम। ${[0,1,2].filter(i=>w.days[i]).map(i=>dayText(w,i)).join('। ')}। ${ad.map(x=>x[1]+'। '+x[2]).join(' ')}`,e.currentTarget)};

/* ---------- market prices ---------- */
let RT=null;async function rates(){if(RT&&Date.now()-RT.got<9e5)return RT;const r=await get('rates');r.got=Date.now();return RT=r}
const rday=n=>`${MN[Math.floor(n/100)%100-1]} ${dev(n%100)}, ${dev(Math.floor(n/1e4))}`, rp=n=>dev(+n%1?(+n).toFixed(1):Math.round(n).toLocaleString('en-IN'));
const move=x=>{if(x.prev==null||!x.prev)return'';const d=x.avg-x.prev;return Math.abs(d)<.5?'<span class="note">उस्तै</span>':d>0?`<span class="in">▲ रु. ${rp(Math.abs(d))}</span>`:`<span class="ex">▼ रु. ${rp(Math.abs(d))}</span>`};
const SAME={'टमाटर':'गोलभेडा','प्याज':'प्याज','बैगुन':'भन्टा','गोभी':'काउली','धनिया':'धनिया','धनियाँ':'धनिया'};
function findRate(T,R){const out=[];for(let w of T){w=plain(strip(w));if(w.length<3||/^(भाउ|भाव|आज|हिजो|कति|बजार|रेट|मूल्य|तरकारी|फलफूल|कालीमाटी)/.test(w))continue;w=plain(SAME[w]||w).replace(/^धनियां?$/,'धनिया');for(const x of R.rows)if(plain(x.n).includes(w)&&!out.includes(x))out.push(x)}return out}
let btab='rate',grp='sabji';const GRP=[['sabji','तरकारी बजार','तरकारी बजार'],['kirana','किराना पसल','किराना पसल'],['mart','मार्ट','supermarket'],['agro','एग्रोभेट','agrovet'],['vet','पशु अस्पताल','veterinary']];
A.open.bazar=async()=>{const box=$('bbox');$('btabs').innerHTML=[['rate','आजको भाउ'],['near','नजिकका पसल']].map(([k,l])=>`<button data-bt="${k}" aria-pressed="${k===btab}">${l}</button>`).join('');if(!await server(box))return;return btab==='rate'?rateTab(box):nearTab(box)};
async function rateTab(box){box.innerHTML='<p>भाउ ल्याउँदैछु…</p>';let r;try{r=await rates()}catch(e){return sorry(box,e,A.open.bazar)}if(btab!=='rate')return;
 box.innerHTML=`<div class="pick"><label class="sr" for="rf">सामान खोज्नुहोस्</label><input id="rf" type="search" placeholder="खोज्नुहोस्, जस्तै आलु" value=""><button class="btn gold" id="rsay">${icon('spk')}सुन्नुहोस्</button></div><h2 style="font-size:26px">कालीमाटी थोक भाउ, ${rday(r.day)}</h2><p class="note" style="margin:2px 0 14px">थोक मूल्य हो। तपाईंको ठाउँको भाउ फरक हुन सक्छ।${r.rows.some(x=>x.prev)?' ▲▼ ले अघिल्लो बजार दिनसँगको फरक देखाउँछ।':''}${r.old?' आजको भाउ आउन बाँकी छ।':''}</p>
 <div class="rt h"><span>सामान</span><span class="r">न्यूनतम – अधिकतम</span><span class="r">औसत</span><span class="r">फरक</span></div><div id="rlst"></div>
 ${r.local.length?`<h2 class="sec" style="font-size:26px">स्थानीय पसलको भाउ</h2>${r.local.map(s=>`<h3 class="sec">${esc(s.shop)}${s.district?', '+esc(s.district):''} <span class="note">${ago(s.at)}</span></h3>${s.rates.map(x=>`<div class="rt"><span>${esc(x.item)}<br><small>${esc(x.unit)}</small></span><span></span><b>रु. ${rp(x.price)}</b><span></span></div>`).join('')}`).join('')}`:''}
 <p class="note src">स्रोत: <a href="https://kalimatimarket.gov.np/price" target="_blank" rel="noopener">कालीमाटी फलफूल तथा तरकारी बजार विकास समिति</a></p>`;
 const L=()=>{const q=$('rf').value.trim(),R=q?findRate([q],r):r.rows;$('rlst').innerHTML=R.map(x=>`<div class="rt"><span>${esc(x.n)}<br><small>${esc(x.u)}</small></span><span class="r mm">रु. ${rp(x.min)} – ${rp(x.max)}</span><b>रु. ${rp(x.avg)}</b><span class="r">${move(x)}</span></div>`).join('')||`<p class="note">“${esc(q)}” को भाउ आज सूचीमा छैन।</p>`;return R};L();$('rf').oninput=L;
 $('rsay').onclick=e=>speak(`कालीमाटीको थोक भाउ, ${rday(r.day)}। `+L().slice(0,8).map(x=>`${x.n}, ${x.u==='के.जी.'?'प्रति किलो':x.u} ${rp(x.avg)} रुपैयाँ`).join('। '),e.currentTarget)}
const ago=t=>{const n=Math.floor((Date.now()-new Date(t))/864e5);return n<1?'आज राखिएको':dev(n)+' दिनअघि राखिएको'};
let tried=false;
async function nearTab(box){const p=place(),G=GRP.find(g=>g[0]===grp);box.innerHTML=picker()+`<div class="tabs">${GRP.map(g=>`<button data-gr="${g[0]}" aria-pressed="${g[0]===grp}">${g[1]}</button>`).join('')}</div><div id="nl"><p>खोज्दैछु…</p></div>`;bindPick(box,A.open.bazar);
 let r;try{r=await get(`near?lat=${p.lat}&lon=${p.lon}&type=${grp}&d=${encodeURIComponent(p.d)}`)}catch(e){return sorry($('nl'),e,A.open.bazar)}if(!$('nl')||GRP.find(g=>g[0]===grp)!==G)return;
 const card=x=>`<div class="pc"><div><h3>${esc(x.name)}</h3><p class="note">${[x.km!=null&&(x.km<1?dev(Math.round(x.km*1000))+' मिटर':dev(x.km)+' किमि'),x.place||x.addr,x.own&&x.district].filter(Boolean).map(esc).join(', ')}</p>${x.rates?.length?`<p>${x.rates.slice(0,6).map(t=>`${esc(t.item)} रु. ${rp(t.price)}`).join(', ')}</p>`:''}</div><div class="row">${x.phone?`<a class="sm g" href="${tel(x.phone)}" data-call>${icon('tel')}फोन</a>`:''}${x.lat?`<a class="sm" href="${dir(x.lat,x.lon)}" target="_blank" rel="noopener">${icon('pin')}बाटो</a>`:''}</div></div>`;
 $('nl').innerHTML=`${S.loc?.n==='मेरो ठाउँ'?'':`<p class="note" style="margin-bottom:12px">दूरी ${esc(p.n)}को सदरमुकामबाट हो। नजिकको हेर्न “मेरो ठाउँ” थिच्नुहोस्।</p>`}${r.own.length?`<h2 style="font-size:26px">दर्ता भएका पसल</h2>${r.own.map(card).join('')}`:''}${r.osm.length?`<h2 class="sec" style="font-size:26px">नक्सामा भेटिएका</h2>${r.osm.map(card).join('')}`:''}
 ${!r.own.length&&!r.osm.length?`<p>${r.ready?'यहाँ वरपर हाम्रो सूचीमा '+G[1]+' छैन।':'पसलको सूची तयार हुँदैछ।'} अहिले Google Maps मा हेर्नुहोस्।</p>`:''}
 <div class="row" style="margin-top:20px"><a class="btn" href="https://www.google.com/maps/search/${encodeURIComponent(G[2])}/@${p.lat},${p.lon},14z" target="_blank" rel="noopener">${icon('pin')}Google Maps मा ${G[1]} हेर्नुहोस्</a><button class="btn line" data-rq="shop">आफ्नो पसल दर्ता गर्नुहोस्</button></div>
 <p class="note src">नक्साको तथ्याङ्क: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap योगदानकर्ता</a>। जानुअघि खुला छ कि छैन, फोन गरेर बुझ्नुहोस्।</p>`;
 if(!r.ready&&!tried){tried=true;fetch('/api/daily').then(()=>{if(btab==='near'&&!$('v-bazar').hidden)nearTab(box)}).catch(()=>{})}}

/* ---------- Krishi Doctor ---------- */
const ET={vet:'पशु चिकित्सक',vetjt:'पशु स्वास्थ्य प्राविधिक',jta:'कृषि प्राविधिक (JTA)',agro:'कृषि विज्ञ',office:'सरकारी सेवा'};
const wa=p=>{const n=asc(p).replace(/\D/g,'');return/^9[78]\d{8}$/.test(n)?'977'+n:/^9779[78]\d{8}$/.test(n)?n:''};
const ecard=x=>`<div class="pc"><div><h3>${esc(x.name)}</h3><p>${ET[x.type]||''}${x.about?', '+esc(x.about):''}</p><p class="note">${[x.place,x.district,x.hours].filter(Boolean).map(esc).join(', ')}</p></div><div class="row">${x.phone?`<a class="sm g" href="${tel(x.phone)}" data-call>${icon('tel')}${dev(esc(x.phone))}</a>`:''}${x.type!=='office'?`${wa(x.phone||'')?`<a class="sm" href="https://wa.me/${wa(x.phone)}" target="_blank" rel="noopener" data-call>WhatsApp</a>`:''}<button class="sm" data-rq="ask" data-to="${esc(x.id)}">प्रश्न पठाउनुहोस्</button>`:''}</div></div>`;
const RS={new:'पुग्यो, हेर्न बाँकी',open:'हेर्दैछौँ',done:'जवाफ आयो',no:'बन्द भयो'},RK={ask:'डाक्टरलाई प्रश्न',expert:'डाक्टर वा प्राविधिक दर्ता',shop:'पसल दर्ता',order:'सामानको अनुरोध'};
A.open.doctor=async()=>{const box=$('dbox');if(!await server(box))return;const p=place();box.innerHTML=`<div class="sos"><p><b>पशु बिरामी वा बाली बिग्रँदैछ?</b> समस्या लेख्नुहोस्, फोटो राख्नुहोस्। तपाईंको अनुरोध डाक्टर वा प्राविधिककहाँ पुर्‍याइन्छ।</p><button class="btn" data-rq="ask">${icon('doc')}प्रश्न पठाउनुहोस्</button></div><div id="mine"></div>${picker()}<div id="el"><p>खोज्दैछु…</p></div>`;bindPick(box,A.open.doctor);mine();
 let r;try{r=await get('experts?d='+encodeURIComponent(p.d))}catch(e){return sorry($('el'),e,A.open.doctor)}
 $('el').innerHTML=`<h2 style="font-size:26px">${esc(p.d)}</h2>${r.here.map(ecard).join('')||`<p style="margin:6px 0 10px">${esc(p.d)}मा अहिलेसम्म कोही दर्ता छैन। माथिबाट प्रश्न पठाउनुहोस् वा तलको नम्बरमा फोन गर्नुहोस्।</p>`}<h2 class="sec" style="font-size:26px">नेपालभरि</h2>${r.all.map(ecard).join('')}
 <div class="row" style="margin-top:24px"><button class="btn line" data-rq="expert">म डाक्टर वा प्राविधिक हुँ, दर्ता गर्छु</button></div>`};
async function mine(){const M=S.req||[];if(!M.length||!$('mine'))return;let L;try{L=await get('request?codes='+M.slice(0,20).map(x=>x.code).join(','))}catch{return}
 if($('mine')&&L.length)$('mine').innerHTML=`<h2 style="font-size:26px">मेरा अनुरोध</h2>${L.map(x=>`<div class="pc"><div><h3>${esc(M.find(m=>m.code===x.code)?.t||RK[x.kind])}</h3><p><span class="tag">${x.status==='done'&&!x.reply?'पूरा भयो':RS[x.status]}</span></p>${x.reply?`<p style="margin-top:8px;white-space:pre-wrap">${esc(x.reply)}</p>`:''}${x.expert?`<p class="note">${esc(x.expert.name)}</p>`:''}</div><div class="row">${x.expert?.phone?`<a class="sm g" href="${tel(x.expert.phone)}" data-call>${icon('tel')}फोन</a>`:''}${x.reply?`<button class="sm" data-read="${esc(x.reply)}">${icon('spk')}सुन्नुहोस्</button>`:''}</div></div>`).join('')}<div style="height:28px"></div>`}

/* ---------- goods ---------- */
let PR=[];const goodsP=live.then(x=>x?get('products').then(L=>PR=L).catch(()=>{}):0);
const price=x=>x.price>0?`रु. ${rp(x.price)}${x.unit?` <span class="note">प्रति ${esc(x.unit)}</span>`:''}`:'भाउ सोध्नुहोस्';
const gcard=x=>`<div${x.ad?' class="ad"':''}>${x.image?`<img src="${esc(x.image)}" alt="" loading="lazy">`:''}<h3>${esc(x.name)}</h3><p class="note">${[x.category,x.seller].filter(Boolean).map(esc).join(', ')}${x.ad?' <span class="tag">विज्ञापन</span>':''}</p><p>${esc(x.about)}</p><b class="p">${price(x)}</b><div class="row">${x.href?`<a class="btn" href="${link(x.href)}" target="_blank" rel="noopener sponsored" data-pr="${esc(x.id)}">किन्नुहोस्</a>`:`<button class="btn" data-rq="order" data-pr="${esc(x.id)}">चाहियो, खबर गर्नुहोस्</button>`}${x.phone?`<a class="btn line" href="${tel(x.phone)}" data-pr="${esc(x.id)}">${icon('tel')}फोन</a>`:''}</div></div>`;
/* Only goods whose words appear in the problem are shown. Paid ones are marked, never moved up. */
A.match=t=>{t=plain(t);return PR.map(x=>[x,(x.match||[]).filter(w=>plain(w).length>1&&t.includes(plain(w))).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]).map(x=>x[0])};
A.goods=L=>L?.length&&A.site()?.settings.features.saman!==false?`<div class="ent" style="display:block"><b style="font-size:17px">काम लाग्न सक्ने सामान</b>${L.map(x=>`<div class="ent" style="padding:4px 0"><span>${esc(x.name)}${x.ad?' <small class="tag">विज्ञापन</small>':''}<br><small class="note">${price(x)}</small></span>${x.href?`<a class="sm" href="${link(x.href)}" target="_blank" rel="noopener sponsored" data-pr="${esc(x.id)}">हेर्नुहोस्</a>`:`<button class="sm" data-rq="order" data-pr="${esc(x.id)}">चाहियो</button>`}</div>`).join('')}</div>`:'';
let cat='';A.open.saman=async()=>{const box=$('sbox');if(!await server(box))return;await goodsP;const C=[...new Set(PR.map(x=>x.category).filter(Boolean))];if(!C.includes(cat))cat='';
 box.innerHTML=!PR.length?'<p>अहिले सामान राखिएको छैन।</p>':`<div class="tabs"><button data-ct="" aria-pressed="${!cat}">सबै</button>${C.map(c=>`<button data-ct="${esc(c)}" aria-pressed="${c===cat}">${esc(c)}</button>`).join('')}</div><div class="pg">${PR.filter(x=>!cat||x.category===cat).map(gcard).join('')}</div><p class="note src">“विज्ञापन” लेखिएको सामानका लागि विक्रेताले पैसा तिरेको हुन्छ। विषादी र औषधि कृषि प्राविधिकलाई सोधेर मात्र किन्नुहोस्।</p>`};

/* ---------- crop photos ---------- */
let REF=null,rc='';A.open.photo=async()=>{const box=$('gbox');if(!await server(box))return;try{REF??=await fetch('/ref/index.json').then(r=>r.json())}catch{return sorry(box,Error('फोटो खुलेन।'),A.open.photo)}const C=[...new Set(REF.items.map(x=>x.crop))];rc=C.includes(rc)?rc:C[0];
 box.innerHTML=`<div class="sos"><p><b>तपाईंको बारीको फोटो दिनुहोस्।</b> रोग थाहा छ भने नाम पनि लेख्नुहोस्। प्राविधिकले जाँचेपछि एआईलाई नेपालको बाली चिन्न सिकाउन प्रयोग हुन्छ।</p><button class="btn" data-rq="sample">${icon('cam')}फोटो दिनुहोस्</button></div>
 <div class="tabs">${C.map(c=>`<button data-rc="${c}" aria-pressed="${c===rc}">${c}</button>`).join('')}</div><div class="ref">${REF.items.filter(x=>x.crop===rc).map(x=>`<div><div class="q">${[1,2,3,4].map(i=>`<img src="/ref/${x.id}-${i}.jpg" alt="${esc(x.crop+', '+x.name)}" loading="lazy" width="224" height="224">`).join('')}</div><h3>${esc(x.name)}</h3></div>`).join('')}</div>
 <p class="note src">फोटो: <a href="https://github.com/spMohanty/PlantVillage-Dataset" target="_blank" rel="noopener">PlantVillage</a> (Hughes, Salathé र साथीहरू), <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>, सानो बनाइएको। यी प्रयोगशालामा खिचिएका पात हुन्, खेतमा अलि फरक देखिन सक्छ।</p>`};

/* ---------- all services ---------- */
const HUB=[['sahayak','mic','सहायक','बोलेर सोध्ने र टिप्ने'],['ledger','book','लेजर','आम्दानी र खर्चको हिसाब'],['mausam','sky','मौसम','९ दिनको पूर्वानुमान'],['bazar','cart','बजार','आजको भाउ र नजिकका पसल'],['doctor','doc','कृषि डाक्टर','पशु चिकित्सक र JTA'],['rog','leaf','रोग पहिचान','पातको फोटोबाट'],['saman','bag','कृषि सामान','बिउ, औजार र सामग्री'],['photo','cam','बाली फोटो','रोगका नमुना हेर्ने'],['yojana','plan','योजना','आम्दानी बढाउने हिसाब'],['farm','farm','मेरो फार्म','जग्गा र बालीको विवरण']];
A.open.sabai=()=>{$('hbox').innerHTML=HUB.filter(h=>A.site()?.settings.features[h[0]]!==false).map(([v,i,t,x])=>`<a href="#${v}">${icon(i)}<span><b>${t}</b>${x}</span></a>`).join('')};
A.home=async()=>{const n=$('tdy');if(!n)return;const F=A.site().settings.features,I=JSON.parse(n.dataset.items||'[]');
 if(F.mausam!==false)wx().then(w=>{const ad=advice(w)[0];if($('tw'))$('tw').innerHTML=`<div class="wx"><div class="t">${art(w.now.s)}${deg(w.now.c)}</div><div><h3 style="color:#fff">${esc(place().n)}</h3><p>${dayText(w,1)}।</p>${ad?`<p style="margin-top:10px"><b>${esc(ad[1])}।</b> ${esc(ad[2])}</p>`:''}<a class="btn gold" href="#mausam" style="margin-top:14px">९ दिनको मौसम</a></div></div>`}).catch(()=>{if($('tw'))$('tw').innerHTML='<p>मौसम अहिले आएन।</p>'});
 if(F.bazar!==false)rates().then(r=>{const L=I.map(i=>r.rows.find(x=>x.n===i)).filter(Boolean);const R=L.length?L:r.rows.slice(0,6);if($('tr'))$('tr').innerHTML=`<p class="note" style="margin-bottom:6px">कालीमाटी थोक भाउ, ${rday(r.day)}</p>${R.map(x=>`<div class="rt"><span>${esc(x.n)}<br><small>${esc(x.u)}</small></span><b>रु. ${rp(x.avg)}</b></div>`).join('')}<a class="btn" href="#bazar" style="margin-top:16px">सबै भाउ हेर्नुहोस्</a>`}).catch(()=>{if($('tr'))$('tr').innerHTML='<p>आजको भाउ अहिले आएन।</p>'})};

/* ---------- questions the assistant can answer without AI ---------- */
A.ask=async(T,text)=>{if(!A.site()||T.length>9||!navigator.onLine)return null;const on=A.site().settings.features;
 if(on.bazar!==false&&T.some(w=>/^(भाउ|भाव|रेट|मूल्य)/.test(w))&&!amounts(T).length)try{const r=await rates(),L=findRate(T,r).slice(0,5);if(!L.length&&T.length>6)return null;return{t:L.length?`कालीमाटीको थोक भाउ, ${rday(r.day)}: ${L.map(x=>`${x.n}, ${x.u==='के.जी.'?'प्रति किलो':x.u} रु. ${rp(x.avg)}`).join('; ')}। तपाईंको ठाउँमा फरक हुन सक्छ।`:'त्यो सामानको भाउ आजको सूचीमा भेटिएन। बजार पानामा सबै भाउ छ।',link:['सबै भाउ','#bazar']}}catch{return null}
 if(on.mausam!==false&&!amounts(T).length&&(T.some(w=>/^(मौसम|वर्षा|बर्षा|झरी|असिना|तुसारो)/.test(w))||T.some(w=>/^पानी/.test(w))&&T.some(w=>/^(पर्छ|पर्ला|पर्ने|पर्दैन|पर्यो|पर्‍यो|परछ|पड़|पड)/.test(w)))&&!T.some(w=>/^(रोग|बाली|रोप्|लगाउ)/.test(w)))try{const w=await wx(),i=T.some(x=>/^(भोलि|भोली)/.test(x))?1:T.some(x=>/^पर्सि/.test(x))?2:null,ad=advice(w)[0];return{t:`${where()}मा ${(i!=null?[i]:[0,1,2]).map(i=>dayText(w,i)).join('। ')}।${ad?` ${ad[1]}। ${ad[2]}`:''}`,link:['९ दिनको मौसम','#mausam']}}catch{return null}
 return null};
/* Facts given to the AI with every question: the forecast, and today's price of what was asked about. */
A.ctx=t=>{let s='';if(WX&&Date.now()-WX.got<108e5)s+=`\nमौसम पूर्वानुमान (${place().n}): ${[0,1,2,3].filter(i=>WX.days[i]).map(i=>dayText(WX,i)).join('। ')}`;if(RT){const L=findRate(asc(t).split(/[\s,।?]+/),RT).slice(0,5);if(L.length)s+=`\nकालीमाटी थोक भाउ ${rday(RT.day)}: ${L.map(x=>`${x.n} रु ${x.avg}/${x.u}`).join('; ')}`}return s};
/* After a photo check: ask a doctor when the AI is unsure or absent, show goods, and offer the photo for training. */
A.after=(d,box,plate,crop)=>{if(!A.site())return;shot=plate;const G=d?A.match([d.name,...[].concat(d.organic||[],d.chemical||[])].join(' ')).slice(0,3):[];
 box.insertAdjacentHTML('beforeend',`${!d||d.sure!=='उच्च'?`<div class="sos" style="margin:22px 0 0"><p><b>${d?'नतिजा पक्का छैन।':'काम नरोक्नुहोस्।'}</b> यही फोटो कृषि प्राविधिकलाई पठाउनुहोस्।</p><button class="btn" data-rq="ask" data-shot="1" data-tx="${esc([crop,d?.name].filter(Boolean).join(', '))}">${icon('doc')}डाक्टरलाई पठाउनुहोस्</button></div>`:''}${A.goods(G)}${d?`<p style="margin-top:18px"><button class="btn line" data-rq="sample" data-shot="1" data-cr="${esc(crop)}">यो फोटो एआईलाई सिकाउन दिनुहोस्</button></p>`:''}`)};

/* ---------- one form for every request ---------- */
let shot=null,blob=null;const b64=b=>new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result.split(',')[1]);f.onerror=no;f.readAsDataURL(b)});
async function shrink(f,max){const b=await createImageBitmap(f);for(let s=max,q=.84;;s=Math.round(s*.8),q-=.04){const k=Math.min(1,s/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=b.width*k;c.height=b.height*k;c.getContext('2d').drawImage(b,0,0,c.width,c.height);const o=await new Promise(r=>c.toBlob(r,'image/jpeg',q));if(o.size<38e4||s<300)return o}}
const inp=(id,l,v='',x='')=>`<label for="${id}">${l}<input id="${id}" value="${esc(v)}" ${x}></label>`,sel=(id,l,O,v)=>`<label for="${id}">${l}<select id="${id}">${O.map(([k,t])=>`<option value="${k}"${k===v?' selected':''}>${t}</option>`).join('')}</select></label>`,area=(id,l,v='')=>`<label for="${id}">${l}<textarea id="${id}">${esc(v)}</textarea></label>`;
function form(kind,o={}){const F=S.farm,sample=/^s/.test(S.led?.[0]?.id||'')&&F.fn==='हरि प्रसाद अधिकारी',me=S.me||{},P=PR.find(x=>x.id===o.pr),d=me.district??place().d;blob=o.shot?shot:null;
 const T={ask:'डाक्टर वा प्राविधिकलाई प्रश्न',expert:'डाक्टर वा प्राविधिक दर्ता',shop:'पसल दर्ता',order:P?.name||'सामान',sample:'बालीको फोटो दिनुहोस्'}[kind];
 const who=inp('rn','तपाईंको नाम',me.name??(sample?'':F.fn),'required autocomplete="name"')+inp('rp','फोन नम्बर',me.phone||'','required type="tel" inputmode="tel" autocomplete="tel"')+`<label for="rd">जिल्ला<select id="rd">${dOpts(d)}</select></label>`;
 const pic=`<label for="ri">फोटो${kind==='sample'?'':' (भए)'}<input id="ri" type="file" accept="image/*"${kind==='sample'&&!blob?' required':''}></label><div id="rv"></div>`;
 const body={ask:sel('rt','के को समस्या?',[['crop','बाली वा माटो'],['animal','गाईवस्तु वा पन्छी']],'crop')+area('rx','के भयो, कहिलेदेखि?',o.tx||'')+pic+who,
  expert:sel('rt','काम',Object.entries(ET).filter(x=>x[0]!=='office'),'vet')+inp('rl','दर्ता वा प्रमाणपत्र नम्बर','','required')+who+inp('ra','काम गर्ने ठाउँ')+area('rx','केको उपचार वा सल्लाह दिनुहुन्छ?'),
  shop:inp('rs','पसलको नाम','','required')+sel('rt','प्रकार',GRP.map(g=>[g[0],g[1]]),grp)+who+inp('ra','ठेगाना')+`<button class="btn line" type="button" id="rg">${icon('pin')}पसलको ठाउँ राख्नुहोस्</button>`+area('rx','के के पाइन्छ?'),
  order:`<p>${P?price(P):''}</p>`+inp('rq1','कति चाहियो?')+who+area('rx','थप कुरा'),
  sample:pic+inp('rc','बाली',o.cr||'','required list="cl"')+inp('rl','रोग वा किराको नाम (थाहा भए)')+area('rx','थप कुरा')}[kind];
 const ok={ask:'मेरो नाम, फोन, समस्या र फोटो एग्रो युगले राख्न र डाक्टर वा प्राविधिकलाई दिन मिल्छ।',expert:'स्वीकृत भएपछि मेरो नाम, काम, ठाउँ र फोन किसानले देख्न मिल्छ।',shop:'स्वीकृत भएपछि पसलको नाम, ठाउँ र फोन साइटमा देखाउन मिल्छ।',order:'मेरो नाम, फोन र ठाउँ विक्रेतालाई दिन मिल्छ।',sample:'यो फोटो मेरो हो। एआई सिकाउन र एप सुधार्न प्रयोग गर्न मिल्छ।'}[kind];
 const D=$('rq');D.innerHTML=`<form class="f" id="rf1"><h2 id="rqt" style="font-size:26px">${esc(T)}</h2>${body}<label class="ck"><input type="checkbox" id="rk" required><span>${ok}</span></label><p class="er" role="alert"></p><div class="row"><button class="btn">पठाउनुहोस्</button><button class="btn line" type="button" data-cl>रद्द</button></div></form>`;
 const show=()=>{$('rv').innerHTML=blob?`<img src="${URL.createObjectURL(blob)}" alt="छानिएको फोटो" style="max-width:160px;border-radius:8px">`:''};if($('ri')){show();$('ri').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{blob=await shrink(f,1000);show()}catch{blob=null;e.target.value='';D.querySelector('.er').textContent='यो फोटो खुलेन। JPG वा PNG छान्नुहोस्।'}}}
 let pos=null;if($('rg'))$('rg').onclick=async e=>{const b=e.currentTarget;b.disabled=true;try{await gps();pos=S.loc;b.textContent='ठाउँ राखियो'}catch(x){toast(x.message);b.disabled=false}};
 $('rf1').onsubmit=async e=>{e.preventDefault();const v=i=>$(i)?.value.trim()||'',er=D.querySelector('.er'),b=D.querySelector('.btn');er.textContent='';b.disabled=true;
  try{if(blob&&blob.size>38e4)blob=await shrink(blob,1000);const photo=blob&&$('ri')?await b64(blob):undefined;
   if(kind!=='sample'){S.me={name:v('rn'),phone:v('rp'),district:v('rd')};save()}
   const r=await fetch('/api/'+(kind==='sample'?'sample':'request'),{method:'POST',headers:{'content-type':'application/json','x-agro':'1'},body:JSON.stringify(kind==='sample'?{crop:v('rc'),label:v('rl'),note:v('rx'),photo,consent:$('rk').checked}:{kind,consent:$('rk').checked,photo,data:{name:v('rn'),phone:v('rp'),district:v('rd'),place:v('ra'),text:v('rx'),topic:v('rt'),type:v('rt'),license:v('rl'),shop:v('rs'),lat:pos?.lat,lon:pos?.lon,expert:o.to,product:o.pr,qty:v('rq1')}})}),j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||'पठाउन सकिएन। फेरि प्रयास गर्नुहोस्।');
   if(j.code){S.req=[{code:j.code,t:(kind==='ask'?v('rx'):kind==='order'?T:RK[kind]).slice(0,70)},...(S.req||[])].slice(0,20);save()}
   D.innerHTML=`<h2 id="rqt">${kind==='sample'?'फोटो पुग्यो, धन्यवाद':'अनुरोध पुग्यो'}</h2><p style="margin:12px 0 20px">${kind==='sample'?'प्राविधिकले जाँचेपछि मात्र प्रयोग हुन्छ।':kind==='ask'?'जवाफ “कृषि डाक्टर” पानाको “मेरा अनुरोध” मा आउँछ, वा फोन आउन सक्छ। पशु धेरै बिरामी छ भने नपर्खी नजिकको पशु सेवामा फोन गर्नुहोस्।':'हेरेपछि खबर गर्छौँ। स्थिति “कृषि डाक्टर” पानाको “मेरा अनुरोध” मा देखिन्छ।'}</p><button class="btn" data-cl>हुन्छ</button>`;if(!$('v-doctor').hidden)A.open.doctor()}
  catch(x){er.textContent=x instanceof TypeError?'इन्टरनेट जोडिएको छैन।':x.message;b.disabled=false}};
 D.showModal()}

document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const d=b.dataset;
 if('call' in d)track('call','doctor');if(d.pr)track('product','saman',d.pr);
 if(d.rq)form(d.rq,{to:d.to,pr:d.pr,shot:d.shot,tx:d.tx,cr:d.cr});else if('cl' in d)$('rq').close();else if(d.bt){btab=d.bt;A.open.bazar()}else if(d.gr){grp=d.gr;A.open.bazar()}else if('ct' in d){cat=d.ct;A.open.saman()}else if(d.rc){rc=d.rc;A.open.photo()}else if(d.read)speak(d.read,b);
 else if(d.doc){const C=A.chat(),i=+d.doc;form('ask',{tx:C.slice(0,i).filter(x=>x.r==='u').at(-1)?.t||''})}});
live.then(x=>{if(x){wx().catch(()=>{});rates().catch(()=>{})}});
if(A.site())A.home();const v=all('.view').find(v=>!v.hidden)?.id.slice(2);if(v)A.open[v]?.();
}
