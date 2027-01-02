/* One page where doctors, technicians, buyers and shops register, links to send them, and "find the nearest one" by voice. */
{
const A=window.AGRO,{$,esc,dev,icon,toast}=A,{place,server,gps,find,setD,known}=A.x;
const ROLE=[['vet','doc','पशु डाक्टर','पशु चिकित्सक वा पशु स्वास्थ्य प्राविधिक','expert','vet'],['jta','leaf','कृषि प्राविधिक','JTA वा कृषि विज्ञ','expert','jta'],['buyer','deal','खरिददार वा व्यापारी','पशु, दूध, तरकारी वा अन्न किन्ने'],['vetshop','bag','पशु औषधि पसल','भेटेरिनरी पसल','shop','vet'],['agrovet','cart','कृषि सामानको पसल','एग्रोभेट: बिउ, मल र औजार','shop','agro']];
const url=k=>location.origin+'/?r='+k+'#darta',tel=p=>'tel:'+String(p).replace(/[^\d+]/g,'');
const on=v=>!!A.site()&&A.site().settings.features[v]!==false;
function start(k){const r=ROLE.find(r=>r[0]===k);if(!r)return;if(k==='buyer'){A.go('kinbech');setTimeout(()=>document.querySelector('[data-kt="trade"]')?.click(),80);return}
 const b=document.createElement('button');b.dataset.rq=r[4];b.dataset.ty=r[5];b.hidden=true;document.body.append(b);b.click();b.remove()}
let once=new URLSearchParams(location.search).get('r');
A.open.darta=async()=>{const box=$('rbox');if(!await server(box))return;
 box.innerHTML=`<div class="hub">${ROLE.filter(r=>r[0]!=='buyer'||on('kinbech')).map(r=>`<button class="role" data-role="${r[0]}">${icon(r[1])}<span><b>${r[2]}</b>${r[3]}</span></button>`).join('')}</div>
 <h2 class="sec" style="font-size:26px">कसरी काम गर्छ?</h2><ol class="how"><li>माथिबाट आफ्नो काम छानेर फारम भर्नुहोस्। ठाउँको बटन थिचे किसानले सही दूरी देख्छन्।</li><li>हामी फोन र प्रमाणपत्र जाँच्छौँ।</li><li>जाँचिएपछि नजिकका किसानले तपाईंको नाम र फोन देख्छन् र सिधै फोन गर्छन्।</li></ol>
 <h2 class="sec" style="font-size:26px">चिनेका डाक्टर वा पसललाई पठाउनुहोस्</h2><p>लिङ्क खोल्नेबित्तिकै उहाँको फारम खुल्छ।</p><div class="row" style="margin-top:14px">${ROLE.map(r=>`<button class="btn line" data-send="${r[0]}">${r[2]}</button>`).join('')}</div>
 <p class="note src">दर्ता हटाउन वा सच्याउन उही फोनबाट हामीलाई खबर गर्नुहोस्। प्रमाणपत्र नम्बर किसानलाई देखाइँदैन।</p>`;
 if(once){const k=once;once=null;history.replaceState(null,'',location.pathname+location.hash);start(k)}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-role],[data-send]');if(!b)return;if(b.dataset.role)return start(b.dataset.role);
 const r=ROLE.find(r=>r[0]===b.dataset.send),t=`नमस्ते, एग्रो युग एआईमा ${r[2]} को रूपमा निःशुल्क दर्ता गर्नुहोस्। नजिकका किसानले तपाईंलाई सिधै फोन गर्छन्।`;
 if(navigator.share)navigator.share({text:t,url:url(r[0])}).catch(()=>{});else window.open('https://wa.me/?text='+encodeURIComponent(t+' '+url(r[0])),'_blank','noopener')});

