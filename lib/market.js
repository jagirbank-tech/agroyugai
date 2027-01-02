// Kinbech: farmers sell with a photo and their voice; buyers and sellers phone each other directly.
const Push = require('./push'), DIST = require('../public/districts.js');
const CATS = { livestock: 'पशु', poultry: 'पन्छी र अण्डा', dairy: 'दूध र दुग्ध', vegetable: 'तरकारी', fruit: 'फलफूल', grain: 'अन्न र दाल', other: 'अन्य' };
const DAYS = { livestock: 15, poultry: 10, dairy: 7, vegetable: 7, fruit: 7, grain: 15, other: 10 };
const RADIUS = [0, 30, 60, 1500];
// Things that may not be traded here, in case the AI check is skipped.
const BANNED = /गाँजा|गाजा|चरेस|अफिम|हेरोइन|लागुऔषध|लागू औषध|बन्दुक|हतियार|बारुद|कस्तुरी|सालक|चितुवा|बाघको|गैँडा|गैंडा|खाग|हात्तीको दाँत|मृग|भालुको पित्त|जङ्गली जनावर|वन्यजन्तु|कछुवा|मिर्गौला|किडनी/;
exports.CATS = CATS;
exports.tables = `
  create table if not exists agro_listings(id bigserial primary key, code text unique not null, owner text not null, ts timestamptz not null default now(), expires timestamptz not null, status text not null default 'active', cat text not null, title text not null, price numeric, per text not null default '', qty text not null default '', district text not null, place text not null default '', lat double precision not null, lon double precision not null, name text not null default '', phone text not null, details text not null default '', said text not null default '', photo bytea, ip text, sold_at timestamptz, updated_by text);
  create index if not exists agro_listings_open on agro_listings(status,cat,expires);
  create index if not exists agro_listings_owner on agro_listings(owner);
  create table if not exists agro_buyers(id bigserial primary key, owner text unique not null, ts timestamptz not null default now(), name text not null, biz text not null default '', phone text not null, cats text[] not null, district text not null, place text not null default '', lat double precision not null, lon double precision not null, radius int not null default 0, about text not null default '', verified boolean not null default false, active boolean not null default true, push jsonb, seen timestamptz not null default now(), ip text, updated_by text);
  create table if not exists agro_reports(listing bigint not null references agro_listings on delete cascade, who text not null, ts timestamptz not null default now(), reason text not null default '', primary key(listing,who))`;

