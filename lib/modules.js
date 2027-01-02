// Weather, market prices, nearby shops, Krishi Doctor, farm goods and training photos.
const fs = require('fs'), path = require('path'), DIST = require('../public/districts.js');
const UA = 'AgroYugAI/1.0 https://agroyugai-website.vercel.app';
const PHONE = /^\+?[\d][\d -]{5,17}$/;
exports.EXPERT = ['vet', 'vetjt', 'jta', 'agro', 'office'];
exports.SHOP = ['sabji', 'kirana', 'mart', 'agro', 'vet'];
exports.KINDS = ['expert', 'shop', 'product', 'know', 'scheme'];
const REQ = ['ask', 'expert', 'shop', 'order'], STATUS = ['new', 'open', 'done', 'no'];

exports.tables = `
  create table if not exists agro_cache(key text primary key, data jsonb, ts timestamptz not null default now(), exp timestamptz not null);
  create table if not exists agro_rates(day int, item text, unit text, min numeric, max numeric, avg numeric, pos int, primary key(day,item));
  create table if not exists agro_places(id text primary key, type text not null, name text not null, lat double precision not null, lon double precision not null, phone text, addr text);
  create index if not exists agro_places_ll on agro_places(lat,lon);
  create table if not exists agro_requests(id bigserial primary key, code text unique not null, ts timestamptz not null default now(), kind text not null, data jsonb not null, photo bytea, status text not null default 'new', expert text, reply text not null default '', ip text, updated_at timestamptz not null default now(), updated_by text);
  create index if not exists agro_requests_ts on agro_requests(ts desc);
  create table if not exists agro_samples(id bigserial primary key, ts timestamptz not null default now(), crop text not null, label text not null default '', note text not null default '', photo bytea not null, status text not null default 'new', ip text, updated_by text);
  create index if not exists agro_samples_crop on agro_samples(crop,status)`;

