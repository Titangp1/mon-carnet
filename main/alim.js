/* Alimentation : prix réels relevés en magasin autour de chez toi.
   Source : Open Prices (Open Food Facts), base ouverte et gratuite de prix photographiés en magasin
   (Carrefour, Leclerc, Lidl, Auchan, Monoprix…). Aucune clé nécessaire.
   Position : par l'adresse IP (ipapi.co) ou par la ville tapée (Nominatim / OpenStreetMap).
   La position envoyée est arrondie à environ 1 km. */
const { app, net } = require('electron');
const path = require('path');
const fs = require('fs');

const PRICES = 'https://prices.openfoodfacts.org/api/v1';
const OFF = 'https://world.openfoodfacts.org/api/v2';
const UA = { 'User-Agent': 'MonCarnet/4 (application de bureau ; https://github.com/Titangp1/mon-carnet)', Accept: 'application/json' };

/* Le panier de base d'un étudiant, avec les catégories Open Food Facts et l'unité de comparaison */
const BASKET = [
  { id: 'pates', name: 'Pâtes', tag: 'en:pastas', unit: 'kg' },
  { id: 'riz', name: 'Riz', tag: 'en:rices', unit: 'kg' },
  { id: 'oeufs', name: 'Œufs', tag: 'en:eggs', unit: 'pièce' },
  { id: 'lait', name: 'Lait', tag: 'en:milks', unit: 'L' },
  { id: 'pain', name: 'Pain', tag: 'en:breads', unit: 'kg' },
  { id: 'beurre', name: 'Beurre', tag: 'en:butters', unit: 'kg' },
  { id: 'fromage', name: 'Fromage', tag: 'en:cheeses', unit: 'kg' },
  { id: 'jambon', name: 'Jambon', tag: 'en:hams', unit: 'kg' },
  { id: 'poulet', name: 'Blanc de poulet', tag: 'en:chicken-breasts', unit: 'kg' },
  { id: 'thon', name: 'Thon en boîte', tag: 'en:canned-tunas', unit: 'kg' },
  { id: 'sauce', name: 'Sauce tomate', tag: 'en:tomato-sauces', unit: 'kg' },
  { id: 'tomates', name: 'Tomates en conserve', tag: 'en:canned-tomatoes', unit: 'kg' },
  { id: 'lentilles', name: 'Lentilles', tag: 'en:lentils', unit: 'kg' },
  { id: 'pdt', name: 'Pommes de terre', tag: 'en:potatoes', unit: 'kg' },
  { id: 'carottes', name: 'Carottes', tag: 'en:carrots', unit: 'kg' },
  { id: 'legumes', name: 'Légumes surgelés', tag: 'en:frozen-vegetables', unit: 'kg' },
  { id: 'pommes', name: 'Pommes', tag: 'en:apples', unit: 'kg' },
  { id: 'yaourts', name: 'Yaourts', tag: 'en:yogurts', unit: 'kg' },
  { id: 'cereales', name: 'Céréales', tag: 'en:breakfast-cereals', unit: 'kg' },
  { id: 'pizza', name: 'Pizza surgelée', tag: 'en:frozen-pizzas', unit: 'pièce' }
];

const cacheFile = () => path.join(app.getPath('userData'), 'alimentation-prix.json');
function readCache() { try { return JSON.parse(fs.readFileSync(cacheFile(), 'utf8')); } catch (e) { return null; } }
function writeCache(c) { try { fs.writeFileSync(cacheFile(), JSON.stringify(c)); } catch (e) { /* ignoré */ } }
const imgFile = () => path.join(app.getPath('userData'), 'alimentation-images.json');
function readImgs() { try { return JSON.parse(fs.readFileSync(imgFile(), 'utf8')) || {}; } catch (e) { return {}; } }

