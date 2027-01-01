/* "एप राख्नुहोस्" beside the logo. Android and computers: one tap opens the browser's own install window. iPhone: the steps, because Apple has no such window. */
(()=>{
const b=document.getElementById('inst'),UA=navigator.userAgent;if(!b)return;
const IOS=/iPhone|iPad|iPod/.test(UA)||/Macintosh/.test(UA)&&navigator.maxTouchPoints>1,ANDROID=/Android/.test(UA),INAPP=/FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|TikTok|musical_ly|; wv\)/i.test(UA);
const inside=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,here=!window.claude&&/^https?:$/.test(location.protocol);
const keep=v=>{try{if(v===undefined)return localStorage.agro_app;localStorage.agro_app=v}catch{}};
if(here&&'serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
let ask=null;b.hidden=!here||inside||keep()==='1';
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;keep('');b.hidden=inside});
addEventListener('appinstalled',()=>{ask=null;keep('1');b.hidden=true;window.AGRO?.track('install',location.hash.slice(1)||'home');window.AGRO?.toast('एप फोनमा राखियो')});
const SHARE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M8 6.500L12 3l4 3.500M7 10H5v11h14V10h-2"/></svg>',PLUS='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.500v7M8.500 12h7"/></svg>',DOTS='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5.500v.01M12 12v.01M12 18.500v.01"/></svg>',OK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
function steps(){const A=window.AGRO,own=A&&!A.sampleFarm(),D=document.getElementById('rq');let L,more='';
 if(INAPP){L=IOS?[[DOTS,'माथि वा तलको ••• थिच्नुहोस्'],[OK,'“Open in Safari” वा “Open in browser” छान्नुहोस्'],[SHARE,'त्यहाँ फेरि “एप राख्नुहोस्” थिच्नुहोस्']]:[];if(ANDROID)more=`<p>Facebook वा Messenger भित्रबाट एप राख्न मिल्दैन।</p><p style="margin:14px 0"><a class="btn" href="intent://${location.host}/#Intent;scheme=https;package=com.android.chrome;end">Chrome मा खोल्नुहोस्</a></p>`}
 else if(IOS)L=[[SHARE,'Safari को Share चिन्ह थिच्नुहोस्। नदेखिए पहिले ••• थिच्नुहोस्'],[PLUS,'तल सारेर “Add to Home Screen” छान्नुहोस्'],[OK,'माथिको “Add” थिच्नुहोस्']];
 else if(ANDROID)L=[[DOTS,'ब्राउजरको मेनु (तीन थोप्ला वा धर्का) थिच्नुहोस्'],[PLUS,'“Install app” वा “Add to Home screen” छान्नुहोस्'],[OK,'“Install” थिच्नुहोस्']];
 else L=[[PLUS,'Chrome वा Edge मा ठेगाना पट्टीको दायाँको Install चिन्ह थिच्नुहोस्'],[OK,'“Install” थिच्नुहोस्। चिन्ह नभए एप पहिले नै राखिएको हुन सक्छ']];
 if(IOS&&own)more+='<p class="note">iPhone मा एपको लेजर Safari भन्दा अलग रहन्छ। अहिलेसम्मको हिसाब एपमा ल्याउन दुवैतिर Gmail बाट लगइन गर्नुहोस्।</p>';
 D.innerHTML=`<h2 id="rqt" style="font-size:26px">एग्रो युग एप राख्नुहोस्</h2>${L.length?`<ol class="ins">${L.map(x=>`<li>${x[0]}<span>${x[1]}</span></li>`).join('')}</ol>`:''}${more}<p style="margin-top:18px"><button class="btn line" data-cl>ठीक छ</button></p>`;D.showModal()}
b.onclick=async()=>{if(!ask)return steps();const e=ask;ask=null;try{e.prompt();if((await e.userChoice).outcome==='accepted')b.hidden=true}catch{steps()}};
})();
