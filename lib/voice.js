// The assistant's speaking voice: a Nepali "bahini" or "bhai". It comes from Google's voice library when that has a
// Nepali voice, and is otherwise designed from a description. The admin listens to the choices and picks one.
const PRE = { bahini: 'Sulafat', bhai: 'Achird' };
const GENDER = { bahini: 'female', bhai: 'male' };
const DESIGN = {
  bahini: 'A friendly Nepali woman in her mid 20s from a hill village in Nepal. Native Nepali speaker with an authentic everyday Nepali accent from Nepal, not Hindi or Indian and not foreign. Warm, clear, natural voice, like a younger sister chatting with farmers over tea.',
  bhai: 'A friendly Nepali man in his late 20s from a hill village in Nepal. Native Nepali speaker with an authentic everyday Nepali accent from Nepal, not Hindi or Indian and not foreign. Warm, relaxed, natural voice, like a younger brother chatting with farmers over tea.'
};
const STYLE = 'warm, relaxed and conversational, at an easy pace, like talking with a neighbour';
const SAMPLE = 'नमस्ते हजुर! अहिले काउली रोप्ने बेला भएको छ। एक रोपनीमा पचास डोका जति गोबर मल हाल्नुस्, अनि पानी चाहिँ फेदमा मात्रै दिनुस् है। हजुरको बारीमा पानीको बन्दोबस्त कस्तो छ?';
const ID = /^[\w.-]{2,120}$/;

