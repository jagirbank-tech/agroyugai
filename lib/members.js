// Farmers who sign in with Google: their session, their own saved data, and feedback on the assistant's answers.
const crypto = require('crypto');
exports.tables = `
  create table if not exists agro_members(id bigserial primary key, sub text unique not null, email text not null, name text not null default '', blocked boolean not null default false, created_at timestamptz not null default now(), last_login timestamptz not null default now());
  create table if not exists agro_msessions(token text primary key, member_id bigint not null references agro_members on delete cascade, expires timestamptz not null);
  create table if not exists agro_state(member_id bigint primary key references agro_members on delete cascade, rev int not null default 1, data jsonb not null, updated_at timestamptz not null default now());
  create table if not exists agro_feedback(id bigserial primary key, ts timestamptz not null default now(), good boolean not null, question text not null, answer text not null, status text not null default 'new', ip text)`;
exports.CLIENT = /^[\w-]{10,120}\.apps\.googleusercontent\.com$/;
const DAYS = 60, COOKIE = /(?:^|;\s*)agro_m=([a-f0-9]{64})/;

exports.make = ({ q, bad, sha, rid, limit, audit, need, settings, visitorKey }) => {
  let certs = { at: 0, keys: [] };
  async function key(kid) {
    let k = certs.keys.find(k => k.kid === kid);
    if ((!k && Date.now() - certs.at > 60000) || Date.now() - certs.at > 6 * 3600e3) {
      const f = await fetch(process.env.GOOGLE_CERTS || 'https://www.googleapis.com/oauth2/v3/certs', { signal: AbortSignal.timeout(8000) }); if (!f.ok) throw bad(502, 'Google जोडिएन। फेरि प्रयास गर्नुहोस्');
      certs = { at: Date.now(), keys: (await f.json()).keys || [] }; k = certs.keys.find(k => k.kid === kid);
    }
    return k;
  }
  // Checks Google's signature, that the token was made for this site, and that it has not expired.
  async function identity(jwt, clientId) {
    const no = () => bad(401, 'Google लगइन मिलेन। फेरि प्रयास गर्नुहोस्'), P = String(jwt || '').split('.'); if (P.length !== 3 || jwt.length > 6000) throw no();
    let h, c; try { [h, c] = P.slice(0, 2).map(x => JSON.parse(Buffer.from(x, 'base64url'))); } catch { throw no(); }
    if (h.alg !== 'RS256') throw no(); const k = await key(h.kid); if (!k) throw no();
    if (!crypto.verify('RSA-SHA256', Buffer.from(P[0] + '.' + P[1]), crypto.createPublicKey({ key: k, format: 'jwk' }), Buffer.from(P[2], 'base64url'))) throw no();
    const now = Date.now() / 1000; if (c.aud !== clientId || !['accounts.google.com', 'https://accounts.google.com'].includes(c.iss) || !(c.exp > now - 30) || c.iat > now + 300 || !c.sub || !c.email || c.email_verified !== true) throw no();
    return { sub: String(c.sub), email: String(c.email).toLowerCase().slice(0, 200), name: String(c.name || '').slice(0, 100) };
  }
  const cookie = (v, age, r) => `agro_m=${v}; Path=/api; HttpOnly; SameSite=Lax; Max-Age=${age}${r.secure ? '; Secure' : ''}`;
  async function member(r) {
    const t = COOKIE.exec(r.headers.cookie || '')?.[1]; if (!t) return null;
    return (await q(`select m.id,m.email,m.name from agro_msessions s join agro_members m on m.id=s.member_id where s.token=$1 and s.expires>now() and not m.blocked`, [sha(t)])).rows[0] || null;
  }
  const state = async id => (await q('select rev,data from agro_state where member_id=$1', [id])).rows[0] || { rev: 0, data: null };
  async function open(r, a) {
    const m = r.method;
    if (a === 'google' && m === 'POST') {
      if (!limit('g' + r.ip, 20, 600000)) throw bad(429, 'केही बेरपछि प्रयास गर्नुहोस्');
      const id = (await settings()).login.clientId; if (!id) throw bad(503, 'Gmail लगइन अहिले खुलेको छैन');
      const g = await identity(r.body?.credential, id), u = (await q(`insert into agro_members(sub,email,name) values($1,$2,$3) on conflict(sub) do update set email=$2,name=$3,last_login=now() returning id,email,name,blocked`, [g.sub, g.email, g.name])).rows[0];
      if (u.blocked) throw bad(403, 'यो खाता बन्द गरिएको छ'); const t = rid(32);
      await q('delete from agro_msessions where expires<now()'); await q(`insert into agro_msessions values($1,$2,now()+make_interval(days=>$3))`, [sha(t), u.id, DAYS]);
      return { json: { user: { id: u.id, email: u.email, name: u.name }, ...await state(u.id) }, headers: { 'Set-Cookie': cookie(t, DAYS * 86400, r) } };
    }
    if (a === 'my') {
      const u = await member(r); if (m === 'GET') return { json: u ? { user: u, ...await state(u.id) } : { user: null } };
      if (!u) throw bad(401, 'लगइन गर्नुहोस्');
      if (m === 'PUT') {
        const d = r.body?.data; if (!d || typeof d !== 'object' || Array.isArray(d) || !Array.isArray(d.led)) throw bad(400, 'विवरण मिलेन'); const s = JSON.stringify(d).replace(/\\u0000/g, ''); if (s.length > 1.5e6) throw bad(413, 'लेजर धेरै ठूलो भयो');
        // Written only when nobody wrote in between: otherwise the phone gets the newer copy, joins the two and sends again.
        const x = (await q(`insert into agro_state(member_id,data) values($1,$2) on conflict(member_id) do update set data=$2,rev=agro_state.rev+1,updated_at=now() where agro_state.rev=$3 returning rev`, [u.id, s, parseInt(r.body.rev) || 0])).rows[0];
        return x ? { json: { rev: x.rev } } : { status: 409, json: { error: 'conflict', ...await state(u.id) } };
      }
      if (m === 'DELETE') { await q('delete from agro_members where id=$1', [u.id]); return { json: { ok: true }, headers: { 'Set-Cookie': cookie('', 0, r) } }; }
    }
    if (a === 'my-out' && m === 'POST') { const t = COOKIE.exec(r.headers.cookie || '')?.[1]; if (t) await q('delete from agro_msessions where token=$1', [sha(t)]); return { json: { ok: true }, headers: { 'Set-Cookie': cookie('', 0, r) } }; }
    if (a === 'feedback' && m === 'POST') {
      const b = r.body || {}, s = (v, n) => typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, n) : ''; if (typeof b.good !== 'boolean' || !s(b.q, 9) || !s(b.a, 9)) throw bad(400, 'विवरण मिलेन');
      const me = await visitorKey(r), n = (await q(`select count(*)::int d,count(*) filter(where ip=$1)::int u from agro_feedback where ts>now()-interval '24 hours'`, [me])).rows[0]; if (n.u >= 40 || n.d >= 2000) throw bad(429, 'आजको सीमा पुग्यो');
      await q('insert into agro_feedback(good,question,answer,ip) values($1,$2,$3,$4)', [b.good, s(b.q, 1500), s(b.a, 4000), me]); return { json: { ok: true } };
    }
  }
  async function admin(r, u, [a, b]) {
    const m = r.method, id = parseInt(b) || 0, page = Math.max(0, parseInt(r.query.page) || 0);
    if (a === 'members') {
      need(u, 'superadmin');
      if (m === 'GET') return { json: { total: (await q('select count(*)::int n from agro_members')).rows[0].n, page, rows: (await q(`select m.id,m.email,m.name,m.blocked,m.created_at,m.last_login,(select count(*)::int from agro_visits v where v.event='ai' and v.detail='m'||m.id and v.ts>now()-interval '30 days') asks from agro_members m where ($1='' or m.email ilike '%'||$1||'%' or m.name ilike '%'||$1||'%') order by m.last_login desc limit 40 offset $2`, [String(r.query.q || '').slice(0, 80).replace(/[%_\\]/g, '\\$&'), page * 40])).rows } };
      const x = (await q('select email,blocked from agro_members where id=$1', [id])).rows[0]; if (!x) throw bad(404, 'भेटिएन');
      if (m === 'PUT') { const v = !!r.body?.blocked; await q('update agro_members set blocked=$2 where id=$1', [id, v]); if (v) await q('delete from agro_msessions where member_id=$1', [id]); await audit(r, u.email, 'update', 'member', id, { blocked: x.blocked }, { blocked: v }); return { json: { ok: true } }; }
      if (m === 'DELETE') { await q('delete from agro_members where id=$1', [id]); await audit(r, u.email, 'delete', 'member', id); return { json: { ok: true } }; }
    }
    if (a === 'feedback') {
      need(u, 'editor');
      if (m === 'GET') { const st = String(r.query.status || ''), g = String(r.query.good || ''); const w = `($1='' or status=$1) and ($2='' or good::text=$2)`; return { json: { total: (await q(`select count(*)::int n from agro_feedback where ${w}`, [st, g])).rows[0].n, page, rows: (await q(`select id,ts,good,question,answer,status from agro_feedback where ${w} order by id desc limit 40 offset ${page * 40}`, [st, g])).rows } }; }
      if (m === 'PUT') { await q(`update agro_feedback set status='done' where id=$1`, [id]); return { json: { ok: true } }; }
      if (m === 'DELETE') { await q('delete from agro_feedback where id=$1', [id]); await audit(r, u.email, 'delete', 'feedback', id); return { json: { ok: true } }; }
    }
  }
  return { open, admin, member };
};
