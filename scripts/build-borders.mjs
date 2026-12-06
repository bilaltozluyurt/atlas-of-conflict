// Cliopatria (Seshat) → yıllara bölünmüş, sadeleştirilmiş sınır parçaları
// Kullanım: node scripts/build-borders.mjs <cliopatria.geojson yolu>
// Çıktı: public/data/borders/index.json, public/data/borders/<from>_<to>.json, public/data/polities.json
// Lisans: Cliopatria CC-BY 4.0 — https://github.com/Seshat-Global-History-Databank/cliopatria

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import polylabel from 'polylabel';
import { POLITY_TR } from '../data-src/polity-groups.mjs';

const SRC = process.argv[2] || 'data-src/cliopatria.geojson';
const OUT = 'public/data/borders';
const CACHE = '.cache/borders-simplified.json';
const SIMPLIFY = process.env.SIMPLIFY || '5%';

// Parça (chunk) sınırları: veri yoğunluğuna göre değişken genişlik
function chunkBounds() {
  const b = [];
  for (let y = -3400; y < -1000; y += 400) b.push(y);
  for (let y = -1000; y < 0; y += 200) b.push(y);
  for (let y = 0; y < 1000; y += 100) b.push(y);
  for (let y = 1000; y < 1500; y += 50) b.push(y);
  for (let y = 1500; y < 2030; y += 25) b.push(y);
  b.push(2030);
  return b;
}

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync('.cache', { recursive: true });

if (!fs.existsSync(CACHE) || process.env.FORCE) {
  console.log(`mapshaper ile sadeleştiriliyor (${SIMPLIFY})…`);
  execFileSync('npx', ['mapshaper', '-i', SRC,
    '-filter', 'Type=="POLITY"',
    '-simplify', SIMPLIFY, 'keep-shapes',
    '-filter-slivers', 'min-area=20km2',
    '-o', CACHE, 'precision=0.01', 'format=geojson'], { stdio: 'inherit' });
}

const gj = JSON.parse(fs.readFileSync(CACHE, 'utf8'));
// Türkçe etiketler: elle yazılan sözlük > Wikidata (fetch-wikidata.mjs üretir)
const LBL = 'data-src/wikidata/polity-labels.json';
const wdLabels = fs.existsSync(LBL) ? JSON.parse(fs.readFileSync(LBL, 'utf8')) : {};
console.log('kayıt:', gj.features.length);

// Renk: aynı devlet her zaman aynı renk (ad hash'i)
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }

function largestPolygon(geom) {
  if (geom.type === 'Polygon') return geom.coordinates;
  let best = null, bestA = -1;
  for (const p of geom.coordinates) {
    const r = p[0]; let a = 0;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]);
    a = Math.abs(a);
    if (a > bestA) { bestA = a; best = p; }
  }
  return best;
}

const polities = new Map(); // ad → {w, from, to, wiki}
const rows = [];
for (const f of gj.features) {
  const p = f.properties;
  if (!f.geometry) continue;
  const name = p.Name;
  const props = {
    n: name,
    f: p.FromYear,
    t: p.ToYear,
    w: p.Wikidata || '',
    c: hash(name) % 12,
    a: Math.round(p.Area || 0),
    tr: POLITY_TR[name] || wdLabels[p.Wikidata]?.tr || '',
    ln: name.replace(/^\((.*)\)$/, '$1'),
  };
  let lp = null;
  try { lp = polylabel(largestPolygon(f.geometry), 0.2); } catch { /* boş geometri */ }
  rows.push({ props, geometry: f.geometry, label: lp ? [Math.round(lp[0] * 100) / 100, Math.round(lp[1] * 100) / 100] : null });
  const e = polities.get(name) || { n: name, w: new Set(), f: p.FromYear, t: p.ToYear, wp: p.Wikipedia || '' };
  if (p.Wikidata) e.w.add(p.Wikidata);
  e.f = Math.min(e.f, p.FromYear); e.t = Math.max(e.t, p.ToYear);
  polities.set(name, e);
}

const bounds = chunkBounds();
const index = [];
let total = 0;
for (let i = 0; i < bounds.length - 1; i++) {
  const from = bounds[i], to = bounds[i + 1] - 1;
  const polys = [], labels = [];
  for (const r of rows) {
    if (r.props.t < from || r.props.f > to) continue;
    polys.push({ type: 'Feature', properties: r.props, geometry: r.geometry });
    if (r.label) labels.push({ type: 'Feature', properties: r.props, geometry: { type: 'Point', coordinates: r.label } });
  }
  const file = `${from}_${to}.json`;
  const body = JSON.stringify({ polygons: { type: 'FeatureCollection', features: polys }, labels: { type: 'FeatureCollection', features: labels } });
  fs.writeFileSync(path.join(OUT, file), body);
  total += body.length;
  index.push({ from, to, file, count: polys.length });
}
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify(index));

const politiesOut = [...polities.values()]
  .map(e => ({ n: e.n, w: [...e.w], f: e.f, t: e.t, wp: e.wp }))
  .sort((a, b) => a.n.localeCompare(b.n));
fs.writeFileSync('public/data/polities.json', JSON.stringify(politiesOut));
// Build betikleri için tam satır listesi (nokta-poligon testi) — yayınlanmaz
fs.writeFileSync('.cache/border-rows.json', JSON.stringify(rows.map(r => ({ ...r.props, g: r.geometry, l: r.label }))));

console.log(`parça: ${index.length}, toplam ${(total / 1e6).toFixed(1)} MB, devlet: ${politiesOut.length}`);
const big = [...index].sort((a, b) => b.count - a.count).slice(0, 3);
console.log('en kalabalık:', big.map(b => `${b.file}:${b.count}`).join(' '));
