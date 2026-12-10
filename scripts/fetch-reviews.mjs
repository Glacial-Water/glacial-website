// D330 / D333 job A: before every build (npm runs this as "prebuild"), pull the newest reviews file from the data branch.
// Guards (D274, X37): the file must download, parse and hold a rating, a count and a list of reviews. Anything else
// (no network, missing file, broken file) is NOT USED: src/data/reviews.json, the copy already on main, stays exactly as it is,
// and the build carries on. This script never fails the build.
// Quotes are filtered to 5-star only by the page itself; rating and count are kept as Google gives them. No AggregateRating schema (D10).
// For tests, REVIEWS_SOURCE can name a local file or another address.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const source = process.env.REVIEWS_SOURCE ||
  'https://raw.githubusercontent.com/Glacial-Water/glacial-website/reviews-data-scratch/src/data/reviews.json';
const target = new URL('../src/data/reviews.json', import.meta.url);
const skip = (why) => { console.log(`[reviews] not used (${why}); keeping the copy already on main`); process.exit(0); };

let raw;
try {
  if (/^https?:\/\//.test(source)) {
    const res = await fetch(source, { signal: AbortSignal.timeout(15000), headers: { 'cache-control': 'no-cache' } });
    if (!res.ok) skip(`download answered ${res.status}`);
    raw = await res.text();
  } else {
    if (!existsSync(source)) skip('file missing');
    raw = readFileSync(source, 'utf8');
  }
} catch { skip('could not download'); }

let data;
try { data = JSON.parse(raw); } catch { skip('does not parse'); }
const rating = Number(data?.rating);
const count = Number(data?.user_ratings_total);
if (!(Number.isFinite(rating) && rating > 0 && rating <= 5)) skip('rating missing or out of range');
if (!(Number.isFinite(count) && count > 0)) skip('rating count missing');
if (!Array.isArray(data.reviews)) skip('list of reviews missing');

const current = existsSync(target) ? readFileSync(target, 'utf8') : '';
if (current.trim() === raw.trim()) { console.log('[reviews] already the newest'); process.exit(0); }
writeFileSync(target, raw.endsWith('\n') ? raw : raw + '\n');
console.log(`[reviews] newest file used: rating ${rating}, ${count} ratings, ${data.reviews.length} reviews in the file`);
