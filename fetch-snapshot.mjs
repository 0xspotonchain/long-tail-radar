// DECO Long-Tail Radar — snapshot fetcher (CoinGecko free/public API, keyless)
// Usage: node fetch-snapshot.mjs  -> writes data/snapshot.json with timestamp
// Resilient: per-request timeout, retries with backoff on 429/5xx/network
// errors, and per-section fallback to the previous snapshot so a flaky
// upstream API does not fail the workflow or blank the dashboard.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const UA = { 'User-Agent': 'deco-long-tail-radar/1.0 (hackathon demo)' };
const GT_HEADERS = { ...UA, Accept: 'application/json' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const snapshotUrl = new URL('./data/snapshot.json', import.meta.url);
const MAX_ATTEMPTS = 5;
const REQUEST_TIMEOUT_MS = 20000;

function readPrevious() {
  try {
    if (!existsSync(snapshotUrl)) return null;
    const parsed = JSON.parse(readFileSync(snapshotUrl, 'utf8'));
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch (err) {
    console.warn('previous snapshot unreadable, ignoring: ' + err.message);
    return null;
  }
}

function retryDelayMs(response, attempt) {
  const retryAfter = response?.headers?.get('retry-after');
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds) && seconds > 0) return Math.min(seconds * 1000, 60000);
    const at = Date.parse(retryAfter);
    if (!Number.isNaN(at)) return Math.min(Math.max(at - Date.now(), 1000), 60000);
  }
  return Math.min(5000 * 2 ** attempt, 60000);
}

async function get(url, headers = UA) {
  let lastError;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    try {
      const r = await fetch(url, { headers, signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
      if (r.ok) return await r.json();
      const err = new Error(url + ' HTTP ' + r.status);
      if (r.status !== 429 && r.status < 500) err.retryable = false;
      await r.body?.cancel().catch(() => {});
      if (err.retryable === false) throw err;
      lastError = err;
      if (attempt < MAX_ATTEMPTS - 1) {
        const delay = retryDelayMs(r, attempt);
        console.warn('retry ' + (attempt + 1) + '/' + (MAX_ATTEMPTS - 1) + ' in ' + delay + 'ms: ' + err.message);
        await sleep(delay);
      }
    } catch (err) {
      if (err.retryable === false) throw err;
      lastError = err;
      if (attempt < MAX_ATTEMPTS - 1) {
        const delay = retryDelayMs(null, attempt);
        console.warn('retry ' + (attempt + 1) + '/' + (MAX_ATTEMPTS - 1) + ' in ' + delay + 'ms: ' + url + ' ' + err.message);
        await sleep(delay);
      }
    }
  }
  throw lastError ?? new Error(url + ' failed after retries');
}

// Run one section; on failure keep the previous snapshot's section
// (or the supplied empty fallback) instead of failing the whole run.
// A fallback of undefined means the section is required.
async function section(name, load, fallback) {
  try {
    return { value: await load(), fresh: true };
  } catch (err) {
    if (fallback !== undefined) {
      console.warn(name + ' failed, keeping previous snapshot section: ' + err.message);
      return { value: fallback, fresh: false };
    }
    throw err;
  }
}

function requireArray(value, name) {
  if (!Array.isArray(value)) throw new Error(name + ' response missing expected array');
  return value;
}

async function main() {
  const previous = readPrevious();
  const prevMarkets = Array.isArray(previous?.markets) && previous.markets.length ? previous.markets : undefined;

  const markets = await section('markets', async () => {
    const data = requireArray(await get('https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&category=solana-ecosystem&order=market_cap_desc&per_page=100&page=1&sparkline=false&price_change_percentage=1h,24h,7d'), 'markets');
    if (!data.length) throw new Error('markets response empty');
    return data;
  }, prevMarkets);
  await sleep(2500); // respect free-tier rate limit between calls

  const trending = await section('trending', async () => {
    const data = await get('https://api.coingecko.com/api/v3/search/trending');
    return requireArray(data?.coins, 'trending');
  }, Array.isArray(previous?.trending) ? previous.trending : []);
  await sleep(2500);

  const gtTrending = await section('gt_trending', async () => {
    const data = await get('https://api.geckoterminal.com/api/v2/networks/solana/trending_pools?page=1', GT_HEADERS);
    return requireArray(data?.data, 'gt_trending');
  }, Array.isArray(previous?.gt_trending) ? previous.gt_trending : []);
  await sleep(2500);

  const gtNew = await section('gt_new', async () => {
    const data = await get('https://api.geckoterminal.com/api/v2/networks/solana/new_pools?page=1', GT_HEADERS);
    return requireArray(data?.data, 'gt_new');
  }, Array.isArray(previous?.gt_new) ? previous.gt_new : []);

  const sections = { markets, trending, gt_trending: gtTrending, gt_new: gtNew };
  const stale = Object.entries(sections).filter(([, s]) => !s.fresh).map(([name]) => name);

  if (previous && stale.length === Object.keys(sections).length) {
    console.log('all upstreams failed; keeping previous snapshot unchanged (' + (previous.fetched_at ?? 'unknown time') + ')');
    return;
  }

  const snap = {
    // Only claim a fresh timestamp when the core markets section is fresh.
    fetched_at: markets.fresh ? new Date().toISOString() : (previous?.fetched_at ?? new Date().toISOString()),
    source: 'CoinGecko free/public API (keyless) + GeckoTerminal API',
    markets: markets.value,
    trending: trending.value,
    gt_trending: gtTrending.value,
    gt_new: gtNew.value,
  };
  mkdirSync(new URL('./data/', import.meta.url), { recursive: true });
  writeFileSync(snapshotUrl, JSON.stringify(snap));
  console.log('snapshot', snap.fetched_at, snap.markets.length, 'markets,', snap.gt_new.length, 'new pools' + (stale.length ? ' (stale: ' + stale.join(', ') + ')' : ''));
}

await main();
