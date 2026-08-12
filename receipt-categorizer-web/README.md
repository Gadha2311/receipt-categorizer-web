# Receipt Categorizer (Web) 🧾

A web app version — scan a receipt with your webcam or phone browser, and
Google Gemini's vision model extracts vendor, date, itemized breakdown,
total, and spending category. Everything is stored locally in your
browser's IndexedDB. Includes a dashboard with category and monthly
spending charts.

**100% free to build and run.** No backend, no server costs, no paid API
tier required.

## Stack

| Layer | Tech | Cost |
|---|---|---|
| Framework | React + Vite | Free |
| AI extraction | Gemini 1.5 Flash API | Free tier (no card required) |
| Local storage | IndexedDB via Dexie.js | Free, runs in-browser |
| Charts | Recharts | Free, open source |
| Routing | React Router | Free |

## Setup

### 1. Get a free Gemini API key
Go to [aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey),
sign in with a Google account, and generate a key. No credit card needed.

### 2. Install dependencies
```bash
npm install
```

### 3. Add your API key
```bash
cp .env.example .env
```
Then edit `.env`:
```
VITE_GEMINI_API_KEY=your_actual_key_here
```

### 4. Run it
```bash
npm run dev
```
Open the printed local URL (usually `http://localhost:5173`).

On your phone, connect to the same Wi-Fi as your computer and visit your
computer's local network IP with the port (e.g. `http://192.168.1.x:5173`)
to test the camera capture flow on mobile Chrome/Safari.

### 5. Build for production (optional)
```bash
npm run build
```
This outputs a static `dist/` folder you can deploy for free to
**Vercel**, **Netlify**, **Cloudflare Pages**, or **GitHub Pages** — all
have generous free tiers for static sites.

> ⚠️ Important: since this is a client-only app, your Gemini API key ends
> up in the browser bundle. That's fine for a personal project or demo,
> but if you deploy this publicly, anyone could extract and use your key.
> For a real production app, proxy the Gemini call through a small
> serverless function (e.g. a free Vercel/Netlify function) so the key
> stays server-side.

## Project structure

```
receipt-categorizer-web/
├── index.html
├── src/
│   ├── main.jsx                    # React root + router
│   ├── App.jsx                     # Route definitions
│   ├── index.css                   # Design tokens + global styles
│   ├── pages/
│   │   ├── DashboardPage.jsx       # Charts + receipt list
│   │   ├── ScanPage.jsx            # Upload/capture + AI extraction
│   │   └── ReceiptDetailPage.jsx   # View/edit/delete a receipt
│   └── services/
│       ├── geminiService.js        # Gemini API call + JSON schema prompt
│       └── database.js             # IndexedDB CRUD via Dexie
```

## How the camera capture works on web

There's no native camera API in a browser the way there is in React
Native. Instead, `ScanPage.jsx` uses a plain HTML file input with the
`capture="environment"` attribute:

```html
<input type="file" accept="image/*" capture="environment" />
```

On mobile browsers (iOS Safari, Android Chrome) this opens the device
camera directly. On desktop, it just opens a file picker — which is the
correct fallback since desktops don't have a rear camera.

## How the AI extraction works

`geminiService.js` sends the receipt image as inline base64 data in a
single multimodal Gemini API call, with a prompt that specifies an exact
JSON schema (vendor, date, items, total, category). This does OCR and
categorization in one step — no separate OCR engine needed.

## Suggested next steps / stretch goals

- [ ] Add a serverless proxy function so the Gemini key isn't exposed client-side
- [ ] Add Supabase (free tier) for account-based sync across devices
- [ ] Export monthly spending as CSV
- [ ] Add budget limits per category with an in-app warning banner
- [ ] Drag-and-drop image upload on desktop
- [ ] PWA support (installable, works offline) via `vite-plugin-pwa`

## Known limitations (v1)

- Data lives in browser IndexedDB — clearing browser data or switching
  devices loses your history (see the Supabase stretch goal above).
- No image compression before sending to Gemini — fine for a demo, but
  downscaling large phone photos before base64-encoding would reduce
  upload size and latency.
- API key is bundled client-side (see the security note above).