async function getJSON(url, timeout = 20000) {
  const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeout);
  try {
    const r = await net.fetch(url, { headers: UA, signal: ctl.signal });
    if (!r.ok) throw Object.assign(new Error('http ' + r.status), { status: r.status });
    return await r.json();
  } finally { clearTimeout(t); }
}
const round2 = (v) => Math.round(v * 100) / 100;
const r01 = (v) => Math.round(v * 100) / 100; /* 0,01° ≈ 1 km */

/* Photos des produits : fiche Open Food Facts de chaque code-barres, gardée sur le PC.
   Demandées à part (après les prix), doucement, au plus 60 par appel : le service limite le nombre de demandes. */
const okImg = (u) => typeof u === 'string' && /^https:\/\/images\.openfoodfacts\.org\//.test(u) ? u : '';
function applyImages(items) {
  const cache = readImgs();
  items.forEach((it) => {
    (it.products || []).forEach((p) => { p.img = okImg(p.img) || okImg(cache[p.code]) || ''; });
    const w = (it.products || []).filter((p) => p.img)[0];
    it.img = w ? w.img : '';
  });
}
async function oneImage(c) {
  for (const u of [`https://world.openfoodfacts.org/api/v0/product/${c}.json?fields=image_front_small_url,image_small_url`, `${OFF}/product/${c}?fields=image_front_small_url,image_small_url`]) {
    try { const j = await getJSON(u, 15000); if (j && j.status === 0) return ''; const p = (j && j.product) || {}; return okImg(p.image_front_small_url) || okImg(p.image_small_url) || ''; }
    catch (e) { if (e && e.status === 404) return ''; }
  }
  return null; /* refusé ou injoignable : on réessaiera */
}
async function images(codes) {
  const cache = readImgs(), todo = (Array.isArray(codes) ? codes : []).map(String).filter((c) => /^\d{6,14}$/.test(c) && !(c in cache)).slice(0, 60);
  let k = 0, fails = 0;
  /* une demande toutes les 0,7 s (sous la limite du service) ; on s'arrête au premier refus */
  while (k < todo.length && fails < 2) { const c = todo[k++]; const r = await oneImage(c); if (r == null) fails++; else cache[c] = r; if (k < todo.length) await new Promise((ok) => setTimeout(ok, 700)); }
  try { fs.writeFileSync(imgFile(), JSON.stringify(cache)); } catch (e) { /* ignoré */ }
  const map = {}; (codes || []).forEach((c) => { if (c in cache) map[c] = okImg(cache[c]); });
  return { ok: true, map, blocked: fails >= 2, left: todo.length - k };
}

/* ---------- Position ---------- */
async function locateIp() {
  try {
    const j = await getJSON('https://ipapi.co/json/', 12000);
    if (j && typeof j.latitude === 'number') return { ok: true, lat: r01(j.latitude), lon: r01(j.longitude), city: j.city || '', postcode: j.postal || '', country: j.country_code || '', src: 'ip' };
    return { ok: false, error: 'format' };
  } catch (e) { return { ok: false, error: 'network' }; }
}
async function geocode(q) {
  q = String(q || '').trim().slice(0, 120);
  if (!q) return { ok: false, error: 'vide' };
  try {
    const j = await getJSON('https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&countrycodes=fr,be,ch,lu&q=' + encodeURIComponent(q), 15000);
    if (!Array.isArray(j) || !j.length) return { ok: false, error: 'introuvable' };
    const a = j[0].address || {};
    return { ok: true, lat: r01(Number(j[0].lat)), lon: r01(Number(j[0].lon)), city: a.city || a.town || a.village || a.municipality || q, postcode: a.postcode || '', country: (a.country_code || '').toUpperCase(), src: 'ville' };
  } catch (e) { return { ok: false, error: 'network' }; }
}

