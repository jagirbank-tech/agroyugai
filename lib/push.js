// Web push without a paid service: VAPID (RFC 8292) and aes128gcm message encryption (RFC 8291), with Node's own crypto.
const crypto = require('crypto');
const b = s => Buffer.from(s, 'base64url'), u = x => Buffer.from(x).toString('base64url'), mac = (k, d) => crypto.createHmac('sha256', k).update(d).digest();
// Only the push services of the real browsers: the address comes from the visitor's phone.
const HOSTS = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[\w-]+\.push\.apple\.com|[\w.-]+\.notify\.windows\.com)$/;
exports.valid = s => { try { const x = new URL(s.endpoint); return x.protocol === 'https:' && !x.port && !x.username && HOSTS.test(x.hostname) && s.endpoint.length < 1000 && b(s.keys.p256dh).length === 65 && b(s.keys.p256dh)[0] === 4 && b(s.keys.auth).length === 16; } catch { return false; } };
exports.newKeys = () => { const { publicKey: p, privateKey: k } = crypto.generateKeyPairSync('ec', { namedCurve: 'P-256' }), j = p.export({ format: 'jwk' }); return { pub: u(Buffer.concat([Buffer.from([4]), b(j.x), b(j.y)])), key: k.export({ format: 'jwk' }) }; };
exports.seal = (text, keys, own, salt = crypto.randomBytes(16)) => {
  const e = crypto.createECDH('prime256v1'); own ? e.setPrivateKey(own) : e.generateKeys();
  const ua = b(keys.p256dh), me = e.getPublicKey(), ikm = mac(mac(b(keys.auth), e.computeSecret(ua)), Buffer.concat([Buffer.from('WebPush: info\0'), ua, me, Buffer.from([1])])), prk = mac(salt, ikm);
  const c = crypto.createCipheriv('aes-128-gcm', mac(prk, 'Content-Encoding: aes128gcm\0\x01').subarray(0, 16), mac(prk, 'Content-Encoding: nonce\0\x01').subarray(0, 12)), rs = Buffer.alloc(4); rs.writeUInt32BE(4096);
  return Buffer.concat([salt, rs, Buffer.from([65]), me, c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]);
};
// Returns false when the phone has switched the notice off, so that the address can be removed.
exports.send = async (sub, msg, v) => {
  if (!exports.valid(sub)) return false;
  const h = u(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + u(JSON.stringify({ aud: new URL(sub.endpoint).origin, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://agroyugai-website.vercel.app' }));
  const sig = crypto.sign('sha256', Buffer.from(h), { key: crypto.createPrivateKey({ key: v.key, format: 'jwk' }), dsaEncoding: 'ieee-p1363' });
  const f = await (exports.fetch || fetch)(sub.endpoint, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(6000), headers: { Authorization: `vapid t=${h}.${u(sig)}, k=${v.pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: '86400', Urgency: 'high' }, body: exports.seal(JSON.stringify(msg), sub.keys) });
  return ![404, 410].includes(f.status);
};
