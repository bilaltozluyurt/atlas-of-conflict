// Elle doğrulanmış çekirdek + (varsa) Wikidata verisini birleştirir.
// Kullanım: node scripts/build-conflicts.mjs
// Girdi : data-src/curated/*.mjs, .cache/proto (prototip savaş listesi), data-src/wikidata/conflicts.json (opsiyonel),
//         .cache/border-rows.json (build-borders üretir; sezgisel ok yönü için)
// Çıktı : public/data/conflicts/index.json        — tüm savaşlar (liste, filtre, halka)
//         public/data/conflicts/events/<parça>.json — yıla göre oklar ve muharebe noktaları
//         public/data/search-polities.json         — sol paneldeki devlet araması

import fs from 'node:fs';
import { PL } from '../data-src/curated/places.mjs';
import { ANCIENT_MEDIEVAL } from '../data-src/curated/ancient-medieval.mjs';
import { MODERN_OVERLAY } from '../data-src/curated/modern-overlay.mjs';
import { MODERN_WARS } from '../data-src/curated/modern-wars.mjs';
import { POLITY_GROUPS, POLITY_TR } from '../data-src/polity-groups.mjs';

const OUT = 'public/data/conflicts';
fs.mkdirSync(`${OUT}/events`, { recursive: true });

const pt = p => (typeof p === 'string' ? PL[p] : p);
const round = c => c && [Math.round(c[0] * 100) / 100, Math.round(c[1] * 100) / 100];

// ─── Sınır satırları (yıl → aktif devletler, nokta-poligon) ───
// İşlenmiş sınır parçalarından (public/data/borders) satırları topla — ham Cliopatria dosyası gerekmez
const rows = [];
{
  const seen = new Set();
  const bidx = JSON.parse(fs.readFileSync('public/data/borders/index.json', 'utf8'));
  for (const b of bidx) {
    const ch = JSON.parse(fs.readFileSync(`public/data/borders/${b.file}`, 'utf8'));
    const lab = new Map(ch.labels.features.map(f => [`${f.properties.n}|${f.properties.f}`, f.geometry.coordinates]));
    for (const f of ch.polygons.features) {
      const key = `${f.properties.n}|${f.properties.f}`;
      if (seen.has(key)) continue;
      seen.add(key);
      rows.push({ ...f.properties, g: f.geometry, l: lab.get(key) || null });
    }
  }
}
const rowsByQid = new Map();
for (const r of rows) {
  r.bbox = bbox(r.g);
  if (r.w) { if (!rowsByQid.has(r.w)) rowsByQid.set(r.w, []); rowsByQid.get(r.w).push(r); }
}
const qidToName = new Map(rows.filter(r => r.w).map(r => [r.w, r.n]));
const rowsByName = new Map();
for (const r of rows) { if (!rowsByName.has(r.n)) rowsByName.set(r.n, []); rowsByName.get(r.n).push(r); }
const activeByName = (n, y) => (rowsByName.get(n) || []).find(r => r.f <= y && r.t >= y);

