// DECO Long-Tail Radar — snapshot fetcher (CoinGecko free/public API, keyless)
// Usage: node fetch-snapshot.mjs   -> writes data/snapshot.json with timestamp
import { mkdirSync, writeFileSync } from 'node:fs';
const UA = { 'User-Agent': 'deco-long-tail-radar/1.0 (hackathon demo)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url, headers = UA) {
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url, { headers });
    if (r.status === 429) { await sleep(15000 * (i + 1)); continue; } // respect rate limit
    if (!r.ok) throw new Error(url + ' HTTP ' + r.status);
    return r.json();
  }
  throw new Error(url + ' rate-limited after retries');
}
const markets = await get('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=1h,24h,7d');
await sleep(2500);
const trending = await get('https://api.coingecko.com/api/v3/search/trending');
await sleep(2500);
const gtTrending = await get('https://api.geckoterminal.com/api/v2/networks/solana/trending_pools?page=1', { Accept: 'application/json' });
await sleep(2500);
const gtNew = await get('https://api.geckoterminal.com/api/v2/networks/solana/new_pools?page=1', { Accept: 'application/json' });
const snap = { fetched_at: new Date().toISOString(), source: 'CoinGecko free/public API (keyless) + GeckoTerminal API', markets, trending: trending.coins, gt_trending: gtTrending.data, gt_new: gtNew.data };
mkdirSync(new URL('./data/', import.meta.url), { recursive: true });
writeFileSync(new URL('./data/snapshot.json', import.meta.url), JSON.stringify(snap));
console.log('snapshot', snap.fetched_at, markets.length, 'markets,', gtNew.data.length, 'new pools');