exports.WHO = Object.keys(PRE);
exports.make = ({ q, bad, clean, audit, need, limit, key, speak }) => {
  const base = () => process.env.GEMINI_BASE || 'https://generativelanguage.googleapis.com';
  async function api(path, body) {
    const f = await fetch(base() + '/v1beta/voices' + path, { method: body ? 'POST' : 'GET', signal: AbortSignal.timeout(body ? 40000 : 12000), headers: { 'content-type': 'application/json', 'x-goog-api-key': key() }, body: body && JSON.stringify(body) });
    const j = await f.json().catch(() => ({})); if (!f.ok) throw Object.assign(new Error(`${f.status} ${String(j?.error?.message || '').slice(0, 200)}`), { http: f.status });
    return j;
  }
  const tidy = v => ({ id: v.id, name: String(v.display_name || v.id).slice(0, 80), made: v.type === 'prompted', lang: String([v.language_code, v.prompted?.language_code, v.prebuilt?.language_code, v.language_codes].flat().find(Boolean) || ''), about: [v.persona || v.prompted?.persona, v.accent || v.prompted?.accent, v.context || v.prompted?.context].filter(Boolean).join(', ').slice(0, 160) });
  const library = async who => ((await api('?' + new URLSearchParams([['language_code', 'ne-NP'], ['language_code', 'ne'], ['gender', GENDER[who]], ['type', 'prebuilt'], ['page_size', '50']]))).voices || []).filter(v => ID.test(v.id || '')).map(tidy).filter(v => !v.lang || /^ne/i.test(v.lang));
  const mine = async () => ((await api('?' + new URLSearchParams([['type', 'prompted'], ['page_size', '100']]))).voices || []).filter(v => ID.test(v.id || '')).map(v => ({ ...tidy(v), who: /^bhai/.test(v.display_name || '') ? 'bhai' : 'bahini' }));
  async function design(who, input, n = '') {
    const v = await api('', { store: true, voice: { model: 'gemini-3.8-flash-tts', type: 'prompted', display_name: who + n, gender: GENDER[who], language_code: 'ne-NP', prompted: { input } } });
    if (!ID.test(v.id || '')) throw new Error('no voice id'); return { ...tidy(v), made: true };
  }
  const row = async () => (await q(`select data from agro_items where kind='meta' and id='voice'`)).rows[0]?.data || {};
  const save = async (who, v) => { await q(`insert into agro_items(kind,id,data,pos,updated_by) values('meta','voice',$1,0,'voice') on conflict(kind,id) do update set data=agro_items.data||$1,updated_at=now()`, [JSON.stringify({ [who]: v })]); at = 0; await q(`delete from agro_cache where key=$1`, ['voice-' + who]); };
  let at = 0, now = {};
  const chosen = async () => { if (Date.now() - at > 60000) { now = await row(); at = Date.now(); } return now; };
  // First use of a voice: one request makes it, the others speak with a ready voice meanwhile.
  async function voice(who) {
    const have = (await chosen())[who]; if (have?.id && (have.made || have.by || have.lang != null)) return have;
    const turn = (await q(`insert into agro_cache(key,data,exp) values($1,'{}',now()+interval '10 minutes') on conflict(key) do update set exp=now()+interval '10 minutes' where agro_cache.exp<now() returning 1`, ['voice-' + who])).rowCount;
    if (turn) try {
      const L = await library(who).catch(() => []), v = L.find(x => /young|friend|warm|casual|convers/i.test(x.about + x.name)) || L[0] || await design(who, DESIGN[who]);
      await save(who, v); return v;
    } catch (e) { await q(`insert into agro_visits(event,view,detail) values('error','voice',$1)`, [String(e.message).slice(0, 300)]); }
    return { id: PRE[who], name: PRE[who], ready: true };
  }
  return {
    pre: who => PRE[who],
    body: (t, id) => ({ contents: [{ role: 'user', parts: [{ text: t, speech_metadata: { style: STYLE } }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { voice: id } } } }),
    voice, forget: async who => { await q(`update agro_items set data=data-$1 where kind='meta' and id='voice'`, [who]); at = 0; },
    names: async () => { const c = await chosen(); return Object.fromEntries(Object.entries(c).map(([k, v]) => [k, `${v.made ? 'made' : 'library'}:${v.name} [${v.lang || '?'}] ${v.about || ''}`.trim()])); },
    async admin(r, u, [a, b]) {
      if (a !== 'voices') return null;
      need(u, 'superadmin'); if (!key()) throw bad(400, 'Gemini key राखिएको छैन');
      const x = r.body || {};
      if (r.method === 'GET') {
        const err = [], g = f => f.catch(e => { err.push(e.message); return []; }), [f, m, own] = await Promise.all([g(library('bahini')), g(library('bhai')), g(mine())]);
        const c = await row(), out = { chosen: c, design: DESIGN, error: err[0] || '' };
        for (const [w, L] of [['bahini', f], ['bhai', m]]) { out[w] = [...own.filter(v => v.who === w), ...L.slice(0, 12), { id: PRE[w], name: PRE[w], about: '' }]; if (c[w]?.id && !out[w].some(v => v.id === c[w].id)) out[w].unshift(c[w]); }
        return { json: out };
      }
      if (r.method !== 'POST') return null;
      if (!limit('voices', 60, 3600000)) throw bad(429, 'केही बेरपछि प्रयास गर्नुहोस्');
      if (b === 'sample') { if (!ID.test(x.id || '')) throw bad(400, 'स्वर मिलेन'); return speak(SAMPLE, x.id); }
      if (!PRE[x.who]) throw bad(400, 'स्वर मिलेन');
      if (b === 'make') {
        const input = clean(String(x.input || '')).trim(); if (input.length < 20 || input.length > 600) throw bad(400, 'स्वरको वर्णन २० देखि ६०० अक्षरमा लेख्नुहोस्');
        let v; try { v = await design(x.who, input, ' ' + new Date().toISOString().slice(5, 16).replace('T', ' ')); } catch (e) { throw bad(502, 'स्वर बनेन: ' + e.message); }
        await audit(r, u.email, 'create', 'voice', v.name, null, { input }); return { json: v };
      }
      if (b === 'choose') { if (!ID.test(x.id || '')) throw bad(400, 'स्वर मिलेन'); const v = { id: x.id, name: clean(String(x.name || x.id)).slice(0, 80), made: !!x.made, by: u.email }; await save(x.who, v); await audit(r, u.email, 'update', 'voice', v.name, null, { who: x.who }); return { json: { ok: true } }; }
      return null;
    }
  };
};
