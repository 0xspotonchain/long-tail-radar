# DECO Long-Tail Radar 📡

**Solana long-tail token discovery with a transparent risk score.**
Built for the **CoinGecko × Superteam “Long Tail” hackathon** (Trading & Financial Markets track — the track brief explicitly lists *risk dashboards* and asks: *“are the numbers right, and is the risk handled?”*).

![Dashboard](assets/dashboard.png)

## Problem
Solana's long tail is where both the opportunity and the rugs live. Screeners rank by hype (price change, trending) and bury the risk. A trader sizing a position needs the opposite order: **risk first, with every flag explained**, then discovery.

## What it does
- **Long-tail radar** — top-100 Solana-ecosystem tokens from CoinGecko, filtered to long-tail candidates (stablecoins, wrapped assets and SOL excluded, mcap < $5B; 68 candidates at build time), each with a **transparent 0–100 risk score** and hover-visible reasons.
- **Risk score (no black box):** small mcap +30 · thin volume/mcap +25 · 24h move >20% +20 · >90% below ATH +15 · low absolute volume +10. Bands: <40 lower, 40–64 medium, ≥65 high.
- **New onchain pools** — freshest Solana DEX pools from GeckoTerminal (DEX, liquidity, 24h volume/txns, creation time), labelled with the warning that new ≠ safe.
- **Watchlist** — ☆ any token, persisted in `localStorage`; filter by lower-risk / high-risk / watchlist; live search.
- **Read-only Solana wallet view** — public burner address balances on mainnet + devnet via Solana JSON-RPC. No connect, no signing, ever.
- **Sniper-readiness checklist** — pre-trade checks (mint verification, liquidity lock, holder concentration, vol/mcap sanity, exit-before-entry) with live counts of high-risk flags on the current radar.
- **Honest data labelling** — live fetch first; if the free API rate-limits, the bundled timestamped snapshot is shown and clearly labelled **CACHED SNAPSHOT**. Data is never fabricated.

![New pools](assets/pools.png)
![Checklist](assets/checklist.png)

## How CoinGecko API is used
CoinGecko data drives the product — every number on the radar comes from it:
| Endpoint | Use |
|---|---|
| `GET /api/v3/coins/markets?category=solana-ecosystem&price_change_percentage=1h,24h,7d` | price, mcap, volume, 24h/7d change, ATH drawdown → risk score inputs |
| `GET /api/v3/search/trending` | trending context in snapshot |
| GeckoTerminal `GET /api/v2/networks/solana/new_pools` + `trending_pools` | onchain pool discovery (liquidity, volume, txns, age) |

Free/public keyless tier (the hackathon Analyst-access form closed 12 Dec, before this build started). Rate limits handled with retry/backoff in `fetch-snapshot.mjs` and the labelled-snapshot fallback in the UI. Data attributed in-app: *“Data: CoinGecko free/public API + GeckoTerminal API”*, per CoinGecko's attribution guide. No API keys anywhere in this repo.

## How Solana is used
- **Onchain data:** GeckoTerminal Solana DEX pools (network `solana`) — new-pool discovery with liquidity/volume/txn counts.
- **Wallet (read-only):** Solana JSON-RPC `getBalance` against `api.mainnet-beta.solana.com` and `api.devnet.solana.com` for a public address. No transaction is ever constructed or signed; mainnet and devnet both supported (hackathon FAQ: either is fine, paper trading is fine).
- The tool is deliberately **discovery + risk only** — any trade stays manual in the user's own wallet.

## Run it
```bash
git clone <repo-url> && cd long-tail-radar
node fetch-snapshot.mjs        # optional: refresh data/snapshot.json (CoinGecko free API)
python3 -m http.server 8734    # or: npx serve .
# open http://localhost:8734
```
No build step, no dependencies, no keys. `.env.example` documents the optional variables (none required).

## Built during the hackathon
Built **13 Dec 2026**, inside the 1–15 Dec build window, as a new standalone project. It adapts the author's prior testnet sniper/radar experience into a new Solana + CoinGecko product; no prior codebase was reused.

## Risks & limitations
- Risk score is a heuristic over public market data — not a safety guarantee, not financial advice. Holder concentration and liquidity-lock status are checklist items, not yet automated (they need per-token onchain calls).
- Free-tier CoinGecko data can lag and rate-limit; the UI labels live vs cached with timestamps so stale data is never passed off as live.
- New-pool feed includes spam/scam pools by design — that is the long tail; the checklist exists because of it.

## Credits
Built with [Muse](https://muse.ai) · Data by [CoinGecko](https://www.coingecko.com) & GeckoTerminal · Hackathon by CoinGecko API × [Superteam](https://superteam.fun/earn/hackathon/long-tail) · [Solana](https://solana.com). DYOR — don't trust, verify.

## Long Tail listing facts (verified 2026-12-13)
- Prizes (Trading & Financial Markets): 1st $5,000 USDC + $10,000 CoinGecko API credits · 2nd $2,500 + $5,000 · 3rd $1,500 + $2,000 · 4th $500 + $500 · 5th $250 + $60
- Demo video requirement: 2–3 minutes showing CoinGecko API powering the Solana app (`assets/demo.mp4`, 2:15 captioned walkthrough)
- Live app: https://0xspotonchain.github.io/long-tail-radar/ · Repo: https://github.com/0xspotonchain/long-tail-radar
