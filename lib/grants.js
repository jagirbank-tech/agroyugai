// Government support for farmers: notices of the National Agriculture Modernization Program (namp.gov.np, before: PMAMP)
// with their last dates, read from the website of each district office, plus a few lasting schemes kept in the admin panel.
// There is no government API for applying, so every notice leads to the official page or form.
const DIST = require('../public/districts.js');
const asc = s => String(s ?? '').replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d));
const dev = s => String(s).replace(/\d/g, d => '०१२३४५६७८९'[d]);
const MN = ['वैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज', 'कात्तिक', 'मंसिर', 'पुस', 'माघ', 'फागुन', 'चैत'];
const BS = { 2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], 2084: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30], 2085: [31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30], 2086: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], 2087: [31, 31, 32, 31, 31, 31, 30, 30, 29, 30, 30, 30], 2088: [30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30], 2089: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30] };
// Today in Nepal as 20830917.
function today(t = Date.now()) { let n = Math.floor((t + 20700000) / 864e5) - Date.UTC(2026, 3, 14) / 864e5; for (const y in BS) for (let m = 0; m < 12; m++) { if (n < BS[y][m]) return y * 1e4 + (m + 1) * 100 + n + 1; n -= BS[y][m]; } return 99999999; }
const say = n => `${MN[Math.floor(n / 100) % 100 - 1]} ${dev(n % 100)}`;
const back = (n, m) => { const k = Math.floor(n / 1e4) * 12 + Math.floor(n / 100) % 100 - 1 - m; return Math.floor(k / 12) * 1e4 + (k % 12 + 1) * 100 + n % 100; };
const months = n => Math.floor(n / 1e4) * 12 + Math.floor(n / 100) % 100 + n % 100 / 30;

// District office, the districts it serves, its office telephone (from namp.gov.np/piu-list-pmamp).
const OFF = `taplejung|ताप्लेजुङ,पाँचथर|024-460699
sankhuwasabha,sankhuwasava|सङ्खुवासभा,भोजपुर|029-562855
okhaldhunga,ok|ओखलढुङ्गा,सोलुखुम्बु|037-520711
khotang|खोटाङ,उदयपुर|036-420741
tehrathum,terhathum,terathum|तेह्रथुम,धनकुटा|026-404190
ilam|इलाम|027-523808
jhapa|झापा|023-453188
morang|मोरङ,सुनसरी|021-503040
siraha|सिराहा,सप्तरी|033-545166
dhanusha,dhanusa|धनुषा,महोत्तरी|041-420424
sarlahi,saralahi|सर्लाही,रौतहट|046-520416
bara|बारा,पर्सा|053-411028
sindhupalchowk,sindhupalchok|सिन्धुपाल्चोक,काभ्रेपलाञ्चोक|011-620370
nuwakot|नुवाकोट,रसुवा|010-560216
dhading|धादिङ|010-520901
bhaktapur|भक्तपुर,काठमाडौँ,ललितपुर|01-5708100
ramechhap|रामेछाप,दोलखा|048-540562
sindhuli|सिन्धुली|047-692027
chitwan|चितवन,मकवानपुर|056-493312
gorkha|गोरखा,तनहुँ|064-420316
lamjung|लमजुङ,मनाङ|066-521476
nawalparasieast,nawalpur,nawalparasi|नवलपरासी पूर्व|078-541123
kaski|कास्की|061-583613
mustang|मुस्ताङ,म्याग्दी|069-440130
syangja|स्याङ्जा|
baglung|बागलुङ,पर्वत|068-524402
rukumeast,rukum|पूर्वी रुकुम,रोल्पा|088-413114
pyuthan|प्युठान|086-420052
gulmi|गुल्मी|079-520867
arghakhanchi|अर्घाखाँची|077-420533
palpa|पाल्पा|075-521180
rupandehi|रुपन्देही,नवलपरासी पश्चिम|071-570201
kapilvastu,kapilbastu,kapilwastu|कपिलवस्तु|076-550347
dang|दाङ|082-417070
bardiya|बर्दिया,बाँके|084-460149
dolpa|डोल्पा|087-594488
mugu|मुगु|087-460297
humla|हुम्ला|087-680065
jumla|जुम्ला,कालिकोट|087-520666
jajarkot,jajarkot2|जाजरकोट|089-430377
salyan|सल्यान,पश्चिम रुकुम|088-400227
surkhet|सुर्खेत,दैलेख|083-525324
bajhang|बझाङ|092-421304
darchula|दार्चुला,बैतडी|093-420141
dadeldhura|डडेलधुरा,डोटी|096-410092
achham,accham|अछाम,बाजुरा|097-620084
kailali|कैलाली|091-522997
kanchanpur|कञ्चनपुर|099-525991`.split('\n').map(l => { const [s, d, phone] = l.split('|'); return { id: s.split(',')[0], hosts: ['piu', 'vzone', 'szone'].flatMap(p => s.split(',').map(x => `${p}${x}.pmamp.gov.np`)), d: d.split(','), phone }; });
const NAT = { id: 'namp', hosts: ['namp.gov.np'], d: [], phone: '01-5420346' };
const office = d => OFF.find(o => o.d.includes(d));