/* ---------- "नजिकको पशु डाक्टर खोज" ---------- */
const WHO=[[/एग्रो\s?भेट|एग्रोभेट|(बिउ|बीउ|मल|विषादी|कृषि सामान)\S*\s*(को\s*)?(पसल|दोकान)/,'agro','एग्रोभेट'],[/(पशु औषधि|पशुको औषधि|भेटेरिनरी|भेटरिनरी)\S*\s*(को\s*)?(पसल|दोकान)/,'vet','पशु औषधि पसल'],[/पशु\S*\s*(डाक्टर|डक्टर|चिकित्सक)|भेटेरिनरी|भेटरिनरी|(डाक्टर|डक्टर)/,'animal','पशु डाक्टर'],[/(कृषि\s*)?(प्राविधिक|जेटिए|जेटीए)|JTA/i,'crop','कृषि प्राविधिक']];
const NEED=/नजिक|चाहियो|चाहिन्छ|चाहिएको|कहाँ|कहां|नम्बर|फोन|खोज|बोलाउ|बोलाइ|भेटाउ|भेटिन्छ|पाइन्छ/;
const kmT=x=>x.km==null?'':x.km<1?', नजिकै':`, करिब ${dev(Math.round(x.km))} किमि`;
const ask0=A.ask;A.ask=async(T,t)=>{const W=T.filter(w=>w!=='|');
 if(on('darta')&&W.length<12&&/दर्ता/.test(t)&&/डाक्टर|डक्टर|प्राविधिक|व्यापारी|खरिददार|पसल|एग्रोभेट|चिकित्सक/.test(t)&&!/सूचीकरण/.test(t)){const k=/व्यापारी|खरिददार/.test(t)?'buyer':/एग्रोभेट|कृषि सामान/.test(t)?'agrovet':/पसल/.test(t)?'vetshop':/प्राविधिक/.test(t)&&!/पशु/.test(t)?'jta':'vet';setTimeout(()=>{A.go('darta');if(k!=='buyer')setTimeout(()=>start(k),300)},60);return{t:'हस हजुर, दर्ता गर्ने फारम खोल्दैछु।',link:['दर्ता','#darta']}}
 const w=on('doctor')&&W.length<14&&NEED.test(t)&&!A.amounts(T).length&&!A.selling(t)&&WHO.find(w=>w[0].test(t));
 if(w&&navigator.onLine){const d=W.map(find).find(Boolean);if(d&&!known())setD(d);else if(!d&&!known())try{await gps()}catch{return{t:`तपाईं कुन जिल्लामा हुनुहुन्छ? “झापामा ${w[2]} चाहियो” भनेर भन्नुस् न।`,link:['जिल्ला छान्नुहोस्',w[1]==='agro'||w[1]==='vet'?'#bazar':'#doctor']}}
  const c=d&&DIST.find(x=>x[0]===d),p=c&&place().d!==d?{d,lat:c[1],lon:c[2]}:place();try{const shop=w[1]==='agro'||w[1]==='vet',r=await fetch(shop?`/api/near?lat=${p.lat}&lon=${p.lon}&type=${w[1]}&d=${encodeURIComponent(p.d)}`:`/api/experts?for=${w[1]}&lat=${p.lat}&lon=${p.lon}&d=${encodeURIComponent(p.d)}`);if(!r.ok)throw 0;const j=await r.json(),L=(shop?[...j.own,...(j.far||[]),...j.osm]:[...j.here,...(j.near||[])]).slice(0,3),F=L.find(x=>x.phone);
   if(L.length)return{t:`${p.d} नजिकको ${w[2]}: ${L.map(x=>`${x.name}${x.place||x.addr?', '+(x.place||x.addr):''}${kmT(x)}${x.phone?', फोन '+dev(x.phone):''}`).join('। ')}।`,link:F?[F.name+'लाई फोन',tel(F.phone)]:['सबै हेर्नुहोस्',shop?'#bazar':'#doctor']};
   const V=/पशु|भेटेरिनरी/,O=shop?[]:j.all.filter(x=>x.phone&&V.test(x.name+x.place)===(w[1]==='animal')),o=O.find(x=>/हटलाइन/.test(x.name))||O[0];return{t:`${p.d} वरपर दर्ता भएको ${w[2]} अहिले छैन।${o?` ${o.name}मा फोन गर्नुस्, ${dev(o.phone)}।`:' Google Maps मा हेर्न बजार पाना खोल्नुस्।'}${w[1]==='animal'?' पशु धेरै बिरामी छ भने पालिकाको पशु सेवामा तुरुन्त जानुस्।':''}`,link:o?[o.name,tel(o.phone)]:['नजिकका पसल','#bazar']}}catch{}}
 return ask0(T,t)};
if(location.hash==='#darta')A.open.darta();
}