exports.make = ({ q, tx, bad, clean, rid, sha, limit, audit, need, D }) => {
  /* ---------- first content of these modules, added once to sites that already exist ---------- */
  async function migrate(q) {
    const put = (kind, id, data, pos) => q(`insert into agro_items(kind,id,data,pos,updated_by) values($1,$2,$3,$4,'seed') on conflict do nothing`, [kind, id, JSON.stringify(data), pos]);
    const first = async id => !(await q(`select 1 from agro_items where kind='meta' and id=$1`, [id])).rowCount;
    if (await first('mod3')) { for (const [i, x] of require('./knowledge').know.entries()) await put('know', x.id, x.data, i); await put('meta', 'mod3', { v: 1 }, 0);
      // The AI settings that nobody changed move to the new defaults.
      const a = (await q(`select data from agro_items where kind='setting' and id='ai'`)).rows[0]?.data, N = D.settings.ai;
      if (a) { if (/^gemini-3\.[56]-flash$/.test(a.model || '')) a.model = N.model; if (a.perUser === 20) a.perUser = N.perUser; if (/^तिमी नेपाली किसानको कृषि सल्लाहकार हौ। सरल नेपालीमा, पक्का/.test(a.system || '')) a.system = N.system; await q(`update agro_items set data=$1 where kind='setting' and id='ai'`, [JSON.stringify(a)]); } }
    if (await first('mod4')) { for (const x of require('./knowledge').know) if (/बोराको मल/.test(x.data.text)) await q(`update agro_items set data=$1 where kind='know' and id=$2 and updated_by='seed'`, [JSON.stringify(x.data), x.id]); await put('meta', 'mod4', { v: 1 }, 0); }
    if (await first('mod5')) { // a better speaking model and everyday wording, where nobody changed them
      const a = (await q(`select data from agro_items where kind='setting' and id='ai'`)).rows[0]?.data, N = D.settings.ai;
      if (a) { if (a.ttsModel === 'gemini-3.8-flash-lite-tts') a.ttsModel = N.ttsModel; if (/^तिमी नेपाली किसानको अनुभवी कृषि र पशु सल्लाहकार हौ। शुद्ध, सरल नेपालीमा/.test(a.system || '')) a.system = N.system; await q(`update agro_items set data=$1 where kind='setting' and id='ai'`, [JSON.stringify(a)]); }
      await put('meta', 'mod5', { v: 1 }, 0); }
    if (await first('mod7')) { // Agriculture Diary 2083 and the NARC crop guides; the old millet figures give way to the newer ones
      for (const [i, x] of require('./know2').know.entries()) await put('know', x.id, x.data, 100 + i);
      await q(`update agro_items set visible=false where kind='know' and id='millet' and updated_by='seed'`); await put('meta', 'mod7', { v: 1 }, 0); }
    if (await first('mod9')) { // one page where doctors, technicians, buyers and shops register
      await put('menu', 'f-darta', { place: 'footer', label: 'डाक्टर, व्यापारी र पसल दर्ता', href: '#darta', icon: 'farm' }, 21);
      const p = (await q(`select max(pos) p from agro_items where kind='section' and id in ('s-anudan','sell')`)).rows[0]?.p ?? 3; await q(`update agro_items set pos=pos+1 where kind='section' and pos>$1`, [p]);
      await put('section', 's-darta', { type: 'text', title: 'डाक्टर, प्राविधिक, व्यापारी वा पसल हुनुहुन्छ?', text: 'एक पटक दर्ता गर्नुहोस्। जाँचेपछि नजिकका किसानले तपाईंको फोन नम्बर देख्छन् र सिधै सम्पर्क गर्छन्। दर्ता निःशुल्क छ।', btn: 'दर्ता गर्नुहोस्', href: '#darta', bg: 'w', image: '' }, p + 1);
      // The department had the toll-free number of the insurance authority; its own one is on its tender notice of October 2025.
      const N = D.experts.find(x => x.id === 'dls'); await q(`update agro_items set data=$1 where kind='expert' and id='dls' and data->>'phone'='16600156789' and updated_by='seed'`, [JSON.stringify(N.data)]);
      await put('expert', 'nva', D.experts.find(x => x.id === 'nva').data, 2);
      await put('meta', 'mod9', { v: 1 }, 0); }
    if (!await first('mod2')) return;
    await q(`update agro_items set visible=false where kind='menu' and id in ('h-yojana','h-rog','h-farm') and updated_by='seed'`);
    for (const [i, m] of D.menus2.entries()) await put('menu', m.id, m.data, 20 + i);
    await q(`update agro_items set pos=pos+1 where kind='section' and pos>=1`);
    await put('section', D.today.id, D.today.data, 1);
    for (const [i, x] of D.experts.entries()) await put('expert', x.id, x.data, i);
    for (const [i, x] of D.products.entries()) await put('product', x.id, x.data, i);
    await put('meta', 'mod2', { v: 1 }, 0);
  }

  /* ---------- a small cache in the database: fresh copy first, old copy when the source is down ---------- */
  async function cached(key, secs, get) {
    const c = (await q(`select data,ts,exp>now() ok from agro_cache where key=$1`, [key])).rows[0];
    if (c?.ok && c.data) return { ...c.data, at: c.ts };
    if (c?.ok) throw bad(503, 'अहिले जानकारी आएन। केही बेरपछि प्रयास गर्नुहोस्');
    try {
      const data = await get();
      await q(`insert into agro_cache(key,data,ts,exp) values($1,$2,now(),now()+make_interval(secs=>$3)) on conflict(key) do update set data=$2,ts=now(),exp=now()+make_interval(secs=>$3)`, [key, JSON.stringify(data), secs]);
      return { ...data, at: new Date() };
    } catch (e) {
      await q(`insert into agro_visits(event,view,detail) values('error',$1,$2)`, [key.split(':')[0], String(e.cause?.code || '') + ' ' + String(e.message).slice(0, 250)]);
      // Wait five minutes before asking a source that just failed.
      await q(`insert into agro_cache(key,data,exp) values($1,null,now()+interval '5 minutes') on conflict(key) do update set exp=now()+interval '5 minutes'`, [key]);
      if (c?.data) return { ...c.data, at: c.ts, old: true };
      throw bad(503, 'अहिले जानकारी आएन। केही बेरपछि प्रयास गर्नुहोस्');
    }
  }

  /* ---------- weather: MET Norway, CC BY 4.0 ---------- */
  const npt = t => new Date(Date.parse(t) + 345 * 60000).toISOString();
  const spot = r => { const lat = +r.query.lat, lon = +r.query.lon; if (!(lat >= 26 && lat <= 30.7 && lon >= 79.8 && lon <= 88.5)) throw bad(400, 'नेपालभित्रको ठाउँ छान्नुहोस्'); return [lat, lon]; };
  function digest(j) {
    const T = j.properties.timeseries, days = {}, hours = [];
    for (const x of T) {
      const t = npt(x.time), d = days[t.slice(0, 10)] ||= { t: [], rain: 0, wind: 0, hum: [], sym: null, best: 99 }, i = x.data.instant.details, h = x.data.next_1_hours, s = x.data.next_6_hours, step = h || s;
      d.t.push(i.air_temperature); d.hum.push(i.relative_humidity); d.wind = Math.max(d.wind, i.wind_speed || 0);
      if (s?.details?.air_temperature_max != null && !h) d.t.push(s.details.air_temperature_max, s.details.air_temperature_min);
      if (step) d.rain += step.details?.precipitation_amount || 0;
      const far = Math.abs(+t.slice(11, 13) - 12), sy = (s || h)?.summary?.symbol_code; if (sy && far < d.best) { d.best = far; d.sym = sy; }
      if (h && hours.length < 24) hours.push({ t: t.slice(0, 16), c: Math.round(i.air_temperature), mm: h.details?.precipitation_amount || 0, s: h.summary.symbol_code });
    }
    return { now: { c: Math.round(T[0].data.instant.details.air_temperature), hum: Math.round(T[0].data.instant.details.relative_humidity), wind: T[0].data.instant.details.wind_speed, s: (T[0].data.next_1_hours || T[0].data.next_6_hours)?.summary?.symbol_code },
      days: Object.entries(days).filter(([, d]) => d.sym).slice(0, 9).map(([k, d]) => ({ d: k, min: Math.round(Math.min(...d.t)), max: Math.round(Math.max(...d.t)), mm: Math.round(d.rain * 10) / 10, wind: Math.round(d.wind * 10) / 10, hum: Math.round(d.hum.reduce((a, b) => a + b, 0) / d.hum.length), s: d.sym })), hours };
  }
  async function weather(r) {
    const [lat, lon] = spot(r).map(x => x.toFixed(2));
    return { json: await cached(`weather:${lat},${lon}`, 3000, async () => {
      const f = await fetch(`${process.env.WEATHER_BASE || 'https://api.met.no'}/weatherapi/locationforecast/2.0/complete?lat=${lat}&lon=${lon}`, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(12000) });
      if (!f.ok) throw Error('weather ' + f.status); return digest(await f.json());
    }) };
  }

  /* ---------- daily wholesale prices: Kalimati market committee ---------- */
  const dig = s => String(s).replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d)), money = s => +dig(s).replace(/[^\d.]/g, '').replace(/^\.+/, '');
  const text = s => s.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/[\u200c\u200d]/g, '').replace(/\s+/g, ' ').trim();
  const MON = [/^[वब]ैशाख/, /^जे/, /^(अ?सार|आषाढ|अषाढ)/, /^(साउन|श्रावण)/, /^(भदौ|भाद्र)/, /^(असोज|आश्विन)/, /^का/, /^म[ंङ]/, /^प[ुौ]/, /^माघ/, /^फा/, /^चै/];
  function parseRates(html) {
    const m = /वि\.?\s*सं\.?\s*([^\s\d०-९]+)\s*([०-९\d]+)\s*,?\s*([०-९\d]{4})/.exec(text(html)), mo = m ? MON.findIndex(x => x.test(m[1])) : -1; if (mo < 0) throw Error('rates: date not found');
    const day = +dig(m[3]) * 10000 + (mo + 1) * 100 + +dig(m[2]), rows = [];
    for (const [tr] of html.matchAll(/<tr[\s\S]*?<\/tr>/g)) {
      const c = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(x => text(x[1])); if (c.length < 5) continue;
      const [min, max, avg] = c.slice(2, 5).map(money); if (c[0] && avg > 0 && max < 1e6) rows.push({ item: c[0].slice(0, 80), unit: c[1].replace(/^के\.?\s?जी\.?$/, 'के.जी.').slice(0, 20), min, max, avg });
    }
    if (rows.length < 10) throw Error('rates: table not found'); return { day, rows };
  }
  async function loadRates() {
    const f = await fetch(process.env.RATES_URL || 'https://kalimatimarket.gov.np/price', { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(20000) }); if (!f.ok) throw Error('rates ' + f.status);
    const { day, rows } = parseRates(await f.text());
    await q(`insert into agro_rates(day,item,unit,min,max,avg,pos) select $1,item,unit,min,max,avg,pos from jsonb_to_recordset($2) as x(item text,unit text,min numeric,max numeric,avg numeric,pos int) on conflict(day,item) do update set min=excluded.min,max=excluded.max,avg=excluded.avg`, [day, JSON.stringify([...new Map(rows.map(x => [x.item, x])).values()].map((x, pos) => ({ ...x, pos })))]);
    return { day };
  }
  async function rates() {
    let st; try { st = await cached('rates', 5400, loadRates); } catch (e) { st = { old: true }; }
    const days = (await q('select distinct day from agro_rates order by day desc limit 2')).rows.map(x => x.day); if (!days.length) throw bad(503, 'आजको भाउ आएन। केही बेरपछि प्रयास गर्नुहोस्');
    const rows = (await q(`select a.item n,a.unit u,a.min::float,a.max::float,a.avg::float,b.avg::float prev from agro_rates a left join agro_rates b on b.item=a.item and b.day=$2 where a.day=$1 order by a.pos`, [days[0], days[1] || 0])).rows;
    const local = (await q(`select id,data->>'name' shop,data->>'district' district,data->'rates' rates,updated_at at from agro_items where kind='shop' and visible and jsonb_typeof(data->'rates')='array' and jsonb_array_length(data->'rates')>0 order by updated_at desc limit 40`)).rows;
    return { json: { day: days[0], old: !!st.old, rows, local } };
  }

  /* ---------- shops near the farmer: registered shops first, then OpenStreetMap (ODbL) ---------- */
  const TYPE = t => t.amenity === 'marketplace' || /^(greengrocer|farm)$/.test(t.shop) ? 'sabji' : t.amenity === 'veterinary' ? 'vet' : /^(supermarket|department_store|mall)$/.test(t.shop) ? 'mart' : /^(agrarian|garden_centre)$/.test(t.shop) ? 'agro' : 'kirana';
  // One small square of the map at a time (about 40 km), asked for the first time someone looks there and kept for 30 days.
  async function loadPlaces(a, b) {
    const box = [a - 0.2, b - 0.2, a + 0.2, b + 0.2].map(x => x.toFixed(2)).join(',');
    const ask = `[out:json][timeout:12][maxsize:67108864];(nwr["amenity"~"^(marketplace|veterinary)$"](${box});nwr["shop"~"^(supermarket|convenience|general|greengrocer|farm|agrarian|garden_centre|department_store|mall)$"]["name"](${box}););out center tags 4000;`;
    // The free map server often answers "busy": try three times, a few seconds apart.
    let j; for (let n = 0; !j; n++) try {
      const f = await fetch(process.env.PLACES_URL || 'https://overpass.private.coffee/api/interpreter', { method: 'POST', headers: { 'User-Agent': UA, 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(ask), signal: AbortSignal.timeout(14000) });
      if (!f.ok) throw Error('places ' + f.status); const x = await f.json(); if (!Array.isArray(x.elements) || x.remark) throw Error('places: ' + (x.remark || 'empty')); j = x;
    } catch (e) { if (n >= 2) throw e; await new Promise(r => setTimeout(r, 2500 * (n + 1))); }
    const L = j.elements.map(e => { const t = e.tags || {}; return { id: e.type[0] + e.id, type: TYPE(t), name: String(t['name:ne'] || t.name || (t.amenity === 'marketplace' ? 'तरकारी वा हाट बजार' : 'पशु उपचार केन्द्र')).slice(0, 120), lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon, phone: PHONE.test(t.phone || t['contact:phone'] || '') ? t.phone || t['contact:phone'] : null, addr: [t['addr:street'], t['addr:city']].filter(Boolean).join(', ').slice(0, 120) || null }; }).filter(x => x.lat && x.lon);
    await tx(async q => { await q('delete from agro_places where lat between $1 and $2 and lon between $3 and $4', [a - 0.2, a + 0.2, b - 0.2, b + 0.2]); await q(`insert into agro_places select * from jsonb_to_recordset($1) as x(id text,type text,name text,lat double precision,lon double precision,phone text,addr text) on conflict do nothing`, [JSON.stringify(L)]); });
    return { n: L.length };
  }
  const tile = (lat, lon) => { const a = Math.round(lat * 5) / 5, b = Math.round(lon * 5) / 5; return [`places:${a.toFixed(1)},${b.toFixed(1)}`, a, b]; };
  const square = (lat, lon) => { const [k, a, b] = tile(lat, lon); return cached(k, 2592000, () => loadPlaces(a, b)); };
  const km = (a, b, c, d) => { const r = Math.PI / 180, h = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(h)); };
  async function near(r) {
    const [lat, lon] = spot(r), type = exports.SHOP.includes(r.query.type) ? r.query.type : 'sabji';
    const ready = await square(lat, lon).then(() => true, () => false);
    const own = (await q(`select id,data from agro_items where kind='shop' and visible and data->>'type'=$1`, [type])).rows.map(x => ({ id: x.id, own: true, ...x.data })).map(x => ({ ...x, km: x.lat && x.lon ? km(lat, lon, x.lat, x.lon) : null })).filter(x => x.km != null ? x.km < 60 : x.district && x.district === r.query.d);
    const osm = (await q(`select id,name,lat,lon,phone,addr from agro_places where type=$1 and lat between $2-0.3 and $2+0.3 and lon between $3-0.3 and $3+0.3 order by (lat-$2)^2+((lon-$3)*0.885)^2 limit 12`, [type, lat, lon])).rows.map(x => ({ ...x, km: km(lat, lon, x.lat, x.lon) }));
    const cut = x => ({ ...x, km: x.km == null ? null : Math.round(x.km * 10) / 10 });
    // Nobody registered within 60 km: the nearest ones up to 150 km, with their distance.
    const far = own.length ? [] : (await list('shop')).filter(x => x.type === type).map(x => { const [a, b] = point(x); return { ...x, own: true, km: a ? km(lat, lon, a, b) : null }; }).filter(x => x.km != null && x.km <= 150).sort((a, b) => a.km - b.km).slice(0, 5);
    return { json: { own: own.sort((a, b) => (a.km ?? 99) - (b.km ?? 99)).slice(0, 20).map(cut), far: far.map(cut), osm: osm.map(cut), ready } };
  }

  /* ---------- Krishi Doctor directory, goods, requests ---------- */
  const list = async kind => (await q(`select id,data from agro_items where kind=$1 and visible order by pos,id limit 2000`, [kind])).rows.map(x => ({ id: x.id, ...x.data }));
  async function experts(r) {
    const d = String(r.query.d || ''), c = DIST.find(x => x[0] === d), T = { animal: ['vet', 'vetjt'], crop: ['jta', 'agro'] }[r.query.for], L = (await list('expert')).filter(x => !T || T.includes(x.type) || !x.district), all = L.filter(x => !x.district);
    const la = +r.query.lat || c?.[1], lo = +r.query.lon || c?.[2];
    const P = L.filter(x => x.district).map(x => { const [a, b, sure] = point(x); return { ...x, lat: undefined, lon: undefined, km: a && la && (sure || x.district !== d) ? Math.round(km(la, lo, a, b)) : null }; }).sort((a, b) => (a.district === d && a.km == null ? 20 : a.km ?? 999) - (b.district === d && b.km == null ? 20 : b.km ?? 999));
    const here = P.filter(x => x.district === d || x.km != null && x.km <= 40).slice(0, 40); // the next district may be nearer than the far end of one's own
    return { json: { here, near: here.length ? [] : P.filter(x => x.km != null && x.km <= 150).slice(0, 5), all, count: L.length } };
  }
  // Where somebody works: the place they gave, otherwise the middle of their district.
  function point(x) { const c = DIST.find(d => d[0] === x.district); return +x.lat && +x.lon ? [+x.lat, +x.lon, true] : c ? [c[1], c[2], false] : [0, 0, false]; }
  const str = (v, n) => clean(typeof v === 'string' ? v : '').slice(0, n);
  const jpg = (v, max) => { if (v == null || v === '') return null; if (typeof v !== 'string' || v.length > max * 1.37) throw bad(400, 'फोटो धेरै ठूलो भयो'); const b = Buffer.from(v, 'base64'); if (b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff || b.length < 100) throw bad(400, 'फोटो मिलेन'); return b; };
  const visitor = async r => sha((await q(`select data->>'salt' s from agro_items where kind='meta' and id='seed'`)).rows[0].s + r.ip).slice(0, 24);
  async function room(table, me, per, day) {
    const n = (await q(`select count(*)::int d,count(*) filter(where ip=$1)::int u from ${table} where ts>now()-interval '24 hours'`, [me])).rows[0]; if (n.u >= per || n.d >= day) throw bad(429, 'आजको सीमा पुग्यो। भोलि फेरि प्रयास गर्नुहोस्');
  }
  async function request(r) {
    const b = r.body || {}; if (!REQ.includes(b.kind)) throw bad(400, 'अनुरोध मिलेन'); if (b.consent !== true) throw bad(400, 'सहमतिमा चिन्ह लगाउनुहोस्');
    const x = b.data || {}, d = { name: str(x.name, 80), phone: dig(str(x.phone, 20)), district: str(x.district, 40), place: str(x.place, 120), text: str(x.text, 3000) };
    if (!d.name) throw bad(400, 'नाम लेख्नुहोस्'); if (!PHONE.test(d.phone)) throw bad(400, 'फोन नम्बर मिलेन');
    if (b.kind === 'ask' && d.text.length < 5) throw bad(400, 'के समस्या हो, लेख्नुहोस्');
    if (b.kind === 'ask') { d.topic = x.topic === 'animal' ? 'animal' : 'crop'; d.expert = str(x.expert, 40); }
    if (b.kind === 'expert') { if (!exports.EXPERT.includes(x.type)) throw bad(400, 'काम छान्नुहोस्'); d.type = x.type; d.license = str(x.license, 60); if (!d.license) throw bad(400, 'दर्ता वा प्रमाणपत्र नम्बर लेख्नुहोस्'); }
    if (b.kind === 'shop') { if (!exports.SHOP.includes(x.type)) throw bad(400, 'पसलको प्रकार छान्नुहोस्'); d.type = x.type; d.shop = str(x.shop, 120); if (!d.shop) throw bad(400, 'पसलको नाम लेख्नुहोस्'); }
    if (b.kind === 'expert' || b.kind === 'shop') {
      const la = +x.lat, lo = +x.lon; if (la >= 26 && la <= 30.7 && lo >= 79.8 && lo <= 88.5) { d.lat = +la.toFixed(5); d.lon = +lo.toFixed(5); }
      if (!DIST.some(k => k[0] === d.district)) throw bad(400, 'जिल्ला छान्नुहोस्');
      if ((await q(`select 1 from agro_requests where kind=$1 and status in ('new','open') and data->>'phone'=$2 limit 1`, [b.kind, d.phone])).rowCount) throw bad(409, 'यो फोन नम्बरको दर्ता पहिले नै पुगेको छ। जाँचेपछि देखिन्छ');
    }
    if (b.kind === 'order') { const p = (await q(`select data from agro_items where kind='product' and id=$1 and visible`, [String(x.product || '')])).rows[0]; if (!p) throw bad(400, 'सामान भेटिएन'); d.product = String(x.product); d.productName = p.data.name; d.qty = str(x.qty, 40); }
    const photo = jpg(b.photo, 9e5), me = await visitor(r); await room('agro_requests', me, 10, 500);
    const code = rid(8); await q(`insert into agro_requests(code,kind,data,photo,ip) values($1,$2,$3,$4,$5)`, [code, b.kind, JSON.stringify(d), photo, me]); return { json: { code } };
  }
  async function requestStatus(r) {
    if (!limit('rs' + r.ip, 60, 60000)) throw bad(429, 'केही बेरपछि प्रयास गर्नुहोस्');
    const C = String(r.query.codes || '').split(',').filter(c => /^[a-f0-9]{16}$/.test(c)).slice(0, 20); if (!C.length) return { json: [] };
    return { json: (await q(`select r.code,r.kind,r.ts,r.status,r.reply,case when e.id is null then null else jsonb_build_object('name',e.data->>'name','phone',e.data->>'phone') end expert from agro_requests r left join agro_items e on e.kind='expert' and e.id=r.expert where r.code=any($1) order by r.id desc`, [C])).rows };
  }

  /* ---------- photos that farmers give for training ---------- */
  async function sample(r) {
    const b = r.body || {}; if (b.consent !== true) throw bad(400, 'सहमतिमा चिन्ह लगाउनुहोस्'); const crop = str(b.crop, 60); if (!crop) throw bad(400, 'बालीको नाम लेख्नुहोस्');
    const photo = jpg(b.photo, 4e5); if (!photo) throw bad(400, 'फोटो राख्नुहोस्'); const me = await visitor(r); await room('agro_samples', me, 30, 400);
    if ((await q('select count(*)::int n from agro_samples')).rows[0].n >= 2500) throw bad(507, 'अहिले फोटो राख्ने ठाउँ भरियो');
    await q(`insert into agro_samples(crop,label,note,photo,ip) values($1,$2,$3,$4,$5)`, [crop, str(b.label, 120), str(b.note, 500), photo, me]); return { json: { ok: true } };
  }
  // Labelled photos of the same crop, sent to the AI beside the farmer's photo so that it can compare.
  const REF = path.join(__dirname, '..', 'public', 'ref'); let refs;
  const plain = s => String(s).replace(/[\u0901\u0902\u200d\u200c\s]/g, '');
  async function refParts(crop) {
    if (typeof crop !== 'string' || !crop.trim()) return [];
    const same = plain(crop.slice(0, 60)), out = [], add = (t, buf) => out.push({ text: 'नमुना: ' + t }, { inlineData: { mimeType: 'image/jpeg', data: buf.toString('base64') } });
    for (const x of (await q(`select crop,label,photo from agro_samples where status='ok' and label<>'' order by id desc limit 200`)).rows.filter(x => plain(x.crop) === same).slice(0, 6)) add(x.label, x.photo);
    try { refs ||= JSON.parse(fs.readFileSync(path.join(REF, 'index.json'), 'utf8')).items; for (const x of refs.filter(x => plain(x.crop) === same)) add(x.name, fs.readFileSync(path.join(REF, x.id + '-1.jpg'))); } catch { /* the photos are an extra: the AI also works without them */ }
    return out.length ? [{ text: 'तलका फोटो किसानका होइनन्। यी नाम थाहा भएका नमुना हुन्, माथिको किसानको फोटोसँग दाँज्न मात्र। कुनैसँग नमिले त्यही भन।' }, ...out] : [];
  }

  // Once a day (vercel.json), and by itself when someone opens the page: refreshes only what is out of date.
  async function daily() {
    const out = { rates: await cached('rates', 5400, loadRates).then(x => !x.old, () => false) };
    // Shops: a few district squares per run, at most one run a minute, until every district is filled; then the oldest are renewed.
    const turn = (await q(`insert into agro_cache(key,data,exp) values('shops-run','{}',now()+interval '1 minute') on conflict(key) do update set exp=now()+interval '1 minute' where agro_cache.exp<now() returning key`)).rowCount;
    if (turn) {
      const have = new Set((await q(`select key from agro_cache where key like 'places:%' and exp>now()`)).rows.map(x => x.key)), end = Date.now() + 25000, seen = new Set(have); out.shops = 0;
      for (const [, lat, lon] of DIST) { const k = tile(lat, lon)[0]; if (seen.has(k)) continue; if (Date.now() > end || out.shops >= 8) break; seen.add(k); if (await square(lat, lon).then(x => !x.old, () => false)) out.shops++; await new Promise(r => setTimeout(r, 700)); }
    }
    const done = new Set((await q(`select key from agro_cache where key like 'places:%' and data is not null`)).rows.map(x => x.key)); out.districts = DIST.filter(d => done.has(tile(d[1], d[2])[0])).length;
    await q(`delete from agro_cache where key like 'weather:%' and ts<now()-interval '3 days'`); return { json: out };
  }

  async function open(r, a) {
    const g = r.method === 'GET', p = r.method === 'POST';
    if (g && ['weather', 'near'].includes(a) && !limit('w' + r.ip, 60, 60000)) throw bad(429, 'केही बेरपछि प्रयास गर्नुहोस्');
    if (g && a === 'weather') return weather(r);
    if (g && a === 'rates') return rates();
    if (g && a === 'near') return near(r);
    if (g && a === 'experts') return experts(r);
    if (g && a === 'products') return { json: await list('product') };
    if (g && a === 'request') return requestStatus(r);
    if (g && a === 'daily') return daily();
    if (p && a === 'request') return request(r);
    if (p && a === 'sample') return sample(r);
  }

  /* ---------- admin ---------- */
  async function admin(r, u, [a, b, c]) {
    const m = r.method;
    if (a === 'requests' || a === 'samples') {
      need(u, 'editor'); const T = 'agro_' + a, id = parseInt(b) || 0;
      if (m === 'GET' && c === 'photo') { const x = (await q(`select photo from ${T} where id=$1`, [id])).rows[0]; if (!x?.photo) throw bad(404, 'फोटो छैन'); return { raw: x.photo, headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=600' } }; }
      if (m === 'GET') {
        const st = String(r.query.status || ''), kd = String(r.query.kind || ''), pg = Math.max(0, parseInt(r.query.page) || 0), n = r.query.all ? 2500 : 40;
        const w = a === 'requests' ? `($1='' or status=$1) and ($2='' or kind=$2)` : `($1='' or status=$1) and ($2='' or crop=$2)`;
        const cols = a === 'requests' ? 'id,ts,kind,data,photo is not null photo,status,expert,reply,updated_by' : 'id,ts,crop,label,note,status,updated_by';
        return { json: { total: (await q(`select count(*)::int n from ${T} where ${w}`, [st, kd])).rows[0].n, page: pg, rows: (await q(`select ${cols} from ${T} where ${w} order by id desc limit ${n} offset ${pg * n}`, [st, kd])).rows } };
      }
      const x = (await q(`select * from ${T} where id=$1`, [id])).rows[0]; if (!x) throw bad(404, 'भेटिएन');
      if (m === 'DELETE') { await q(`delete from ${T} where id=$1`, [id]); await audit(r, u.email, 'delete', a, id); return { json: { ok: true } }; }
      if (m === 'PUT' && a === 'samples') { const s = ['new', 'ok', 'no'].includes(r.body?.status) ? r.body.status : x.status, label = str(r.body?.label ?? x.label, 120), crop = str(r.body?.crop ?? x.crop, 60) || x.crop; if (s === 'ok' && !label) throw bad(400, 'रोग वा “स्वस्थ” लेख्नुहोस्'); await q('update agro_samples set status=$2,label=$3,crop=$4,updated_by=$5 where id=$1', [id, s, label, crop, u.email]); await audit(r, u.email, 'update', a, id, { status: x.status, label: x.label }, { status: s, label }); return { json: { ok: true } }; }
      if (m === 'PUT') { const s = STATUS.includes(r.body?.status) ? r.body.status : x.status; await q('update agro_requests set status=$2,expert=$3,reply=$4,updated_at=now(),updated_by=$5 where id=$1', [id, s, str(r.body?.expert ?? x.expert, 40) || null, str(r.body?.reply ?? x.reply, 3000), u.email]); await audit(r, u.email, 'update', a, id, { status: x.status }, { status: s }); return { json: { ok: true } }; }
      if (m === 'POST' && c === 'approve' && a === 'requests' && ['expert', 'shop'].includes(x.kind)) {
        if (x.status === 'done') throw bad(409, 'यो पहिले नै थपिइसक्यो'); const d = x.data, nid = rid(6), data = x.kind === 'expert' ? { name: d.name, type: d.type, district: d.district, place: d.place, phone: d.phone, about: d.text, hours: '', lat: d.lat || 0, lon: d.lon || 0 } : { name: d.shop, type: d.type, district: d.district, place: d.place, phone: d.phone, lat: d.lat || 0, lon: d.lon || 0, rates: [] };
        return tx(async q => { await q(`insert into agro_items(kind,id,data,pos,updated_by) values($1,$2,$3,(select coalesce(max(pos),-1)+1 from agro_items where kind=$1),$4)`, [x.kind, nid, JSON.stringify(data), u.email]); await q(`update agro_requests set status='done',updated_at=now(),updated_by=$2 where id=$1`, [id, u.email]); await audit(r, u.email, 'create', x.kind, nid, null, { data, visible: true, pos: 0 }, q); return { json: { ok: true } }; });
      }
    }
    if (a === 'clicks' && m === 'GET') return { json: (await q(`select detail id,count(*)::int n from agro_visits where event='product' and ts>now()-interval '30 days' group by detail`)).rows };
    if (a === 'import' && m === 'POST' && exports.KINDS.includes(b)) {
      need(u, 'editor'); const L = r.body?.rows; if (!Array.isArray(L) || !L.length || L.length > 2000) throw bad(400, 'एक पटकमा १ देखि २००० लाइन राख्न मिल्छ');
      const ok = L.map((x, i) => { try { return check(b, clean(x)); } catch (e) { throw bad(400, `लाइन ${i + 2}: ${e.message}`); } });
      await tx(async q => { const p0 = (await q('select coalesce(max(pos),-1)+1 p from agro_items where kind=$1', [b])).rows[0].p; await q(`insert into agro_items(kind,id,data,pos,updated_by) select $1,x->>'id',x->'data',$2+(x->>'pos')::int,$3 from jsonb_array_elements($4::jsonb) x`, [b, p0, u.email, JSON.stringify(ok.map((data, pos) => ({ id: rid(6), data, pos })))]); await audit(r, u.email, 'import', b, null, null, { count: ok.length }, q); });
      return { json: { count: ok.length } };
    }
  }
  function check(kind, d) {
    if (kind === 'know') { if (!d?.title || !d.text) throw bad(400, 'शीर्षक र जानकारी चाहिन्छ'); if (!Array.isArray(d.keys)) d.keys = String(d.keys || '').split(/[,\n]/).map(s => s.trim()).filter(Boolean); d.text = d.text.slice(0, 6000); return d; }
    if (!d?.name) throw bad(400, 'नाम चाहिन्छ'); if (d.phone) { d.phone = dig(d.phone); if (!PHONE.test(d.phone)) throw bad(400, 'फोन नम्बर मिलेन: ' + d.phone.slice(0, 30)); }
    if (kind === 'expert' && !exports.EXPERT.includes(d.type)) throw bad(400, 'काम मिलेन'); if (kind === 'shop' && !exports.SHOP.includes(d.type)) throw bad(400, 'पसलको प्रकार मिलेन');
    if (kind === 'expert') { d.lat = +d.lat || 0; d.lon = +d.lon || 0; }
    if (kind === 'shop') { d.lat = +d.lat || 0; d.lon = +d.lon || 0; if (!Array.isArray(d.rates)) d.rates = []; d.rates = d.rates.filter(x => x?.item && +x.price > 0).map(x => ({ item: String(x.item).slice(0, 60), unit: String(x.unit || 'के.जी.').slice(0, 20), price: +x.price })); }
    if (kind === 'product') { d.price = Math.max(0, +d.price || 0); if (!Array.isArray(d.match)) d.match = String(d.match || '').split(/[,\n]/).map(s => s.trim()).filter(Boolean); }
    if (kind === 'scheme') for (const k of ['steps', 'match']) if (!Array.isArray(d[k])) d[k] = String(d[k] || '').split(/\n/).map(s => s.trim()).filter(Boolean);
    return d;
  }
  return { cached, spot, migrate, open, admin, check, refParts, parseRates, digest };
};
