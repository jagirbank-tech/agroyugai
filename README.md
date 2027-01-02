# Agro Yug AI

Website, API and superadmin panel. Live at https://agroyugai-website.vercel.app, updated on every push to `main`.

| Path | What it is |
|---|---|
| `public/` | Website (`/`) and superadmin panel (`/admin`) |
| `api/index.js` | The one Vercel function that serves `/api/*` |
| `lib/core.js` | Login, content, media, logs, AI |
| `lib/defaults.js` | First content, copied to the database once |
| `server.js` | Runs everything on one machine, for local work |

## Go live on Vercel

1. Push this folder to a GitHub repository. In the Vercel project: Settings, Git, connect that repository. Every push then deploys by itself.
2. In the project: Storage, create a Postgres database (Neon) and connect it. Vercel adds `DATABASE_URL`.
3. Settings, Environment Variables: add `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Add `GEMINI_API_KEY` for AI advice, photo checks, and voice on iPhone.
4. Redeploy, then open `/admin`. Tables and first content are created on the first visit.

Locked out? Set a new `ADMIN_PASSWORD` and `ADMIN_RESET=1`, redeploy, log in, then remove `ADMIN_RESET`.

## Run locally

    npm install
    DATABASE_URL=postgres://... ADMIN_EMAIL=... ADMIN_PASSWORD=... npm start

## Roles

- superadmin: everything
- editor: homepage, menus, pages, words, crops, images
- viewer: read only, visitor log

Visitor log keeps page names, event names and error text. It never stores what a farmer typed or their ledger.

## थप सेवाहरू (lib/modules.js, public/more.js)

- **मौसम**: MET Norway (CC BY 4.0), key चाहिँदैन। एक घण्टाजति डाटाबेसमा जम्मा रहन्छ।
- **बजार भाउ**: कालीमाटी बजार समितिको दैनिक थोक मूल्य (https://kalimatimarket.gov.np/price)। हरेक दिनको भाउ `agro_rates` मा बस्छ।
- **नजिकका पसल**: एडमिनका पसल पहिले, त्यसपछि OpenStreetMap (ODbL, overpass.private.coffee, ठाउँअनुसार सानो टुक्रा, ३० दिन जम्मा रहन्छ)।
- **कृषि डाक्टर**: `expert` सूची, किसानका अनुरोध `agro_requests` मा।
- **सिक्ने फोटो**: `agro_samples`। स्वीकृत फोटो रोग जाँच्दा एआईलाई नमुनाका रूपमा जान्छ र ZIP मा डाउनलोड हुन्छ।
- `public/ref` का फोटो: PlantVillage, CC BY-SA 3.0। स्रोत लेख्नुपर्छ। यो सेटबाट मोडेल तालिम गरे त्यो मोडेलमा पनि यही लाइसेन्स लागू हुने भनिएको छ।
- दैनिक काम: `vercel.json` को cron ले `/api/daily` चलाउँछ।

## सहायकको ज्ञान र Gmail लगइन

- `lib/knowledge.js`: सुरुको ज्ञान (स्रोतसहित)। पहिलो पटक मात्र डाटाबेसमा जान्छ, त्यसपछि एडमिनको **सहायकको ज्ञान** बाट चल्छ। प्रश्नसँग मिल्ने ४ वटासम्म जानकारी एआईलाई दिइन्छ।
- `lib/members.js`: Google लगइन (ID token सर्भरमा जाँचिन्छ), किसानको लेजर/फार्म/योजना, जवाफको प्रतिक्रिया।
- लगइन खोल्न: Google Cloud Console मा Web client ID बनाउने, Authorized JavaScript origins मा साइटको ठेगाना राख्ने, अनि एडमिन → **एआई र Gmail लगइन** मा Client ID राख्ने। Client secret चाहिँदैन।


## किनबेच (Direct Voice-to-Market)

- `lib/market.js`: tables `agro_listings`, `agro_buyers`, `agro_reports`; matching by category, district and distance (great-circle formula in plain SQL, PostGIS is not needed); expiry 7 to 15 days; rows are deleted 30 days after closing.
- `lib/push.js`: free browser notices (VAPID and aes128gcm). The key pair is made once and kept in the database.
- `public/market.js`, `public/sw.js`. Calls and WhatsApp use the phone's own apps (`tel:` and `wa.me`).
- A listing belongs to the phone that made it: the browser keeps a secret, the database its hash.

## दर्ता र नजिकको खोज

- `public/darta.js`: page `#darta`. Links that open the right form: `/?r=vet#darta`, `jta`, `buyer`, `vetshop`, `agrovet`. Also answers "नजिकको पशु डाक्टर", "एग्रोभेट कहाँ छ".
- `GET /api/experts?d=&lat=&lon=&for=animal|crop`: own district and within 40 km, otherwise the nearest up to 150 km. Shops and buyers work the same way.
- Nobody is shown to farmers before an admin has checked the phone number and approved.

## Search engines and AI assistants
`lib/seo.js` writes the page head, `/about` (English), `/robots.txt`, `/sitemap.xml`, `/llms.txt` from the "SEO र एआई खोज" screen in the admin panel. The home page itself is `lib/page.html`.

## Knowledge, research library and soil
- `lib/knowledge.js`, `lib/know2.js`: first content of "सहायकको ज्ञान" (Agriculture Diary 2081/2083, NARC crop guides). Afterwards the admin panel owns it.
- `lib/research.js`: abstracts of farming papers about Nepal from OpenAlex (CC0), filled by `/api/daily` and `/api/papers` a few pages at a time; soil values from NARC's digital soil map (`/api/soil?lat=&lon=`).
- Optional environment variable `OPENALEX_API_KEY` (free, openalex.org) raises the daily limit ten times.

## Knowledge pipeline (RAG)
`lib/learn.js`: finds booklets on official sites, reads their PDFs four pages at a time with Gemini (also scans and old Nepali fonts), retells them and the research abstracts as short Nepali cards, and indexes everything in `agro_knowledge_chunks` (pgvector, `halfvec(768)`, `gemini-embedding-2`).
`.github/workflows/learn.yml` calls `/api/learn` every half hour; one turn a minute at most, within the daily limits set under "एआई र Gmail लगइन". `/api/learn?stat=1` shows progress, `/api/learn?q=...` tests the search.
Plain Postgres: any database with pgvector works (Neon, Supabase), through `DATABASE_URL`.

## Government support (अनुदान)

- `lib/grants.js`: reads the notice tables of the 48 district offices of the National Agriculture Modernization Program and of namp.gov.np (no API exists), keeps calls with their last dates in `agro_grants`, leaves out tenders, price quotes, staff notices and results. Each office is read again after 8 hours, by the daily job and while people use the site.
- Lasting schemes (farmer registration, insurance, loans, complaints) are items of kind `scheme`, edited in the admin panel under "सरकारी अनुदान".
- `GET /api/grants?d=<district>`; `?stat=1` shows which offices could be read.
- `public/anudan.js`: the page, the application letter (made on the phone, not sent to the server), spoken commands ("मौसम खोल", "झापामा के अनुदान छ", "मेरो ५ रोपनी जग्गा छ") and the round microphone.