function bbox(g) {
  let a = Infinity, b = Infinity, c = -Infinity, d = -Infinity;
  const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
  for (const p of polys) for (const [x, y] of p[0]) { if (x < a) a = x; if (y < b) b = y; if (x > c) c = x; if (y > d) d = y; }
  return [a, b, c, d];
}
function inRing(pt, ring) {
  let ins = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
function contains(row, p) {
  const [a, b, c, d] = row.bbox;
  if (p[0] < a || p[0] > c || p[1] < b || p[1] > d) return false;
  const polys = row.g.type === 'Polygon' ? [row.g.coordinates] : row.g.coordinates;
  return polys.some(poly => inRing(p, poly[0]) && !poly.slice(1).some(h => inRing(p, h)));
}
function activeRow(qid, year) { return (rowsByQid.get(qid) || []).find(r => r.f <= year && r.t >= year); }
const km = (a, b) => { const R = 6371, t = Math.PI / 180; const dl = (b[1] - a[1]) * t, dn = (b[0] - a[0]) * t; const h = Math.sin(dl / 2) ** 2 + Math.cos(a[1] * t) * Math.cos(b[1] * t) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

// ─── 1) Elle doğrulanmış savaşlar ───
const conflicts = new Map();
const events = []; // {c, y0, y1, f, t, s, l, v, kind:'strike'|'battle', ...}

function addCurated(c, strikes) {
  conflicts.set(c.id, c);
  c.k = [];
  for (const k of strikes) {
    const [y, from, to, side, label] = k;
    const [y0, y1] = Array.isArray(y) ? y : [y, y];
    const f = pt(from), t = pt(to);
    if (!f || !t) { console.warn('yer bulunamadı', c.id, from, to); continue; }
    c.k.push([y0, y1, round(f), round(t), side, label || '']);
  }
}

for (const w of ANCIENT_MEDIEVAL) {
  addCurated({
    id: w.id, n: { en: w.en, tr: w.tr }, s: w.s, e: w.e, ty: w.type, kind: w.kind || 'war', reg: w.region,
    at: round(pt(w.at)), r: w.r, att: 0,
    sides: [{ n: w.A[0], p: w.A.slice(1) }, { n: w.B[0], p: w.B.slice(1) }],
    wiki: { en: w.wiki || w.en }, note: w.note || '', cur: 1,
  }, w.k);
}

const PROTO = (await import('../data-src/curated/prototype-wars.mjs')).WARS;
const overlay = new Map(MODERN_OVERLAY.map(o => [o.id, o]));
for (const w of PROTO) {
  const o = overlay.get(w.id) || { tr: '', att: 0, p0: [], p1: [], k: [] };
  addCurated({
    id: w.id, n: { en: w.name, tr: o.tr }, s: w.startYear, e: w.endYear, ty: w.type, kind: 'war', reg: w.region,
    at: round([w.lon, w.lat]), r: w.radiusKm, att: o.att, ongoing: !!w.ongoing,
    sides: [{ n: w.belligerents[0], p: o.p0 }, { n: w.belligerents[1], p: o.p1 }],
    wiki: { en: o.wiki || w.name.replace(/\s*\(.*\)$/, '') }, cas: w.casualties, sum: w.summary,
    ev: (w.keyEvents || []).map(e => [e.year, e.text]), th: (w.theaters || []).map(t => [t.name, round([t.lon, t.lat])]), cur: 1,
  }, o.k);
}

for (const w of MODERN_WARS) {
  addCurated({
    id: w.id, n: { en: w.en, tr: w.tr }, s: w.s, e: w.e, ty: w.type, kind: w.kind || 'war', reg: w.region,
    at: round(pt(w.at)), r: w.r, att: 0,
    sides: [{ n: w.A[0], p: w.A.slice(1) }, { n: w.B[0], p: w.B.slice(1) }],
    wiki: { en: w.wiki || w.en }, note: w.note || '', cur: 1,
  }, w.k);
}

// ─── 2) Wikidata (varsa) ───
const WD = 'data-src/wikidata/conflicts.json';
let wdStats = { wars: 0, battles: 0, arrows: 0, merged: 0 };
const childCoords = new Map(); // wikidata savaş qid → alt muharebe koordinatları
if (fs.existsSync(WD)) {
  const items = JSON.parse(fs.readFileSync(WD, 'utf8'));
  const byId = new Map(items.map(i => [i.id, i]));
  const curatedByTitle = new Map([...conflicts.values()].map(c => [c.wiki.en.toLowerCase(), c]));
  const qidToConflict = new Map();

  // Savaşlar
  for (const it of items) {
    if (it.start == null) continue;
    const title = (it.enTitle || '').toLowerCase();
    const cur = title && curatedByTitle.get(title);
    if (cur) { // çekirdekle eşleşti → zenginleştir
      cur.qid = it.id; cur.wiki.tr = it.trTitle || undefined; cur.img = it.image || undefined; if (!cur.n.tr && it.trTitle) cur.n.tr = it.trTitle;
      qidToConflict.set(it.id, cur.id); wdStats.merged++;
      continue;
    }
    if (it.kind !== 'war') continue;
    qidToConflict.set(it.id, 'wd-' + it.id);
  }
  // Savaş koordinatı yoksa alt muharebelerin ortalaması
  for (const it of items) if (it.coord) for (const p of it.partOf) { if (!childCoords.has(p)) childCoords.set(p, []); childCoords.get(p).push(it.coord); }

  for (const it of items) {
    const cid = qidToConflict.get(it.id);
    if (!cid || !cid.startsWith('wd-')) continue;
    let at = it.coord;
    const kids = childCoords.get(it.id) || [];
    if (!at && kids.length) at = [kids.reduce((a, c) => a + c[0], 0) / kids.length, kids.reduce((a, c) => a + c[1], 0) / kids.length];
    if (!at || !(it.en || it.enTitle || it.tr)) { qidToConflict.delete(it.id); continue; }
    const spread = kids.length ? Math.max(...kids.map(k => km(at, k))) : 0;
    const parts = it.participants.map(p => qidToName.get(p.id)).filter(Boolean);
    conflicts.set(cid, {
      id: cid, qid: it.id, n: { en: it.en || it.enTitle || it.tr, tr: it.tr || it.trTitle || '' }, s: it.start, e: it.end ?? it.start,
      ty: /civil war|rebellion|revolt|uprising|insurgency/i.test(it.en || '') ? 'civil' : 'interstate', kind: 'war', reg: '',
      at: round(at), r: Math.round(Math.min(1800, Math.max(120, spread * 0.8))), att: 0,
      sides: [{ n: it.participants.map(p => p.tr || p.en).filter(Boolean).slice(0, 4).join(', '), p: parts }],
      wiki: { en: it.enTitle || undefined, tr: it.trTitle || undefined }, img: it.image || undefined, cur: 0, k: [],
    });
    wdStats.wars++;
  }

  // Muharebeler → nokta + sezgisel ok
  for (const it of items) {
    if (it.kind !== 'battle' || it.start == null || !it.coord || !(it.en || it.enTitle || it.tr)) continue;
    const parent = it.partOf.map(p => qidToConflict.get(p)).find(Boolean) || null;
    const y = it.start;
    const ev = { k: 'b', id: it.id, c: parent, y0: y, y1: it.end ?? y, at: round(it.coord), n: { en: it.en || it.enTitle || '', tr: it.tr || it.trTitle || '' },
      wiki: { en: it.enTitle || undefined, tr: it.trTitle || undefined }, img: it.image || undefined, p: [] };
    // Katılımcıların o yılki toprakları
    const active = it.participants.map(p => ({ side: -1, row: activeRow(p.id, y) })).filter(x => x.row);
    ev.p = active.map(x => x.row.n);
    let defender = active.find(x => contains(x.row, it.coord));
    let attacker = active.find(x => x !== defender && x.row.l && !contains(x.row, it.coord));
    // Muharebenin kendi katılımcısı yetersizse bağlı olduğu çekirdek savaşın taraflarını kullan
    const pc = parent && conflicts.get(parent);
    if ((!defender || !attacker) && pc && pc.sides.length >= 2) {
      const cand = pc.sides.flatMap((sd, si) => sd.p.map(n => ({ side: si, row: activeByName(n, y) }))).filter(x => x.row);
      const def = cand.find(x => contains(x.row, it.coord));
      if (def) {
        const opp = cand.filter(x => x.side !== def.side && x.row.l && !contains(x.row, it.coord));
        // Karşı tarafta birden çok devlet varsa saldıranı bilemeyiz → ok yok (yanıltıcı yelpazeyi önler)
        if (opp.length === 1) { defender = def; attacker = opp[0]; if (!ev.p.length) ev.p = [def.row.n, opp[0].row.n]; }
      }
    }
    if (defender && attacker) {
      const d = km(attacker.row.l, it.coord);
      if (d > 30 && d < 4500) { ev.f = attacker.row.l; ev.att = attacker.row.n; ev.def = defender.row.n; wdStats.arrows++; }
    }
    events.push(ev);
    wdStats.battles++;
  }
} else {
  console.log('Wikidata verisi yok (data-src/wikidata/conflicts.json) — yalnızca çekirdek veri kullanılıyor.');
}

// ─── 3) Çıktılar ───
// Devlet listesi her çatışmada düzleştirilsin (filtre için)
for (const c of conflicts.values()) c.pol = [...new Set(c.sides.flatMap(s => s.p))];

// ─── Cephe alanları: savaşın gerçek muharebe yerlerinden (hamle hedefleri + Wikidata alt muharebeleri)
// kümelenmiş, tamponlanmış dışbükey örtüler. Uzun savaşlar uydurma tek bir merkezde gösterilmez.
function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function ringAround(pt, kmR, n = 12) {
  const out = [], R = Math.PI / 180, d = kmR / 6371, [lon, lat] = pt;
  for (let i = 0; i < n; i++) {
    const b = (i / n) * 2 * Math.PI;
    const la = Math.asin(Math.sin(lat * R) * Math.cos(d) + Math.cos(lat * R) * Math.sin(d) * Math.cos(b));
    const lo = lon * R + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(lat * R), Math.cos(d) - Math.sin(lat * R) * Math.sin(la));
    out.push([lo / R, la / R]);
  }
  return out;
}
function theaters(points, linkKm = 1100, bufKm = 70) {
  const pts = [];
  for (const q of points) if (q && !pts.some(x => Math.abs(x[0] - q[0]) < 0.05 && Math.abs(x[1] - q[1]) < 0.05)) pts.push(q);
  // tek bağlantılı kümeleme
  const parent = pts.map((_, i) => i);
  const find = i => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) if (km(pts[i], pts[j]) < linkKm) parent[find(i)] = find(j);
  const groups = new Map();
  pts.forEach((q, i) => { const r = find(i); if (!groups.has(r)) groups.set(r, []); groups.get(r).push(q); });
  const out = [];
  for (const g of groups.values()) {
    const ref = g[0][0];
    const un = g.map(([x, y]) => [x - ref > 180 ? x - 360 : ref - x > 180 ? x + 360 : x, y]); // 180. meridyen
    const ring = hull(un.flatMap(q => ringAround(q, bufKm)));
    out.push({ n: g.length, ring: ring.map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]) });
  }
  return out.sort((a, b) => b.n - a.n).slice(0, 8);
}
for (const c of conflicts.values()) {
  c.k ||= [];
  const pts = c.k.map(k => k[3]);
  if (c.qid && childCoords.has(c.qid)) pts.push(...childCoords.get(c.qid));
  if (c.kind === 'battle' || !pts.length) pts.push(c.at);
  c.h = theaters(pts).map(t => t.ring);
}
const list = [...conflicts.values()].sort((a, b) => a.s - b.s);
fs.writeFileSync(`${OUT}/index.json`, JSON.stringify(list));