exports.make = ({ q, bad, clean, rid, sha, limit, audit, need, visitorKey, extract }) => {
  const str = (v, n) => clean(typeof v === 'string' ? v : '').replace(/\s+/g, ' ').trim().slice(0, n);
  const dig = s => String(s ?? '').replace(/[०-९]/g, d => '०१२३४५६७८९'.indexOf(d)), plain = s => String(s).replace(/[\u0901\u0902\u200c\u200d\s]/g, '');
  // +977 form for tel: and WhatsApp. Nepali mobiles and landlines only.
  const phone = v => { const n = dig(v).replace(/\D/g, '').replace(/^(00)?977/, '').replace(/^0/, ''); return /^(9[678]\d{8}|[1-8]\d{6,8})$/.test(n) ? '+977' + n : ''; };
  const dist = v => { const p = plain(str(v, 40).replace(/(जिल्ला|मा)$/, '')); return p.length > 1 ? DIST.find(d => plain(d[0]) === p) || DIST.find(d => p.length > 2 && (plain(d[0]).startsWith(p.slice(0, 5)) || p.startsWith(plain(d[0]).slice(0, 5)))) : undefined; };
  const spot = b => { const d = DIST.find(d => d[0] === b.district); if (!d) throw bad(400, 'जिल्ला छान्नुहोस्'); const la = +b.lat, lo = +b.lon; return la >= 26 && la <= 30.7 && lo >= 79.8 && lo <= 88.5 ? [d[0], +la.toFixed(3), +lo.toFixed(3)] : d; };
  const jpg = v => { if (!v) return null; if (typeof v !== 'string' || v.length > 4e5) throw bad(400, 'फोटो धेरै ठूलो भयो'); const b = Buffer.from(v, 'base64'); if (b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff || b.length < 100) throw bad(400, 'फोटो मिलेन'); return b; };
  // The phone keeps a secret; the database keeps only its fingerprint. That is what lets a farmer press "बिक्यो" without an account.
  const owners = r => String(r.headers['x-own'] || '').split(',').filter(k => /^[a-f0-9]{64}$/.test(k)).slice(0, 6).map(sha);
  const mine = r => { const o = owners(r); if (!o.length) throw bad(400, 'यो फोन चिनिएन। पाना फेरि खोल्नुहोस्'); return o; };
  const km = (a, b) => `12742*asin(least(1,sqrt(sin(radians(${b}.lat-${a}.lat)/2)^2+cos(radians(${a}.lat))*cos(radians(${b}.lat))*sin(radians(${b}.lon-${a}.lon)/2)^2)))`;
  const FIT = `b.verified and b.active and l.cat=any(b.cats) and (b.district=l.district or (b.radius>0 and ${km('l', 'b')}<=b.radius))`;
  const OPEN = `l.status='active' and l.expires>now()`, SHOW = `l.code,l.ts,l.cat,l.title,l.price::float price,l.per,l.qty,l.district,l.place,l.name,l.phone,l.details,l.photo is not null photo`;
  const buyersFor = async id => (await q(`select b.name,b.biz,b.phone,b.district,b.place,round((${km('l', 'b')})::numeric)::int km from agro_listings l, agro_buyers b where l.id=$1 and ${FIT} order by (b.district=l.district) desc,${km('l', 'b')} limit 20`, [id])).rows;
  // Nobody within reach: the nearest checked buyers of the same kind of goods, so that the farmer still has someone to ask.
  const farFor = async id => (await q(`select b.name,b.biz,b.phone,b.district,b.place,round((${km('l', 'b')})::numeric)::int km from agro_listings l, agro_buyers b where l.id=$1 and b.verified and b.active and l.cat=any(b.cats) and b.owner<>l.owner and ${km('l', 'b')}<150 order by ${km('l', 'b')} limit 5`, [id])).rows;
  const keys = async () => {
    const g = async () => (await q(`select data from agro_items where kind='meta' and id='vapid'`)).rows[0]?.data; let v = await g();
    if (!v) { await q(`insert into agro_items(kind,id,data,updated_by) values('meta','vapid',$1,'seed') on conflict do nothing`, [JSON.stringify(Push.newKeys())]); v = await g(); } return v;
  };

  async function migrate(q) {
    if ((await q(`select 1 from agro_items where kind='meta' and id='mod6'`)).rowCount) return;
    const put = (kind, id, data, pos) => q(`insert into agro_items(kind,id,data,pos,updated_by) values($1,$2,$3,$4,'seed') on conflict do nothing`, [kind, id, JSON.stringify(data), pos]);
    await put('menu', 'h-kinbech', { place: 'header', label: 'किनबेच', href: '#kinbech', icon: 'deal' }, 2);
    await put('menu', 'f-kinbech', { place: 'footer', label: 'किनबेच', href: '#kinbech', icon: 'deal' }, 19);
    await q(`update agro_items set visible=false where kind='menu' and id='h-mausam' and updated_by='seed'`); // six buttons fit on a phone; the weather stays on the home page and under "सबै"
    await q(`update agro_items set pos=pos+1 where kind='section' and pos>=2`);
    await put('section', 'sell', { type: 'text', title: 'बेच्नु छ? फोटो खिच्नुहोस्, बोल्नुहोस्', text: 'खसी, गाई, दूध, तरकारी वा अन्न। फारम भर्नु पर्दैन, किन्ने मान्छेले सिधै तपाईंलाई फोन गर्छन्।', btn: 'किनबेच खोल्नुहोस्', href: '#kinbech', bg: 'gold', image: '' }, 2);
    await put('meta', 'mod6', { v: 1 }, 0);
  }

  /* ---------- buying side ---------- */
  async function browse(r) {
    const p = r.query, a = [], w = [OPEN], add = (s, v) => { a.push(v); w.push(s.replaceAll('?', '$' + a.length)); };
    if (p.code) add('l.code=?', String(p.code).slice(0, 20)); if (CATS[p.cat]) add('l.cat=?', p.cat); if (p.d && DIST.some(d => d[0] === p.d)) add('l.district=?', p.d);
    if (p.q) add(`(l.title||' '||l.details||' '||l.place||' '||l.district) ilike ?`, '%' + str(p.q, 40).replace(/[%_\\]/g, '\\$&') + '%');
    const la = +p.lat, lo = +p.lon, near = la >= 26 && la <= 30.7 && lo >= 79.8 && lo <= 88.5, pg = Math.max(0, Math.min(500, parseInt(p.page) || 0)); let D = 'null::int';
    const n = (await q(`select count(*)::int n from agro_listings l where ${w.join(' and ')}`, a)).rows[0].n;
    if (near) { a.push(la, lo); D = `round((${km('l', 'me')})::numeric)::int`; }
    const rows = (await q(`select ${SHOW},${D} km from agro_listings l${near ? `,(select $${a.length - 1}::float8 lat,$${a.length}::float8 lon) me` : ''} where ${w.join(' and ')} order by ${near ? `floor((${km('l', 'me')})/40),` : ''}l.ts desc limit 20 offset ${pg * 20}`, a)).rows;
    return { json: { total: n, page: pg, rows } };
  }
  async function photo(code) { const x = (await q(`select photo from agro_listings where code=$1 and status in ('active','sold') and photo is not null`, [String(code).slice(0, 20)])).rows[0]; if (!x) throw bad(404, 'फोटो छैन'); return { raw: x.photo, headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=3600' } }; }
  async function report(r) {
    const l = (await q(`select id,title from agro_listings l where code=$1 and ${OPEN}`, [String(r.body?.code || '')])).rows[0]; if (!l) throw bad(404, 'यो सूची हटिसक्यो');
    await q(`insert into agro_reports(listing,who,reason) values($1,$2,$3) on conflict do nothing`, [l.id, await visitorKey(r), str(r.body?.reason, 200)]);
    // Three different people: hidden until the admin has looked.
    await q(`update agro_listings set status='hidden' where id=$1 and status='active' and (select count(*) from agro_reports where listing=$1)>=3`, [l.id]); return { json: { ok: true } };
  }

  /* ---------- selling side ---------- */
  async function parse(r) {
    const text = str(r.body?.text, 1500); if (text.length < 3) throw bad(400, 'के बेच्ने, कति र भाउ भन्नुहोस्'); jpg(r.body?.photo);
    const x = await extract(r, text, r.body?.photo || null, CATS, DIST.map(d => d[0])), d = dist(x.district || ''), price = +x.price;
    return { json: { cat: CATS[x.category] ? x.category : 'other', title: str(x.title, 80), price: price >= 1 && price < 1e8 ? Math.round(price * 100) / 100 : null, per: str(x.price_unit, 30), qty: str(x.quantity, 60), district: d?.[0] || '', place: str(x.place, 80), phone: phone(x.phone), name: str(x.seller_name, 60), details: str(x.details, 300), ok: x.allowed !== false && !BANNED.test(text), why: str(x.reason, 160) } };
  }
  async function create(r) {
    const b = r.body || {}, own = mine(r)[0]; if (b.consent !== true) throw bad(400, 'फोन नम्बर देखाउन सहमति चाहिन्छ');
    const d = { cat: b.cat, title: str(b.title, 80), per: str(b.per, 30), qty: str(b.qty, 60), place: str(b.place, 80), name: str(b.name, 60), details: str(b.details, 300), said: str(b.said, 1500) }, price = b.price === '' || b.price == null ? null : +dig(b.price).replace(/,/g, '');
    if (!CATS[d.cat]) throw bad(400, 'के को सामान हो, छान्नुहोस्'); if (d.title.length < 2) throw bad(400, 'के बेच्ने, लेख्नुहोस्'); if (price !== null && !(price >= 1 && price < 1e8)) throw bad(400, 'भाउ मिलेन');
    const ph = phone(b.phone); if (!ph) throw bad(400, 'फोन नम्बर मिलेन। १० अङ्कको मोबाइल नम्बर राख्नुहोस्'); const [dn, lat, lon] = spot(b);
    if (BANNED.test([d.title, d.details, d.said].join(' '))) throw bad(400, 'यो सामान यहाँ बेच्न मिल्दैन'); if (/https?:|www\./i.test(d.title + d.details + d.place)) throw bad(400, 'लिङ्क राख्न मिल्दैन');
    const pic = jpg(b.photo), ip = await visitorKey(r);
    const n = (await q(`select count(*) filter(where owner=$1)::int o,count(*) filter(where ip=$2)::int i,count(*) filter(where phone=$3)::int p,count(*)::int t from agro_listings where ts>now()-interval '24 hours'`, [own, ip, ph])).rows[0];
    if (n.o >= 10 || n.p >= 10 || n.i >= 40 || n.t >= 1000) throw bad(429, 'आज धेरै सूची राखियो। भोलि फेरि राख्नुहोस्');
    if ((await q(`select 1 from agro_listings where owner=$1 and title=$2 and status='active' and ts>now()-interval '2 minutes'`, [own, d.title])).rowCount) throw bad(409, 'यो सूची भर्खरै राखिसक्नुभयो');
    if (pic && (await q(`select coalesce(sum(length(photo)),0)::float n from agro_listings`)).rows[0].n > 2.5e8) throw bad(507, 'फोटो राख्ने ठाउँ भरियो। फोटोबिना राख्नुहोस्');
    const x = (await q(`insert into agro_listings(code,owner,expires,cat,title,price,per,qty,district,place,lat,lon,name,phone,details,said,photo,ip) values($1,$2,now()+make_interval(days=>$3),$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18) returning id,code`, [rid(6), own, DAYS[d.cat], d.cat, d.title, price, d.per, d.qty, dn, d.place, lat, lon, d.name, ph, d.details, d.said, pic, ip])).rows[0];
    const told = await notify(x.id, `${d.title}${price ? `, रु. ${price.toLocaleString('en-IN')}${d.per ? ' ' + d.per : ''}` : ''}`, [d.qty, d.place, dn].filter(Boolean).join(', '), x.code).catch(e => { console.error('notify', e.message); return 0; });
    const B = await buyersFor(x.id); return { json: { code: x.code, days: DAYS[d.cat], told, buyers: B, far: B.length ? [] : await farFor(x.id) } };
  }
  async function notify(id, title, body, code) {
    const L = (await q(`select b.id,b.push from agro_listings l, agro_buyers b where l.id=$1 and ${FIT} and b.push is not null and b.owner<>l.owner order by ${km('l', 'b')} limit 60`, [id])).rows; if (!L.length) return 0;
    const v = await keys(), R = await Promise.all(L.map(x => Push.send(x.push, { title: 'नयाँ: ' + title, body, url: '/?l=' + code + '#kinbech' }, v).then(ok => [x.id, ok], () => [x.id, null])));
    const gone = R.filter(x => x[1] === false).map(x => x[0]); if (gone.length) await q('update agro_buyers set push=null where id=any($1)', [gone]); return R.filter(x => x[1]).length;
  }
  async function own(r) {
    const o = mine(r), L = (await q(`select l.id,${SHOW},l.status,l.expires,l.expires<now() old,(select count(*)::int from agro_visits v where v.event='call' and v.view='kinbech' and v.detail=l.code) calls from agro_listings l where l.owner=any($1) and l.status<>'removed' order by l.id desc limit 30`, [o])).rows;
    for (const x of L) { if (x.status === 'active' && !x.old) { x.buyers = await buyersFor(x.id); if (!x.buyers.length) x.far = await farFor(x.id); } delete x.id; }
    const b = (await q(`select id,name,biz,phone,cats,district,place,radius,about,verified,active,push is not null push,seen from agro_buyers where owner=any($1) order by id limit 1`, [o])).rows[0]; let news = [];
    if (b) { news = (await q(`select ${SHOW},round((${km('l', 'b')})::numeric)::int km,l.ts>$2 fresh from agro_listings l, agro_buyers b where b.id=$1 and ${FIT} and ${OPEN} and l.owner<>b.owner order by l.ts desc limit 40`, [b.id, b.seen])).rows; if (r.query.seen) await q('update agro_buyers set seen=now() where id=$1', [b.id]); delete b.id; delete b.seen; }
    return { json: { list: L, buyer: b || null, news, vapid: b ? (await keys()).pub : undefined } };
  }
  async function act(r) {
    const o = mine(r), b = r.body || {}, x = (await q(`select id,cat,status from agro_listings where code=$1 and owner=any($2) and status<>'removed'`, [String(b.code || ''), o])).rows[0]; if (!x) throw bad(404, 'यो सूची भेटिएन');
    if (b.do === 'sold') await q(`update agro_listings set status='sold',sold_at=now() where id=$1 and status in ('active','sold')`, [x.id]);
    else if (b.do === 'remove') await q(`update agro_listings set status='removed',photo=null where id=$1`, [x.id]);
    else if (b.do === 'renew') { if (x.status === 'hidden') throw bad(403, 'यो सूची जाँचमा छ'); await q(`update agro_listings set status='active',sold_at=null,ts=now(),expires=now()+make_interval(days=>$2) where id=$1`, [x.id, DAYS[x.cat]]); }
    else throw bad(400, 'अनुरोध मिलेन'); return { json: { ok: true } };
  }

  /* ---------- buyers, mandis and traders ---------- */
  async function buyer(r) {
    const o = mine(r), b = r.body || {}; if (b.consent !== true) throw bad(400, 'सहमतिमा चिन्ह लगाउनुहोस्'); const name = str(b.name, 80), ph = phone(b.phone), cats = [...new Set([].concat(b.cats || []))].filter(c => CATS[c]), radius = RADIUS.includes(+b.radius) ? +b.radius : 0, [d, lat, lon] = spot(b);
    if (!name) throw bad(400, 'नाम लेख्नुहोस्'); if (!ph) throw bad(400, 'फोन नम्बर मिलेन। १० अङ्कको मोबाइल नम्बर राख्नुहोस्'); if (!cats.length) throw bad(400, 'के के किन्नुहुन्छ, छान्नुहोस्');
    const old = (await q('select id,name,biz,phone,owner from agro_buyers where owner=any($1) order by id limit 1', [o])).rows[0], biz = str(b.biz, 100), ip = await visitorKey(r);
    if (!old && (await q(`select count(*)::int n from agro_buyers where ip=$1 and ts>now()-interval '24 hours'`, [ip])).rows[0].n >= 10) throw bad(429, 'केही बेरपछि प्रयास गर्नुहोस्');
    // A new name or number has to be checked again.
    await q(`insert into agro_buyers(owner,name,biz,phone,cats,district,place,lat,lon,radius,about,ip) values($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) on conflict(owner) do update set name=$2,biz=$3,phone=$4,cats=$5,district=$6,place=$7,lat=$8,lon=$9,radius=$10,about=$11,verified=agro_buyers.verified and agro_buyers.name=$2 and agro_buyers.biz=$3 and agro_buyers.phone=$4`, [old?.owner || o[0], name, biz, ph, cats, d, str(b.place, 80), lat, lon, radius, str(b.about, 300), ip]);
    return own(r);
  }
  async function sub(r) { const s = r.body?.sub; if (s && !Push.valid(s)) throw bad(400, 'यो फोनमा सूचना चल्दैन'); const n = (await q(`update agro_buyers set push=$2 where owner=any($1)`, [mine(r), s ? JSON.stringify({ endpoint: s.endpoint, keys: { p256dh: s.keys.p256dh, auth: s.keys.auth } }) : null])).rowCount; if (!n) throw bad(404, 'पहिले खरिददार दर्ता गर्नुहोस्'); return { json: { ok: true } }; }
  async function leave(r) { await q('delete from agro_buyers where owner=any($1)', [mine(r)]); return { json: { ok: true } }; }

  async function open(r, [a, b, c]) {
    if (a !== 'market') return; const g = r.method === 'GET', p = r.method === 'POST';
    if (g && b === 'photo') return photo(c);
    if (!limit((g ? 'mg' : 'mp') + r.ip, g ? 240 : 60, 60000)) throw bad(429, 'केही बेरपछि प्रयास गर्नुहोस्');
    if (g) return !b ? browse(r) : b === 'mine' ? own(r) : undefined;
    if (p && !b) return create(r); const f = { parse, act, report, buyer, push: sub, leave }[b]; if (p && f) return f(r);
  }
  // Every night: what has been closed or expired for 30 days is deleted, with its photo and phone number.
  const daily = () => q(`delete from agro_listings where (status in ('sold','removed') and coalesce(sold_at,ts)<now()-interval '30 days') or expires<now()-interval '30 days'`);

  async function admin(r, u, [a, b, c]) {
    if (a !== 'market') return null; need(u, 'editor'); const m = r.method, pg = Math.max(0, parseInt(r.query.page) || 0), id = parseInt(c) || 0;
    if (m === 'GET') {
      if (r.query.tab === 'buyers') { const w = r.query.status === 'new' ? 'not verified' : 'true'; return { json: { total: (await q(`select count(*)::int n from agro_buyers where ${w}`)).rows[0].n, page: pg, rows: (await q(`select id,ts,name,biz,phone,cats,district,place,radius,about,verified,active,push is not null push from agro_buyers where ${w} order by verified,id desc limit 40 offset ${pg * 40}`)).rows } }; }
      const w = { open: `l.status='active' and l.expires>now()`, hidden: `l.status='hidden'`, sold: `l.status='sold'`, reported: `exists(select 1 from agro_reports where listing=l.id)` }[r.query.status] || 'true';
      return { json: { total: (await q(`select count(*)::int n from agro_listings l where ${w}`)).rows[0].n, page: pg, rows: (await q(`select l.id,${SHOW},l.said,l.status,l.expires,l.expires<now() old,(select count(*)::int from agro_reports where listing=l.id) reports,(select string_agg(nullif(reason,''),', ') from agro_reports where listing=l.id) reasons from agro_listings l where ${w} order by l.id desc limit 40 offset ${pg * 40}`)).rows } };
    }
    const T = b === 'b' ? 'agro_buyers' : b === 'l' ? 'agro_listings' : null; if (!T) return null; const x = (await q(`select * from ${T} where id=$1`, [id])).rows[0]; if (!x) throw bad(404, 'भेटिएन'); const nm = x.title || x.name;
    if (m === 'DELETE') { await q(`delete from ${T} where id=$1`, [id]); await audit(r, u.email, 'delete', b === 'b' ? 'buyer' : 'listing', nm); return { json: { ok: true } }; }
    if (m === 'PUT' && b === 'b') { const v = r.body?.verified === true; await q('update agro_buyers set verified=$2,updated_by=$3 where id=$1', [id, v, u.email]); await audit(r, u.email, 'update', 'buyer', nm, { verified: x.verified }, { verified: v }); return { json: { ok: true } }; }
    if (m === 'PUT' && b === 'l') { const s = r.body?.status; if (!['active', 'hidden'].includes(s)) throw bad(400, 'स्थिति मिलेन'); await q('update agro_listings set status=$2,updated_by=$3 where id=$1', [id, s, u.email]); if (s === 'active') await q('delete from agro_reports where listing=$1', [id]); await audit(r, u.email, 'update', 'listing', nm, { status: x.status }, { status: s }); return { json: { ok: true } }; }
    return null;
  }
  return { open, admin, migrate, daily, phone, dist };
};
