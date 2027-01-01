// What search engines and AI assistants read: the page head, an English page about the service, robots.txt, sitemap.xml and llms.txt.
// All of it comes from the "seo" setting in the admin panel. Sent from the server, because most AI crawlers do not run JavaScript.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
// Names the companies publish. xAI and DeepSeek have not published reliable ones: these are the names seen in practice.
const BOTS = { chatgpt: ['OAI-SearchBot', 'ChatGPT-User', 'GPTBot'], gemini: ['Google-Extended', 'Gemini-Deep-Research'], claude: ['Claude-SearchBot', 'Claude-User', 'ClaudeBot'], grok: ['GrokBot', 'xAI-Grok'], deepseek: ['DeepSeekBot'], perplexity: ['PerplexityBot', 'Perplexity-User'] };
const ASK = [['ChatGPT', 'https://chatgpt.com/?q='], ['Gemini', 'https://gemini.google.com/app'], ['Claude', 'https://claude.ai/new?q='], ['Grok', 'https://grok.com/?q='], ['DeepSeek', 'https://chat.deepseek.com/'], ['Perplexity', 'https://www.perplexity.ai/search?q=']];
exports.default = {
  title: 'Agro Yug AI - AI for Farmers Who Need Real Support', brand: 'Agro Yug AI', url: 'https://agroyugai-website.vercel.app', index: true,
  desc: 'AI for farmers in Nepal. Speak Nepali to keep farm accounts, check crop disease, see weather and market prices, and sell livestock by direct call.',
  keywords: ['Agro Yug AI', 'AI for farmers', 'AI for farmers in Nepal', 'Nepali farming app', 'Nepali voice assistant for farmers', 'krishi app Nepal', 'kisan app Nepal', 'farm accounting app', 'crop disease detection by photo', 'Kalimati vegetable price today', 'farm weather forecast Nepal', 'sell goat in Nepal', 'sell cow in Nepal', 'buy livestock Nepal', 'agriculture technician Nepal', 'JTA Nepal', 'smart farming Nepal'],
  about: 'Agro Yug AI is a voice-first farming assistant for farmers in Nepal. A farmer presses one button and speaks Nepali. The assistant answers farming questions, writes sales and expenses into a ledger, and helps sell animals, milk and vegetables directly to buyers. It works in the browser on Android phones, iPhones and computers, and can be installed like an app.',
  features: ['Farming advice by voice in Nepali, with the source shown when the answer comes from checked Nepali farming references', 'Farm ledger: say "I sold vegetables for 10,000" in Nepali and the income is recorded', 'Crop disease check from a photo of the leaf', 'Nine-day weather forecast for every district of Nepal, with advice on spraying and watering', 'Daily wholesale vegetable and fruit prices from Kalimati market, Kathmandu', 'Marketplace: list livestock, milk, vegetables or grain with a photo and a spoken sentence; buyers and sellers phone each other directly', 'Questions to veterinary doctors and agriculture technicians (JTA)', 'Monthly profit planner by crop, land and investment'],
  faq: [
    { title: 'What is Agro Yug AI?', text: 'Agro Yug AI is a Nepali voice assistant for farmers. It gives farming advice, keeps farm accounts, shows weather and Kalimati market prices, checks crop photos for disease, and helps farmers sell directly to buyers.' },
    { title: 'Who is it for?', text: 'Small and commercial farmers, farming firms and cooperatives in Nepal, and the traders who buy from them. It is made for people who would rather speak than type.' },
    { title: 'Which language does it use?', text: 'The app listens, answers and speaks in Nepali.' },
    { title: 'How do I sell a goat, cow or vegetables with it?', text: 'Open Kinbech, take a photo and say what you are selling, how much, the price and the place. Check the listing and publish it. Buyers call your phone directly, and you press Sold when it is done.' },
    { title: 'Can it identify crop disease?', text: 'It suggests a likely disease from a clear photo of the leaf, with home remedies first. The result can be wrong, so a technician should confirm it before any pesticide is used.' },
    { title: 'Does it work without internet?', text: 'Once installed, the app opens and the ledger can be used without internet. Advice, prices and weather need a connection.' }],
  google: '', bing: '', profiles: [], image: '',
  chatgpt: true, gemini: true, claude: true, grok: true, deepseek: true, perplexity: true, question: 'What is Agro Yug AI and how does it help farmers in Nepal?'
};
exports.check = (d, bad) => {
  const s = (k, n) => d[k] = String(d[k] ?? '').replace(/\s+/g, ' ').trim().slice(0, n), lines = (k, n, m) => d[k] = (Array.isArray(d[k]) ? d[k] : []).map(x => String(x).trim().slice(0, m)).filter(Boolean).slice(0, n);
  s('title', 120); s('brand', 60); s('desc', 320); s('question', 200); s('image', 400); d.about = String(d.about ?? '').trim().slice(0, 4000);
  if (!d.title || !d.desc || !d.brand) throw bad(400, 'शीर्षक, विवरण र ब्रान्डको नाम चाहिन्छ');
  let u; try { u = new URL(d.url); } catch { throw bad(400, 'साइटको ठेगाना https:// बाट सुरु हुनुपर्छ'); } if (u.protocol !== 'https:') throw bad(400, 'साइटको ठेगाना https:// बाट सुरु हुनुपर्छ'); d.url = u.origin;
  lines('keywords', 60, 80); lines('features', 30, 300); lines('profiles', 12, 300); d.profiles = d.profiles.filter(x => /^https:\/\//.test(x));
  d.faq = (Array.isArray(d.faq) ? d.faq : []).map(x => ({ title: String(x?.title || '').trim().slice(0, 200), text: String(x?.text || '').trim().slice(0, 1500) })).filter(x => x.title && x.text).slice(0, 25);
  // People often paste the whole <meta> tag: keep only the code.
  for (const k of ['google', 'bing']) { const v = String(d[k] || ''); d[k] = (/content=["']([^"']+)/.exec(v)?.[1] || v).trim(); if (d[k] && !/^[\w-]{10,100}$/.test(d[k])) throw bad(400, 'प्रमाणीकरण कोड मिलेन: ' + k); }
  for (const k of ['index', ...Object.keys(BOTS)]) d[k] = d[k] !== false; return d;
};
const pic = s => s.image ? (/^https:/.test(s.image) ? s.image : s.url + '/' + s.image.replace(/^\//, '')) : s.url + '/og.jpg';
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
function head(s, p, title = s.title, desc = s.desc) {
  const u = s.url + p, org = { '@type': 'Organization', '@id': s.url + '/#org', name: s.brand, alternateName: 'एग्रो युग एआई', url: s.url + '/', logo: s.url + '/icon-512.png', areaServed: 'Nepal', ...(s.profiles.length ? { sameAs: s.profiles } : {}) };
  const g = [org, { '@type': 'WebSite', '@id': s.url + '/#site', name: s.brand, alternateName: 'एग्रो युग एआई', url: s.url + '/', inLanguage: ['ne', 'en'], description: s.desc, publisher: { '@id': s.url + '/#org' } }, { '@type': 'WebApplication', name: s.brand, url: s.url + '/', description: s.desc, applicationCategory: 'BusinessApplication', operatingSystem: 'Android, iOS, Windows, macOS (web browser)', inLanguage: 'ne', image: pic(s), featureList: s.features, audience: { '@type': 'Audience', audienceType: 'Farmers', geographicArea: { '@type': 'Country', name: 'Nepal' } }, publisher: { '@id': s.url + '/#org' } }];
  if (p === '/about' && s.faq.length) g.push({ '@type': 'FAQPage', '@id': u + '#faq', mainEntity: s.faq.map(f => ({ '@type': 'Question', name: f.title, acceptedAnswer: { '@type': 'Answer', text: f.text } })) });
  const m = (k, v, a = 'name') => v ? `<meta ${a}="${k}" content="${esc(v)}">\n` : '';
  return `<title>${esc(title)}</title>\n` + m('description', desc) + m('keywords', s.keywords.join(', ')) + m('robots', s.index ? 'index, follow, max-snippet:-1, max-image-preview:large' : 'noindex') + `<link rel="canonical" href="${esc(u)}">\n` + m('google-site-verification', s.google) + m('msvalidate.01', s.bing)
    + m('og:type', 'website', 'property') + m('og:site_name', s.brand, 'property') + m('og:title', title, 'property') + m('og:description', desc, 'property') + m('og:url', u, 'property') + m('og:image', pic(s), 'property') + m('twitter:card', 'summary_large_image') + m('twitter:title', title) + m('twitter:description', desc) + m('twitter:image', pic(s)) + ld({ '@context': 'https://schema.org', '@graph': g });
}
let page;
const home = s => { page ??= fs.readFileSync(path.join(__dirname, 'page.html'), 'utf8'); return page.replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => head(s, '/')).replace(/<!--en-->[\s\S]*?<!--\/en-->/, () => `<p lang="en" class="en">${esc(s.title)}. <a href="/about">About ${esc(s.brand)} in English</a></p>`); };
function about(s) {
  const q = encodeURIComponent(s.question + ' ' + s.url + '/about');
  return `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n${head(s, '/about', `About ${s.brand}: how it helps farmers in Nepal`)}\n<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="/icon-192.png"><meta name="theme-color" content="#0b3d22">
<style>*{box-sizing:border-box}body{margin:0;color:#12301f;background:#fff;font:18px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}header{background:#f7c948;padding:44px 20px 40px}.w{max-width:760px;margin:0 auto}h1,h2,h3{color:#0b3d22;line-height:1.25;text-wrap:balance}h1{font-size:clamp(30px,6vw,46px);margin:18px 0 12px}h2{font-size:28px;margin:44px 0 12px}h3{font-size:20px;margin:24px 0 4px}p{margin:0 0 12px}main{padding:8px 20px 60px}li{margin:8px 0}a{color:#1f7a3d}.b{display:inline-block;background:#0b3d22;color:#fff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:8px;margin:10px 10px 0 0}.a a{display:inline-block;border:2px solid #0b3d22;color:#0b3d22;border-radius:8px;padding:8px 16px;margin:0 8px 10px 0;text-decoration:none;font-weight:600}header img{display:block;border-radius:14px}a:focus-visible{outline:3px solid #e39b0b;outline-offset:2px}footer{background:#0b3d22;color:#e7f4e4;padding:24px 20px}footer a{color:#f7c948}</style></head>
<body><header><div class="w"><img src="/icon-192.png" width="72" height="72" alt="${esc(s.brand)} logo"><h1>${esc(s.title)}</h1><p>${esc(s.desc)}</p><a class="b" href="/">Open the app</a></div></header>
<main class="w"><h2>What ${esc(s.brand)} is</h2>${s.about.split(/\n{2,}/).map(p => `<p>${esc(p)}</p>`).join('')}${s.features.length ? `<h2>What it does</h2><ul>${s.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}${s.faq.length ? `<h2 id="faq">Questions and answers</h2>${s.faq.map(f => `<h3>${esc(f.title)}</h3><p>${esc(f.text)}</p>`).join('')}` : ''}
<h2>Ask an AI assistant about it</h2><p class="a">${ASK.map(([n, u]) => `<a href="${esc(u + (/q=$/.test(u) ? q : ''))}" target="_blank" rel="noopener nofollow">${n}</a>`).join('')}</p></main><footer><div class="w">${esc(s.brand)} (<span lang="ne">एग्रो युग एआई</span>), Nepal. <a href="/">Open the app</a></div></footer></body></html>`;
}
const robots = s => { const r = 'Allow: /\nAllow: /api/site\nAllow: /api/media/\nDisallow: /api/\nDisallow: /admin\n'; return `User-agent: *\n${r}\n` + Object.entries(BOTS).map(([k, L]) => L.map(b => 'User-agent: ' + b + '\n').join('') + (s[k] ? r : 'Disallow: /\n')).join('\n') + `\nSitemap: ${s.url}/sitemap.xml\n`; };
const sitemap = (s, at) => `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['/', '/about'].map(p => `<url><loc>${esc(s.url + p)}</loc>${at ? `<lastmod>${at}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
const llms = s => `# ${s.brand}\n\n> ${s.desc}\n\n${s.about}\n\n## What it does\n\n${s.features.map(f => '- ' + f).join('\n')}\n\n## Questions and answers\n\n${s.faq.map(f => `### ${f.title}\n\n${f.text}`).join('\n\n')}\n\n## Links\n\n- [Open the app (Nepali)](${s.url}/)\n- [About in English](${s.url}/about)\n`;
const PAGES = { '/': 'home', '/about': 'about', '/robots.txt': 'robots', '/sitemap.xml': 'sitemap', '/llms.txt': 'llms', '/indexnow.txt': 'indexnow' };
exports.which = (p, query) => PAGES[p] || (/^\/api\/index\/?$/.test(p) && Object.values(PAGES).includes(query.page) ? query.page : null);
exports.send = (k, s, at, key, sure) => {
  const [raw, type] = { home: () => [home(s), 'text/html'], about: () => [about(s), 'text/html'], robots: () => [robots(s), 'text/plain'], sitemap: () => [sitemap(s, at), 'application/xml'], llms: () => [llms(s), 'text/plain'], indexnow: () => [key || '', 'text/plain'] }[k]();
  return { raw, headers: { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': `public, max-age=0, s-maxage=${sure ? 60 : 5}, stale-while-revalidate=${sure ? 86400 : 5}` } };
};
// IndexNow tells Bing (which several assistants search with) that the pages changed.
exports.newKey = () => crypto.randomBytes(16).toString('hex');
exports.ping = async (s, key) => { const f = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', signal: AbortSignal.timeout(5000), headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(s.url).host, key, keyLocation: s.url + '/indexnow.txt', urlList: [s.url + '/', s.url + '/about'] }) }); return f.status === 200 || f.status === 202; };