// Calls that a farmer, group or cooperative can answer. Tenders, price quotes, staff notices and results are left out.
const NOT = /[शस]ि?ल\s*बन्दी|बोलपत्र|दर\s*रेट|मौ?जु?ू?दा|लिलाम|करार|पदपूर्ति|परामर्शदाता|नतिजा|पु[नर]+\S*गठन|छनो?ौ?ट|सार्वजनिकीकरण|(कृषक|समूह|समुह|फर्म|सहकारी|कम्पनी)\S*को विवरण|स्वीकृत भएका|सम्झौता|बिदा|आशयपत्र|इन्टर्न|कर्मचारी|अधिकृतस्तर|गुनासो|स्वत|घर\s*भाडा|सवारी|विवरण उपलब्ध|मूल्य\s*सूची|सूची\s*दर्ता|रद्द/;
const WANT = /प्र?स्?ताव|आवेदन|निवेदन|दरखास्त|आह्?[वर]ान|आव्हान|अनुदान|सहभाग|तालिम|माग\s*(पत्र|फारम)|सू?ु?चिकृत|सूचीकृत|समर्थन मूल्य|सहयोग|वितरण|किसान सू?ु?ची?िकरण/;
const tidy = s => unent(String(s).replace(/<[^>]+>/g, ' ')).replace(/[\u200b-\u200d\ufeff]/g, '').normalize('NFC').replace(/\s+/g, ' ').trim();
const unent = s => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#039;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const bsd = s => { const m = /(20[789]\d)\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{1,2})/.exec(asc(s)); return m && +m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 32 ? m[1] * 1e4 + m[2] * 100 + +m[3] : null; };
// Rows of the table "बिषय | जारी मिति | फाईल | अन्तिम म्याद".
function rows(html, base) {
  const out = [];
  for (const [, tr] of html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const C = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(m => m[1]); if (C.length < 4) continue;
    const title = tidy(C[0]), issued = bsd(tidy(C[1])), last = tidy(C[C.length - 1]); if (title.length < 8 || !issued) continue;
    let file = ''; try { const h = /href\s*=\s*["']([^"']+)["']/i.exec(C.slice(2).join(' ')); if (h) { const u = new URL(unent(h[1]), base); if (/^https?:$/.test(u.protocol) && /\.gov\.np$/.test(u.hostname)) file = u.href; } } catch {}
    out.push({ title: title.slice(0, 400), issued, due: bsd(last), closed: /closed|बन्द|समाप्त/i.test(last), file });
  }
  // Some offices use another site builder: headings that link to /document/…, each followed by its date and without a last date.
  if (!out.length) for (const [, h, t, d] of html.matchAll(/<h\d[^>]*>\s*<a[^>]+href\s*=\s*["']([^"']*\/document\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>\s*<\/h\d>([\s\S]{0,400})/gi)) {
    const title = tidy(t), issued = bsd(tidy(d)); let file = ''; try { const u = new URL(unent(h), base); if (/\.gov\.np$/.test(u.hostname)) file = u.href; } catch {}
    if (title.length > 7 && issued && file && !/फारम|निर्देशिका|म्यानुअल|दस्तावेज|कार्यविधि|प्रगति|प्रकाशन/.test(title) && !out.some(x => x.title === title)) out.push({ title: title.slice(0, 400), issued, due: null, closed: false, file });
  }
  return out;
}
const fit = t => WANT.test(t) && !NOT.test(t);

const SCHEMES = [
  { id: 'suchikaran', name: 'किसान सूचीकरण नम्बर', about: 'सरकारी अनुदान र सहायता लिन यो नम्बर चाहिन्छ। पहिले यही काम गर्नुहोस्। निःशुल्क हेल्पलाइनमा फोन गरेर पनि सोध्न सकिन्छ।',
    steps: ['“दर्ता फारम” खोलेर नाम नेपालीमा, नागरिकता नम्बर, मोबाइल नम्बर र खेतीको विवरण भर्नुहोस्।', 'आफ्नो वडा वा पालिकाबाट विवरण प्रमाणित गराउनुहोस्।', '“मेरो आवेदनको स्थिति” मा मोबाइल नम्बर र जन्म मिति राखेर कहाँ पुग्यो हेर्नुहोस्।', 'आफैं भर्न गाह्रो भए नागरिकता लिएर पालिकाको कृषि शाखामा जानुहोस्।'],
    btn: 'दर्ता फारम', href: 'https://farmer.moald.gov.np/register/', btn2: 'मेरो आवेदनको स्थिति', href2: 'https://farmer.moald.gov.np/status/', phone: '16600195000', match: ['सूचीकरण', 'सुचीकरण', 'सूचिकरण', 'सुचिकरण', 'किसान कार्ड', 'परिचयपत्र', 'परिचय पत्र', 'किसान नम्बर'], source: 'किसान सूचीकरण प्रणाली, कृषि, वन तथा पर्यावरण मन्त्रालय', srcHref: 'https://farmer.moald.gov.np/' },
  { id: 'bima', name: 'बाली र पशु बीमामा अनुदान', about: 'बीमा शुल्कको ८० प्रतिशतसम्म सरकारले तिर्छ। १ करोड रुपैयाँसम्मको बीमामा ८० प्रतिशत, त्यसभन्दा माथि ५० प्रतिशत। शुल्क १० हजार भए ८० प्रतिशत अनुदानमा तपाईंले २ हजार मात्र तिर्नुहुन्छ।',
    steps: ['पालिकाको कृषि वा पशु शाखामा सोधेर बीमा कम्पनी वा अभिकर्ता भेट्नुहोस्।', 'किन्नुअघि कुन नोक्सानी समेटिन्छ र कति पाइन्छ सोध्नुहोस्।', 'नोक्सानी भए फोटो खिचेर तुरुन्तै बीमा कम्पनीलाई खबर गर्नुहोस्।'],
    btn: 'बीमा प्राधिकरणको पोर्टल', href: 'https://alis.nia.gov.np/public', btn2: '', href2: '', phone: '16600156789', match: ['बीमा', 'बिमा'], source: 'बीमाको प्रिमियममा अनुदान कार्यविधि २०८३ (भदौ १ देखि), वाणिज्य न्युज; फोन: नेपाल बीमा प्राधिकरण', srcHref: 'https://banijyanews.com/artha/245341/' },
  { id: 'karja', name: 'सस्तो ब्याजको कृषि कर्जा', about: 'कृषि र पशुपन्छी व्यवसायका लागि ५ करोडसम्मको सहुलियतपूर्ण कर्जामा सरकारले ब्याजको ३ प्रतिशत बिन्दु अनुदान दिन्छ, बढीमा ५ वर्ष। कति पाउने भन्ने बैंकले जाँचेर टुङ्गो लगाउँछ।',
    steps: ['बैंकमा “सहुलियतपूर्ण कृषि कर्जा” भनेर सोध्नुहोस्। कागजपत्र बैंकपिच्छे सोध्नुहोस्।', 'दर्ता भएको व्यवसाय र प्यान नम्बर चाहिन्छ।', 'आम्दानी र खर्चको हिसाब तयार राख्नुहोस्। यो एपको लेजर र योजना काम लाग्छ।', 'किस्ता तिर्न सकिने हिसाब मिले मात्र कर्जा लिनुहोस्।'],
    btn: 'नेपाल राष्ट्र बैंक', href: 'https://www.nrb.org.np/', btn2: '', href2: '', phone: '', match: ['सहुलियतपूर्ण कर्जा', 'कृषि कर्जा', 'कृषि ऋण', 'कर्जा', 'ऋण'], source: 'सहुलियतपूर्ण कर्जाका लागि ब्याज अनुदानसम्बन्धी कार्यविधि (दोस्रो संशोधन २०८३), BFIS News', srcHref: 'https://bfisnews.com/news/details/13556' },
  { id: 'gunaso', name: 'अनुदानमा ठगी वा ढिलाइ भए', about: 'अनुदान दिलाइदिन्छु भनी कसैले पैसा मागे नदिनुहोस्। गुनासो नेपाल सरकारको “हेलो सरकार” मा राख्न सकिन्छ।', steps: [], btn: 'हेलो सरकारमा गुनासो', href: 'https://gunaso.opmcm.gov.np/', btn2: '', href2: '', phone: '', match: ['गुनासो', 'हेलो सरकार'], source: 'हेलो सरकार, प्रधानमन्त्री तथा मन्त्रिपरिषद्को कार्यालय', srcHref: 'https://gunaso.opmcm.gov.np/' },
];

exports.make = ({ q, sha, limit, bad, need, audit }) => {
  const PROTO = process.env.GRANTS_BASE; // tests only
  async function migrate(q) {
    if ((await q(`select 1 from agro_items where kind='meta' and id='mod8'`)).rowCount) return;
    const put = (kind, id, data, pos) => q(`insert into agro_items(kind,id,data,pos,updated_by) values($1,$2,$3,$4,'seed') on conflict do nothing`, [kind, id, JSON.stringify(data), pos]);
    for (const [i, { id, ...x }] of SCHEMES.entries()) await put('scheme', id, x, i);
    await put('menu', 'f-anudan', { place: 'footer', label: 'सरकारी अनुदान', href: '#anudan', icon: 'gov' }, 20);
    const p = (await q(`select pos from agro_items where kind='section' and id='sell'`)).rows[0]?.pos ?? 2;
    await q(`update agro_items set pos=pos+1 where kind='section' and pos>$1`, [p]);
    await put('section', 's-anudan', { type: 'text', title: 'सरकारी अनुदान कहाँ खुला छ, यहीँ हेर्नुहोस्', text: 'तपाईंको जिल्लामा निवेदन खुला भएका कार्यक्रम, अन्तिम मिति र सरकारी फारमको सिधा लिङ्क। “मेरो जिल्लामा के अनुदान छ?” भनेर बोले पनि हुन्छ।', btn: 'अनुदान हेर्नुहोस्', href: '#anudan', bg: 'pale', image: '' }, p + 1);
    const e = (await q(`select data from agro_items where kind='setting' and id='examples'`)).rows[0]; // the saved list stays as the admin left it, with one more example
    if (e?.data?.list && !e.data.list.some(x => /अनुदान/.test(x))) await q(`update agro_items set data=$1 where kind='setting' and id='examples'`, [JSON.stringify({ ...e.data, list: [...e.data.list, 'मेरो जिल्लामा के अनुदान खुला छ?'] })]);
    await put('meta', 'mod8', { v: 1 }, 0);
  }

  async function page(host, path) {
    const u = PROTO ? `${PROTO}/${host}${path}` : `https://${host}${path}`;
    const r = await fetch(u, { signal: AbortSignal.timeout(14000), headers: { 'User-Agent': 'AgroYugAI/1.0 (+https://agroyugai-website.vercel.app/about)' } }); if (!r.ok) throw Error('http ' + r.status);
    const t = await r.text(); const L = rows(t, `https://${host}/`); if (!L.length) throw Error('no notices'); return L;
  }
  async function visit(o) {
    let err = ''; const known = (await q('select host from agro_grant_offices where id=$1', [o.id])).rows[0]?.host;
    for (const h of known ? [known] : o.hosts) try {
      const L = await page(h, '/notice').catch(e => { if (/^(http|no notices)/.test(e.message)) return page(h, '/'); throw e; });
      for (const x of L) await q(`insert into agro_grants(id,office,title,issued,due,closed,fit,file) values($1,$2,$3,$4,$5,$6,$7,$8) on conflict(id) do update set due=$5,closed=$6,fit=$7,file=$8,seen=now()`, [sha(o.id + '|' + x.title + '|' + x.issued), o.id, x.title, x.issued, x.due, x.closed, fit(x.title), x.file]);
      await q(`insert into agro_grant_offices(id,host,ts,ok,n,err) values($1,$2,now(),now(),$3,'') on conflict(id) do update set host=$2,ts=now(),ok=now(),n=$3,err=''`, [o.id, h, L.length]); return true;
    } catch (e) { err = String(e.cause?.code || e.message).slice(0, 160); }
    await q(`insert into agro_grant_offices(id,ts,err) values($1,now(),$2) on conflict(id) do update set ts=now(),err=$2`, [o.id, 'v2 ' + err]); return false;
  }
  // Offices not looked at for eight hours, six at a time. Failed ones are tried again after an hour.
  async function fill(ms = 30000) {
    if (!(await q(`insert into agro_cache(key,data,exp) values('grants-run','{}',now()+interval '50 seconds') on conflict(key) do update set exp=now()+interval '50 seconds' where agro_cache.exp<now() returning key`)).rowCount) return { busy: true };
    const end = Date.now() + ms, old = new Map((await q(`select id,(ok is not null and ts>now()-interval '8 hours' and ok=ts) or ts>now()-interval '1 hour' and err like 'v2 %' fresh,ts from agro_grant_offices`)).rows.map(x => [x.id, x]));
    const Q = [NAT, ...OFF].filter(o => !old.get(o.id)?.fresh).sort((a, b) => +(old.get(a.id)?.ts || 0) - +(old.get(b.id)?.ts || 0)); let n = 0, ok = 0;
    await Promise.all(Array.from({ length: 6 }, async () => { while (Q.length && Date.now() < end - 15000) { const o = Q.shift(); n++; if (await visit(o)) ok++; } }));
    return { n, ok, left: Q.length };
  }

  // What the admin chose comes before the rules; the rules are applied when reading, so that a better rule also cleans older rows.
  const TIME = `not closed and (due>=$1 or due is null and issued>=$2)`, ok = x => x.pick ?? fit(x.title);
  async function open() {
    const t = today(), L = (await q(`select id,office,title,issued,due,file,pick from agro_grants where ${TIME} order by due nulls last,issued desc`, [t, back(t, 3)])).rows.filter(ok);
    const H = new Map((await q('select id,host,ok from agro_grant_offices')).rows.map(x => [x.id, x]));
    return { today: t, at: [...H.values()].reduce((m, x) => x.ok && +x.ok > m ? +x.ok : m, 0) || null, rows: L.map(({ pick, ...x }) => ({ ...x, d: (OFF.find(o => o.id === x.office) || NAT).d, page: `https://${H.get(x.office)?.host || NAT.hosts[0]}/notice`, left: x.due ? Math.round((months(x.due) - months(t)) * 30) : null })), host: id => H.get(id)?.host, seen: id => !!H.get(id)?.ok };
  }
  let sc = [], scAt = 0;
  const schemes = async () => { if (Date.now() - scAt > 30000) { sc = (await q(`select id,data from agro_items where kind='scheme' and visible order by pos,id`)).rows.map(x => ({ id: x.id, ...x.data })); scAt = Date.now(); } return sc; };

  async function api(r, a) {
    if (a !== 'grants' || r.method !== 'GET') return;
    if (!limit('g' + r.ip, 60, 60000)) throw bad(429, 'केही बेरपछि प्रयास गर्नुहोस्');
    if (r.query.stat) return { json: { run: r.query.stat === 'run' ? await fill(40000) : undefined, offices: (await q('select id,host,ts,ok,n,err from agro_grant_offices order by id')).rows, counts: (await q(`select count(*)::int n from agro_grants`)).rows[0], open: (await open()).rows.length } };
    const o = await open(), d = String(r.query.d || ''), f = office(d), { host, seen, ...j } = o;
    return { json: { ...j, office: f ? { d: f.d, phone: f.phone, url: host(f.id) ? `https://${host(f.id)}/` : '', read: seen(f.id) } : null, schemes: await schemes() } };
  }

  // What the assistant is given when the question is about government support.
  const ASK = /अनुदान|सहुलियत|सब्सिडी|कृषि (ऋण|कर्जा)|ऋण|कर्जा|ब[ीि]मा|स[ूु]च[ीि]करण|किसान (कार्ड|परिचय)|सरकारी (सहायता|सहयोग|योजना|कार्यक्रम)/;
  async function prompt(text, loc) {
    if (!ASK.test(text || '')) return '';
    const o = await open(), P = s => s.replace(/[ँं\s]/g, ''), D = DIST.find(d => P(text).includes(P(d[0]).slice(0, 6))) || (Array.isArray(loc) && +loc[0] ? [...DIST].sort((a, b) => (a[1] - loc[0]) ** 2 + (a[2] - loc[1]) ** 2 - (b[1] - loc[0]) ** 2 - (b[2] - loc[1]) ** 2)[0] : null), d = D?.[0];
    const mine = o.rows.filter(x => !x.d.length || d && x.d.includes(d)), L = (d ? mine : o.rows).slice(0, 8), f = d && office(d);
    return `\n\nसरकारी अनुदान र सहायता (आज ${say(o.today)}):\n${(await schemes()).map(s => `[${s.name}] ${s.about} ${(s.steps || []).join(' ')}${s.phone ? ' फोन ' + s.phone : ''}`).join('\n')}\n${d ? d + 'मा' : 'नेपालभरि'} अहिले निवेदन खुला भएका सूचना: ${L.length ? L.map(x => `“${x.title}”${x.due ? ' म्याद ' + say(x.due) + 'सम्म' : ''}`).join('; ') : f && !o.seen(f.id) ? 'यो जिल्लाको कार्यालयको सूचना अहिले पढ्न सकिएको छैन' : 'हाम्रो सूचीमा अहिले छैन'}।${f?.phone ? ` जिल्लाको कार्यक्रम कार्यालय फोन ${f.phone}।` : ''}\nयहाँ नभएको अनुदानको नाम, रकम, योग्यता वा मिति अनुमान नगर। अनुदान पक्का पाइन्छ नभन। फारम र लिङ्क एपको “सरकारी अनुदान” पानामा छ भन। नागरिकता नम्बर नसोध।`;
  }

  async function admin(r, u, [a, b]) {
    if (a !== 'grants') return; need(u, 'editor');
    if (r.method === 'GET') { const t = today(); return { json: { today: t, offices: [NAT, ...OFF].map(o => ({ id: o.id, d: o.d })), state: (await q('select id,host,ts,ok,n,err from agro_grant_offices')).rows, rows: (await q(`select id,office,title,issued,due,closed,file,pick,(${TIME}) live from agro_grants where issued>=$2 or ${TIME} order by issued desc limit 400`, [t, back(t, 3)])).rows.map(({ pick, live, ...x }) => ({ ...x, open: live && ok({ ...x, pick }) })).sort((a, b) => b.open - a.open) } }; }
    if (r.method === 'POST' && b === 'run') return { json: await fill(40000) };
    if (r.method === 'PUT') { const x = (await q('update agro_grants set pick=$2 where id=$1 returning title', [b, r.body?.visible === true])).rows[0]; if (!x) throw bad(404, 'भेटिएन'); await audit(r, u.email, 'update', 'grant', x.title, null, { visible: r.body?.visible === true }); return { json: { ok: true } }; }
  }
  return { migrate, fill, open: api, prompt, admin };
};
exports.tables = `
  create table if not exists agro_grants(id text primary key, office text not null, title text not null, issued int not null, due int, closed boolean not null default false, fit boolean not null, visible boolean not null default true, file text not null default '', seen timestamptz not null default now());
  alter table agro_grants add column if not exists pick boolean;
  create index if not exists agro_grants_open on agro_grants(fit,due);
  create table if not exists agro_grant_offices(id text primary key, host text, ts timestamptz not null default now(), ok timestamptz, n int, err text not null default '')`;
exports.test = { today, back, rows, fit, bsd, OFF, office, DIST };