/* ---------- Prix ---------- */
function perUnit(p, unit) {
  const price = Number(p.price); if (!(price > 0)) return null;
  const pp = String(p.price_per || '').toUpperCase();
  if (unit !== 'pièce' && (pp === 'KILOGRAM' || pp === 'LITER')) return price;
  const pr = p.product || {}, q = Number(pr.product_quantity), u = String(pr.product_quantity_unit || '').toLowerCase();
  if (unit === 'pièce') {
    /* œufs : prix d'un œuf (boîtes de 4 à 30) ; pizza : prix d'une pizza */
    if (p.__item === 'oeufs') {
      if (/caille/i.test(pr.product_name || '')) return null;
      let n = q >= 2 && q <= 30 && (!u || u === 'unit' || u === 'pcs' || u === 'piece') ? q : null;
      if (!n) { const m = /(\d{1,2})/.exec(String(pr.quantity || '') + ' ' + String(pr.product_name || '').replace(/cal(ibre)?\s*\d+\/\d+/i, '')); if (m && +m[1] >= 2 && +m[1] <= 30) n = +m[1]; }
      return n ? price / n : null;
    }
    return price;
  }
  if (!(q > 0)) return null;
  if (u === 'g' || u === 'ml' || !u) return q >= 20 ? price / (q / 1000) : null;
  if (u === 'kg' || u === 'l') return price / q;
  if (u === 'cl') return price / (q / 100);
  return null;
}
function median(a) { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }
function quantile(a, q) { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * s.length))]; }
const dist = (a, b, c, d) => { const R = 6371, t = Math.PI / 180, x = (c - a) * t, y = (d - b) * t; const h = Math.sin(x / 2) ** 2 + Math.cos(a * t) * Math.cos(c * t) * Math.sin(y / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

async function fetchItem(it, lat, lon, since) {
  for (const radius of [8, 25, 70, 0]) {
    const geo = radius ? `&lat=${lat}&lon=${lon}&radius_km=${radius}` : '&location__osm_address_country_code=FR';
    let j;
    try { j = await getJSON(`${PRICES}/prices?product__categories_tags__contains=${encodeURIComponent(it.tag)}&currency=EUR&date__gte=${since}&order_by=-date&size=100${geo}`); }
    catch (e) { if (radius) continue; throw e; }
    const items = (j && j.items) || [];
    const vals = [], packs = [], rows = [];
    items.forEach((p) => {
      p.__item = it.id;
      const v = perUnit(p, it.unit); if (v == null || !isFinite(v)) return;
      vals.push(v); packs.push(Number(p.price));
      const L = p.location || {};
      const pr = p.product || {};
      rows.push({ v, price: Number(p.price), name: pr.product_name || '', code: pr.code || p.product_code || '', mark: String(pr.brands || '').split(',')[0].trim(), qty: pr.quantity || '', img: pr.image_url || '', loc: L.osm_name || '', brand: L.osm_brand || L.osm_name || '', city: L.osm_address_city || '', lat: L.osm_lat, lon: L.osm_lon, date: p.date });
    });
    if (vals.length >= 12 || radius === 0) {
      /* on écarte les valeurs aberrantes (produits de luxe, erreurs de saisie) */
      const lo = quantile(vals, .05), hi = quantile(vals, .95), keep = rows.filter((r) => r.v >= lo && r.v <= hi), kv = keep.map((r) => r.v);
      const cheapest = keep.slice().sort((a, b) => a.v - b.v)[0] || null;
      /* les produits les plus relevés autour de toi pour cet aliment */
      const byCode = {};
      keep.forEach((r) => { if (!r.code || !r.name) return; const g = byCode[r.code] = byCode[r.code] || { code: r.code, name: r.name.slice(0, 70), mark: r.mark.slice(0, 40), qty: String(r.qty).slice(0, 20), img: r.img, prices: [], pers: [], stores: {} }; g.prices.push(r.price); g.pers.push(r.v); if (r.loc) g.stores[r.loc] = Math.min(g.stores[r.loc] || 1e9, r.price); });
      const products = Object.values(byCode).map((g) => { const st = Object.keys(g.stores).sort((a, b) => g.stores[a] - g.stores[b]); return { code: g.code, name: g.name, mark: g.mark, qty: g.qty, img: g.img, n: g.prices.length, price: round2(median(g.prices)), per: round2(median(g.pers)), store: st[0] || '', storePrice: st[0] ? round2(g.stores[st[0]]) : null }; })
        .sort((a, b) => b.n - a.n || a.per - b.per).slice(0, 8);
      return { id: it.id, name: it.name, unit: it.unit, radius, n: kv.length, products, median: kv.length ? round2(median(kv)) : null, low: kv.length ? round2(quantile(kv, .2)) : null, high: kv.length ? round2(quantile(kv, .8)) : null,
        pack: packs.length ? round2(median(packs)) : null, cheapest: cheapest ? { price: round2(cheapest.price), per: round2(cheapest.v), name: cheapest.name.slice(0, 60), loc: cheapest.loc, city: cheapest.city } : null, rows: keep };
    }
  }
  return { id: it.id, name: it.name, unit: it.unit, n: 0, median: null };
}

/* Magasins : indice de prix = médiane du rapport « prix du magasin / prix médian », sur tous les produits relevés */
function rankStores(items, lat, lon) {
  const st = {};
  items.forEach((it) => { if (!it.median) return; (it.rows || []).forEach((r) => { if (!r.loc) return; const k = r.loc + '|' + r.city; (st[k] = st[k] || { name: r.loc, city: r.city, lat: r.lat, lon: r.lon, ratios: [], items: {} }).ratios.push(r.v / it.median); st[k].items[it.id] = 1; }); });
  return Object.values(st).filter((s) => s.ratios.length >= 8 && Object.keys(s.items).length >= 4).map((s) => ({ name: s.name, city: s.city, n: s.ratios.length, products: Object.keys(s.items).length, index: round2(median(s.ratios)), km: s.lat != null ? round2(dist(lat, lon, s.lat, s.lon)) : null }))
    .filter((s) => s.km == null || s.km <= 30).sort((a, b) => a.index - b.index).slice(0, 8);
}

async function prices(opts) {
  const lat = r01(Number(opts && opts.lat)), lon = r01(Number(opts && opts.lon));
  if (!isFinite(lat) || !isFinite(lon)) return { ok: false, error: 'position' };
  const key = 'v2|' + lat + ',' + lon, c = readCache();
  if (!(opts && opts.force) && c && c.key === key && Date.now() - c.at < 24 * 3600e3) { applyImages(c.data.items); return Object.assign({ ok: true, cached: true }, c.data); }
  const d = new Date(); d.setFullYear(d.getFullYear() - 1); const since = d.toISOString().slice(0, 10);
  const out = []; let i = 0, failed = 0;
  async function worker() { while (i < BASKET.length) { const it = BASKET[i++]; try { out.push(await fetchItem(it, lat, lon, since)); } catch (e) { failed++; out.push({ id: it.id, name: it.name, unit: it.unit, n: 0, median: null }); } } }
  await Promise.all([worker(), worker(), worker(), worker()]);
  if (failed === BASKET.length) return { ok: false, error: 'network' };
  const items = BASKET.map((b) => out.find((o) => o.id === b.id));
  const stores = rankStores(items, lat, lon);
  items.forEach((it) => { delete it.rows; });
  applyImages(items);
  const data = { at: Date.now(), lat, lon, items, stores, source: 'Open Prices (Open Food Facts)' };
  writeCache({ key, at: data.at, data });
  return Object.assign({ ok: true }, data);
}
function cached() { const c = readCache(); if (!c || String(c.key).indexOf('v2|') !== 0) return { ok: false }; applyImages(c.data.items); return Object.assign({ ok: true, cached: true }, c.data); }

module.exports = { locateIp, geocode, prices, cached, images, BASKET };
