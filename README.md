# SolPulse — Solana Narrative Rotation Tracker, Market Brief Generator & Embeddable Live Charts

> Built for the **CoinGecko × Superteam "Long Tail: Analytics, Data & Media with CoinGecko Data"** Hackathon Track.
>
> **Zero third-party dependencies** — pure HTML, CSS, vanilla ES Modules, pure SVG charts, and Node.js built-ins. Ready for instant static hosting on GitHub Pages or local execution via `node server.mjs`.

---

## Core Features

1. **Real-Time Solana Narrative Rotation Tracker**
   - Tracks 22 flagship Solana tokens across **5 core ecosystem narratives**:
     - **Core & LST**: SOL, JTO, MNDE, CLOUD (Sanctum)
     - **DeFi & DEX**: JUP, RAY, ORCA, DRIFT, KMNO
     - **AI & Compute**: RENDER, IO, GRASS, NOS
     - **DePIN & Infra**: HNT, PYTH, W (Wormhole)
     - **Memecoins**: BONK, WIF, PENGU, POPCAT, FARTCOIN, PNUT
   - Computes live **equal-weighted** and **cap-weighted** 24h & 7d sector returns, **24h Volume / Market Cap turnover heat**, and rotation phase classification (`Leading`, `Rotating In`, `Cooling`, `Lagging`).
   - Renders a live **Narrative Rotation Heatmap** with inline SVG sparklines + pure-SVG **Momentum Bar Chart** and **Turnover Heat Chart** (zero external chart libraries).
   - Displays live **Trending & New Solana DEX Pools** from GeckoTerminal with direct Solscan links and one-click Embed integration.

2. **One-Click Daily Solana Market Brief Generator**
   - Synthesizes live CoinGecko sector leaders/laggards, turnover heat, Solana RPC telemetry, and top trending DEX pools into a publish-ready **5-Post X Thread** (with live character counters) or **Markdown Newsletter Brief** (with formatted scorecard table & Solscan links).
   - One-click **Copy Brief** and **Download `.md`** — every number is computed directly from live API responses, zero fabricated stats.

3. **Drop-In Embeddable Live Chart Widget (`embed.html`)**
   - Standalone lightweight widget (`embed.html?mint=<solana_mint>&theme=dark|light`) that newsletter writers, bloggers, and researchers can drop into Substack, Ghost, Mirror, or any webpage via `<iframe>`.
   - Displays live Solana token price, 24h change, top DEX pool liquidity, 24h volume, FDV/MCap, and a pure-SVG 24h OHLCV sparkline.
   - Includes an interactive **Embed Code Builder** on the main page with live iframe preview, theme/height controls, preset pills, and one-click HTML copy.

---

## Setup & Running Locally

### Prerequisites
- Node.js 18+ (uses built-in `fetch`, `http`, `fs`, `node:assert`) — **no `npm install` required**.

### Quick Start
```bash
# 1. Optional: copy .env.example to .env if you want to configure a CoinGecko API key or custom Solana RPC
cp .env.example .env

# 2. Start the local server (default port 3004)
node server.mjs
# Open http://localhost:3004
# Standalone widget preview:
# http://localhost:3004/embed.html?mint=So11111111111111111111111111111111111111112&theme=dark

# 3. Run the live end-to-end test suite
node test.mjs
```

### Static Hosting (GitHub Pages)
All frontend assets (`index.html`, `embed.html`, `styles.css`, `app.js`, `api.js`) live at the repository root and work directly as static files without any build step or backend server.

### Environment Variables (`.env.example`)
```env
# Optional: CoinGecko Demo / Pro API Key (leave blank to use public endpoints)
COINGECKO_API_KEY=

# Optional: Custom Solana Mainnet RPC URL (defaults to https://api.mainnet-beta.solana.com)
SOLANA_RPC_URL=https://api.mainnet-beta.solana.com

# Local server port (default 3004)
PORT=3004
```

---

## How CoinGecko API is used

SolPulse uses both the **CoinGecko v3 Market Data API** and the **CoinGecko GeckoTerminal Solana DEX API**:

- `GET https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=...&sparkline=true&price_change_percentage=24h,7d`
  - Fetches live USD prices, market caps, 24h trading volumes, 24h & 7d percentage changes, and 7d sparkline series for all 22 Solana ecosystem tokens across the 5 tracked narratives.
  - Powers the equal-weighted / cap-weighted rotation engine, Volume/MCap turnover heat calculation, heatmap tiles, SVG momentum charts, and daily brief generator.
- `GET https://api.geckoterminal.com/api/v2/networks/solana/trending_pools?page=1&include=base_token,dex`
- `GET https://api.geckoterminal.com/api/v2/networks/solana/new_pools?page=1&include=base_token,dex`
  - Streams live Solana DEX trending and newly created pools (price, 1h/24h delta, 24h volume, liquidity reserve, buy/sell counts, DEX name, and base token mint).
- `GET https://api.geckoterminal.com/api/v2/networks/solana/tokens/{mint}`
- `GET https://api.geckoterminal.com/api/v2/networks/solana/tokens/{mint}/pools?page=1`
- `GET https://api.geckoterminal.com/api/v2/networks/solana/pools/{pool}/ohlcv/hour?aggregate=1&limit=24`
  - Powers the standalone embeddable `embed.html` widget with real-time token pricing, top Solana DEX pool liquidity, and hourly 24h OHLCV candles for pure-SVG sparkline rendering.

---

## How Solana is used

- **Live Solana Mainnet-Beta RPC Telemetry**: Calls `getSlot` and `getEpochInfo` against Solana Mainnet RPC (`https://api.mainnet-beta.solana.com` or custom `SOLANA_RPC_URL`) to display real-time Slot number, current Epoch progress %, and Block Height in the sticky header ticker and daily market briefs.
- **Canonical SPL Token Mint Indexing**: Every tracked token in the 5 Solana narratives is mapped to its canonical Solana Mainnet SPL mint address, enabling instant loading into the `embed.html?mint=<solana_mint>` widget.
- **Direct Solscan Deep Links**: Every trending/new Solana DEX pool and embedded SPL token links directly to `https://solscan.io/account/<pool>` and `https://solscan.io/token/<mint>` for one-click on-chain verification.

---

## Screenshots

### 1. Real-Time Solana Narrative Rotation Tracker & Momentum Charts
![SolPulse Narrative Rotation Tracker](screenshots/01-rotation.png)

### 2. One-Click Daily Solana Market Brief Generator (X Thread & Markdown Newsletter)
![SolPulse Daily Market Brief Generator](screenshots/02-brief.png)

### 3. Drop-In Embeddable Live Chart Widget & Code Builder
![SolPulse Embeddable Live Chart Widget](screenshots/03-embed.png)

---

## Attribution

- Market data, token metadata, DEX pool liquidity, and OHLCV candles are **Powered by [CoinGecko API](https://www.coingecko.com/en/api)** and **GeckoTerminal**.
- On-chain slot & epoch telemetry is sourced live from **Solana Mainnet-Beta RPC** with explorer links via **Solscan**.
