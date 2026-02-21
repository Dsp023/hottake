# 🔥 HotTake — AI Newsletter Generator

> Enter any topic. Pick a tone. Get a polished, AI-curated newsletter from real-time news in seconds.

## Features

- **Real-Time News** — Pulls the latest articles from Google News RSS for any topic
- **6 AI Providers** — Google Gemini, OpenAI, Anthropic, Perplexity, Groq, Mistral
- **3 Tones** — Professional, Casual, or Sarcastic
- **Custom Prompts** — Add your own instructions (word count, audience, focus area)
- **Export** — Download as styled HTML or print to PDF
- **Shareable Links** — Share newsletters via URL (no database needed)
- **Dark/Light Theme** — Toggle with localStorage persistence
- **History** — Last 20 newsletters saved locally

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| AI | Gemini SDK, OpenAI SDK, Anthropic SDK |
| News | Google News RSS via `rss-parser` |
| Fonts | Space Grotesk + Inter |

## Getting Started

### Prerequisites

- Node.js 18+
- An API key from any supported provider (Gemini recommended for free tier)

### Setup

```bash
git clone https://github.com/Dsp023/hottake.git
cd hottake
npm install
```

Create `.env.local`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Build

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── generate/page.tsx     # Newsletter generator
│   ├── settings/page.tsx     # AI provider configuration
│   ├── share/[id]/page.tsx   # Public shareable newsletter
│   ├── api/generate/route.js # API endpoint
│   ├── layout.tsx            # Root layout + ThemeProvider
│   └── globals.css           # Design system (dark/light)
├── components/
│   └── theme-provider.tsx    # Theme context + toggle
└── utils/
    ├── ai-provider.js        # Unified AI adapter (6 providers)
    ├── providers.ts          # Provider registry
    ├── settings.ts           # localStorage settings
    ├── history.ts            # Newsletter history
    ├── export.ts             # HTML/PDF export
    ├── sharing.ts            # URL encode/decode
    ├── rss.ts                # Google News RSS fetcher
    └── markdown.ts           # Consolidated MD parser
```

## API Keys

API keys are stored in **localStorage** and sent directly to provider APIs. They are **never** stored on or routed through any server.

Configure keys at [/settings](http://localhost:3000/settings).

## License

MIT
