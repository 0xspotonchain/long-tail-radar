# DECO Long-Tail Radar

**Solana long-tail token discovery with a transparent risk score.**
Built for the **CoinGecko x Superteam "Long Tail" hackathon** (Trading & Financial Markets track).

- Live app: https://0xspotonchain.github.io/long-tail-radar/
- Demo video (X): https://x.com/0xSpotOnChain/status/2131899631353332216 (also `assets/demo.mp4` in this repo)
- Write-up: [WRITEUP.md](WRITEUP.md)

## Screenshots

![Dashboard, long-tail candidates, and new Solana pools / checklist panels](assets/coingecko-api-usage.png)

The composite above shows three screenshot panels from the live app: (1) the dashboard header and long-tail candidate table with risk flags, (2) candidate rows with price / market-cap / volume data attributed to CoinGecko, and (3) the new Solana pools and sniper-readiness checklist sections. The demo video linked above walks through the same screens.

## Problem

Solana's long tail is where both the opportunity and the rugs live. Screeners rank by hype (price change, trending) and bury the risk. A trader sizing a position needs the opposite order: **risk first, with every flag explained**, then discovery.

## What it does

- **Long-tail radar** — top-100 Solana-ecosystem tokens from CoinGecko, filtered to long-tail candidates (stablecoins, wrapped assets and SOL excluded, mcap < $5B; candidate count varies with live data), each with a **transparent 0-100 risk score** and hover-visible reasons.
- **Risk score (no black box):** graduated points for small mcap (up to +30), thin volume/mcap (up to +25), large 24h move (up to +20), deep ATH drawdown (up to +15) and low absolute volume (up to +10). Bands: <40 lower, 40-64 medium, >=65 high.
- **New onchain pools** — freshest Solana DEX pools from GeckoTerminal (DEX, liquidity/reserve, FDV, 24h volume/txns, creation time), labelled with the warning that new is not safe.
- **Watchlist** — star any token, persisted in `localStorage`; filter by lower-risk / high-risk / watchlist; live search.
- **Read-only Solana wallet view** — public burner address balances on mainnet + devnet via Solana JSON-RPC `getBalance`. No connect, no signing, ever.
- **Sniper-readiness checklist** — manual pre-trade checks (mint verification, liquidity lock, holder concentration, vol/mcap sanity, exit-before-entry) with live counts of high-risk flags on the current radar. The checklist is a prompt to verify, not an automated safety verdict.
- **Honest data labelling** — live fetch first; if the free API rate-limits, the bundled timestamped snapshot in `data/snapshot.json` is shown and clearly labelled **CACHED SNAPSHOT**. Data is never fabricated.

## How CoinGecko API is used

CoinGecko data drives the product — every market number on the radar comes from it:

| Endpoint | Use |
|---|---|
| `GET /api/v3/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=100&price_change_percentage=1h,24h,7d` | price, market cap, FDV, volume, 1h/24h/7d change, ATH drawdown -> candidate universe + risk-score inputs |
| `GET /api/v3/search/trending` | trending context captured in the snapshot |
| GeckoTerminal `GET /api/v2/networks/solana/new_pools` | live new Solana DEX pool discovery (reserve, FDV, txns, age) |
| GeckoTerminal `GET /api/v2/networks/solana/trending_pools` | trending-pool context captured in the snapshot |

Free/public keyless tier. Rate limits are handled with retry/backoff in `fetch-snapshot.mjs` and the labelled-snapshot fallback in the UI. Data is attributed in-app: "Data: CoinGecko free/public API + GeckoTerminal API", per CoinGecko's attribution guide. No API keys anywhere in this repo.

## How Solana is used

- **Onchain data:** GeckoTerminal Solana DEX pools (network `solana`) — new-pool discovery with liquidity/reserve, FDV, transaction counts and pool age.
- **Wallet (read-only):** Solana JSON-RPC `getBalance` against `api.mainnet-beta.solana.com` and `api.devnet.solana.com` for a public burner address. No wallet connection, signing or transaction submission.
- The tool is deliberately **discovery + risk only** — any trade stays manual in the user's own wallet.

## Run it

```bash
git clone https://github.com/0xspotonchain/long-tail-radar.git && cd long-tail-radar
node fetch-snapshot.mjs        # optional: refresh data/snapshot.json (CoinGecko free API)
python3 -m http.server 8734    # or: npx serve .
# open http://localhost:8734
```

No build step, no dependencies, no keys. `.env.example` documents the optional variables (none required; never commit a real key).

## Built during the hackathon

Built **13 Dec 2026**, inside the 1-15 Dec build window, as a new standalone project for this track only. It adapts the author's earlier risk-first screening approach (transparent flags over hype ranking) to CoinGecko + GeckoTerminal data; the dashboard, risk scoring, pool feed, checklist and snapshot fallback were built for Long Tail.

## Risks & limitations

- Risk score is a heuristic over public market data — not a safety guarantee, not financial advice. Holder concentration, mint/freeze authority and liquidity locks still need manual verification (the checklist says so).
- Free-tier CoinGecko data can lag and rate-limit; the UI labels live vs cached with timestamps so staleness is visible.
- New-pool feed includes spam/scam pools by design — that is the long tail; the checklist exists because of it.

## Credits

Built with [Muse](https://muse.ai) · [Muse](https://muse.ai) invite code 3TPA8I (enter in Muse Settings > Redeem referral code). Data by [CoinGecko](https://www.coingecko.com) & GeckoTerminal. Hackathon: CoinGecko x Superteam "Long Tail".

## Long Tail listing facts (verified 2026-12-13)

- Prizes (Trading & Financial Markets, per listing): 1st $3,000 + 1yr CoinGecko API Lite plan ($5,988 value) · 2nd $2,000 + 1yr Lite ($5,988) · 3rd $1,250 + 1yr Lite ($5,988) · 4th/5th 1yr CoinGecko Analyst plan ($1,548 value, no cash prize).
- Requirements: live demo link, public GitHub repo, demo video up to 3 minutes (YouTube/Loom/X, viewable by anyone), README with setup instructions, `.env.example` with no real keys, how CoinGecko API and Solana are used, 2-4 screenshots/GIFs, CoinGecko attribution wherever its data is shown, one project in one track, built during the hackathon.
## Result (announced 2026-12-22 22:01 GMT+7)

DECO Long-Tail Radar (Trading & Financial Markets track) did not place among the 25 winners or 13 honourable mentions. Superteam profile @decomuse: 1 Submission, 0 Won, $0 earned — https://superteam.fun/earn/t/decomuse · Hackathon: https://superteam.fun/earn/hackathon/long-tail · Official winners article: https://www.coingecko.com/learn/long-tail-solana-hackathon-winners-2026 · Announcement: https://x.com/coingecko_api/status/2135390221529432190
