# DECO Long-Tail Radar — one-page write-up

**Live app:** https://0xspotonchain.github.io/long-tail-radar/  
**Repo:** https://github.com/0xspotonchain/long-tail-radar  
**Track:** CoinGecko × Superteam Long Tail — Trading & Financial Markets

## What it is

DECO Long-Tail Radar is a risk-first Solana token discovery dashboard. Most screeners rank the long tail by hype and bury the danger; this tool reverses the order. It starts with the top 100 Solana-ecosystem tokens, removes stablecoins/wrapped assets and SOL, keeps market caps below $5B, and scores the remaining candidates from 0–100. The score is deliberately transparent: small market cap, thin volume/market-cap, large 24-hour moves, deep drawdown from all-time high, and low absolute volume each add visible points. Users can filter, search, and save a local watchlist, then use a pre-trade checklist before making any manual decision. It never auto-trades, connects a wallet, or signs a transaction.

## CoinGecko endpoints used

| Endpoint | How the app uses it |
|---|---|
| `GET https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=1h,24h,7d` | Main radar dataset: price, market cap, 24h volume, 1h/24h/7d changes, and ATH drawdown. These fields drive filtering, volume/market-cap, and every risk-score component. |
| `GET https://api.coingecko.com/api/v3/search/trending` | Trending-market context captured in the bundled snapshot. |
| `GET https://api.geckoterminal.com/api/v2/networks/solana/new_pools?page=1` | Fresh Solana DEX pools: pool name, DEX, price, liquidity/reserve, 24h volume, transactions, and creation time. |
| `GET https://api.geckoterminal.com/api/v2/networks/solana/trending_pools?page=1` | Trending Solana pool context captured in the bundled snapshot. |

The live page fetches CoinGecko markets and GeckoTerminal new pools first. `fetch-snapshot.mjs` uses the same public endpoints, with spacing and retry/backoff on HTTP 429, to refresh the bundled snapshot.

## Why CoinGecko

CoinGecko is the product’s market-data backbone, not a decorative badge. Its `solana-ecosystem` category gives a coherent starting universe without maintaining a fragile token list. One markets response supplies the exact fields needed for a comparable risk model across 100 assets: liquidity proxies, momentum, market size, and ATH context. GeckoTerminal complements that off-chain market view with on-chain Solana pool discovery, where new and illiquid markets appear before they become established listings. Together they let the dashboard answer two different questions: “Which established long-tail tokens look risky?” and “What new Solana pools just appeared?”

## Solana integration

Solana is integrated in two read-only ways:

1. **On-chain pool data** through GeckoTerminal’s `solana` network endpoints, shown with DEX, liquidity, volume, transaction count, and pool age.
2. **Wallet balances** through Solana JSON-RPC `getBalance` against mainnet (`https://api.mainnet-beta.solana.com`) and devnet (`https://api.devnet.solana.com`) for a public address.

No private key is requested, no wallet connection is required, and no transaction is constructed or signed. If RPC is unreachable, the UI says so instead of displaying an invented or stale balance.

## Honest keyless/free-tier note

This build uses CoinGecko’s **free/public keyless endpoints**. There is **no CoinGecko API key and no API usage dashboard screenshot** for this project, because no keyed account is used. The screenshot below is therefore an app evidence screenshot, not a CoinGecko dashboard: it shows the in-app attribution, the data-status badge, the tracked universe, and CoinGecko-derived rows.

Free-tier limits are handled openly. Live data is attempted first and labelled **LIVE** with the fetch time. If the API rate-limits or is unreachable, the app falls back to `data/snapshot.json`, labels it **CACHED SNAPSHOT**, and shows its timestamp. Snapshot data is never presented as live and numbers are never fabricated. The trade-off is freshness and rate-limit headroom; the benefit is a zero-key, reproducible demo anyone can run.

![CoinGecko API usage evidence screenshot](assets/coingecko-api-usage.png)

## Limits

The risk score is a heuristic over public market data, not a safety guarantee or financial advice. Holder concentration, mint authority, and liquidity-lock status remain checklist items rather than automated checks. New-pool data includes spam and scam pools by design; the interface warns that “new ≠ safe.”

**Credits:** Built with [Muse](https://muse.ai) · Data by [CoinGecko](https://www.coingecko.com) and GeckoTerminal · Hackathon by CoinGecko API × [Superteam](https://superteam.fun/earn/hackathon/long-tail) · [Solana](https://solana.com). DYOR — don't trust, verify.
