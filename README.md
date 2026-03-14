# SpyOS — Autonomous Market Intelligence War Room

> Analyze any competitor's website using 100% free AI services.

## Tech Stack (All Free)

| Service | Role | Cost |
|---|---|---|
| **Groq** | LLM (Llama 3.3 70B) | Free — 30 req/min |
| **Jina AI Reader** | URL scraper | Free — no API key |
| **Next.js 15** | Framework | Open source |

---

## Quick Start

### Step 1 — Get your FREE Groq API Key

1. Go to [https://console.groq.com](https://console.groq.com)
2. Sign up (no credit card required)
3. Go to **API Keys** → **Create API Key**
4. Copy the key

### Step 2 — Add it to `.env.local`

Open the `.env.local` file in the project root and replace the placeholder:

```
GROQ_API_KEY=your_actual_key_here
```

### Step 3 — Install & Run

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Usage

1. Paste any competitor URL (e.g. `https://stripe.com`)
2. Click **Initiate Scan**
3. Wait ~10–15 seconds for the analysis
4. Click **Download Intel Report** to export as PDF

---

## Troubleshooting

| Error | Fix |
|---|---|
| `Groq rate limit hit` | Wait 30 seconds, then retry |
| `Scrape failed` | Try the homepage URL instead of a subpage |
| `Invalid URL` | Make sure it starts with `https://` |
| `GROQ_API_KEY` missing | Check your `.env.local` file |

---

## Project Structure

```
spyos/
├── app/
│   ├── api/spy/route.ts   ← The Brain (scrape + analyze)
│   ├── page.tsx           ← The War Room UI
│   ├── layout.tsx
│   └── globals.css
├── .env.local             ← Add your GROQ_API_KEY here
├── package.json
└── README.md
```