const bounds = JSON.parse(fs.readFileSync('public/data/borders/index.json', 'utf8'));
const evIndex = [];
for (const b of bounds) {
  const sel = events.filter(e => e.y1 >= b.from && e.y0 <= b.to);
  const file = `${b.from}_${b.to}.json`;
  fs.writeFileSync(`${OUT}/events/${file}`, JSON.stringify(sel));
  evIndex.push({ from: b.from, to: b.to, file, count: sel.length });
}
fs.writeFileSync(`${OUT}/events/index.json`, JSON.stringify(evIndex));

// Yıllık yoğunluk (zaman çizelgesi histogramı)
const density = {};
for (const c of list) for (let y = c.s; y <= Math.min(c.e, 2026); y++) density[y] = (density[y] || 0) + (c.cur ? 3 : 1);
for (const e of events) if (e.k === 'b') density[e.y0] = (density[e.y0] || 0) + 1;
fs.writeFileSync(`${OUT}/density.json`, JSON.stringify(density));

// Devlet arama listesi (Türkçe ad: elle yazılan sözlük > Wikidata etiketi)
const polities = JSON.parse(fs.readFileSync('public/data/polities.json', 'utf8'));
const LBL = 'data-src/wikidata/polity-labels.json';
const wdLabels = fs.existsSync(LBL) ? JSON.parse(fs.readFileSync(LBL, 'utf8')) : {};
const trOf = p => POLITY_TR[p.n] || p.w.map(q => wdLabels[q]?.tr).find(Boolean) || '';
const grouped = new Set(POLITY_GROUPS.flatMap(g => g.members));
const search = [
  ...POLITY_GROUPS.map(g => ({ id: 'g:' + g.id, tr: g.tr, en: g.en, aka: g.aka, m: g.members.filter(m => polities.some(p => p.n === m)) })),
  ...polities.map(p => ({ id: 'p:' + p.n, tr: trOf(p), en: p.n, aka: [], m: [p.n], f: p.f, t: p.t, sub: grouped.has(p.n) ? 1 : 0 })),
];
// Kaç çatışmada geçtiği (sıralama için)
const polCount = new Map();
for (const c of list) for (const p of c.pol) polCount.set(p, (polCount.get(p) || 0) + 1);
for (const s of search) s.c = s.m.reduce((a, m) => a + (polCount.get(m) || 0), 0);
fs.writeFileSync('public/data/search-polities.json', JSON.stringify(search));

console.log(`çatışma: ${list.length} (çekirdek ${list.filter(c => c.cur).length}), olay: ${events.length}`, wdStats);
