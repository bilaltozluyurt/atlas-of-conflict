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
import { OVERRIDES } from '../data-src/overrides.mjs';
import { OUTCOMES } from '../data-src/curated/outcomes.mjs';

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
  // Tarih denetimi: adında açık yıl/aralık olan kayıtlarda Wikidata tarihi çelişiyorsa addaki yıl esas alınır;
  // 2026 sonrası bitişler kırpılır; 300 yıldan uzun "savaşlar" elenir (çoğu hatalı ya da şemsiye kayıt).
  let fixed = 0, dropped = 0, overridden = 0;
  for (const it of items) {
    // SPARQL tarihleri astronomik sayımda gelir (0 yılı var): -509 = MÖ 510. Tarihsel sayıma çevir.
    if (it.start != null && it.start <= 0) it.start -= 1;
    if (it.end != null && it.end <= 0) it.end -= 1;
    const nm = it.en || it.enTitle || '';
    const range = nm.match(/\((\d{3,4})\s*[–-]\s*(\d{2,4})\)/);
    const single = nm.match(/(?:\((\d{4})\)|\s(\d{4})$)/);
    if (range) {
      const a = +range[1], b = range[2].length === 2 ? Math.floor(a / 100) * 100 + +range[2] : +range[2];
      if (it.start == null || Math.abs(it.start - a) > 2 || (it.end != null && Math.abs(it.end - b) > 2)) { it.start = a; it.end = b; fixed++; }
    } else if (single) {
      const y = +(single[1] || single[2]);
      if (y >= 1000 && y <= 2026 && it.start != null && Math.abs(it.start - y) > 15 && !/\bBC/.test(nm)) { it.start = y; it.end = y; fixed++; }
    }
    if (it.end != null && it.end > 2026) { it.end = it.start; fixed++; }
    if (it.end != null && it.start != null && it.end < it.start) { it.end = it.start; fixed++; }
    if (it.kind === 'war' && it.start != null && it.end != null && it.end - it.start > 300) { it.start = null; dropped++; }
  }
  // Elle düzeltmeler (data-src/overrides.mjs)
  for (const it of items) {
    const o = OVERRIDES[it.id];
    if (!o) continue;
    overridden++;
    if (o.hide) { it.start = null; continue; }
    if (o.start != null) it.start = o.start;
    if (o.end != null) it.end = o.end;
    if (o.coord) it.coord = o.coord;
    if (o.en) it.en = o.en;
    if (o.tr) it.tr = o.tr;
    if (o.wikiEn) it.enTitle = o.wikiEn;
    if (o.wikiTr) it.trTitle = o.wikiTr;
    if (o.partOf !== undefined) it.partOf = o.partOf ? [o.partOf] : [];
  }
  console.log(`Wikidata tarih denetimi: ${fixed} düzeltme, ${dropped} kayıt elendi, ${overridden} elle düzeltme`);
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
    // Katılımcıyı yalnızca savaşın yıllarında var olan Cliopatria devletine eşle (ör. MÖ 498 Kıbrıs ≠ Kıbrıs Cumhuriyeti)
    const e0 = it.end ?? it.start;
    const parts = [...new Set(it.participants.map(p => (rowsByQid.get(p.id) || []).find(r => r.f <= e0 && r.t >= it.start)?.n).filter(Boolean))];
    conflicts.set(cid, {
      id: cid, qid: it.id, n: { en: it.en || it.enTitle || it.tr, tr: it.tr || it.trTitle || '' }, s: it.start, e: it.end ?? it.start,
      ty: /civil war|rebellion|revolt|uprising|insurgency/i.test(it.en || '') ? 'civil' : 'interstate', kind: 'war', reg: '',
      at: round(at), r: Math.round(Math.min(1800, Math.max(120, spread * 0.8))), att: 0,
      sides: [{ n: it.participants.map(p => p.tr || p.en).filter(Boolean).slice(0, 4).join(', '), p: parts }],
      wiki: { en: it.enTitle || undefined, tr: it.trTitle || undefined }, img: it.image || undefined, cur: 0, k: [],
      ...(it.winners?.length ? { out: { names: it.winners.map(w => ({ en: w.en || w.tr || w.id, tr: w.tr || '' })) } } : {}),
    });
    wdStats.wars++;
  }

  // Muharebeler → nokta + sezgisel ok
  let detached = 0;
  for (const it of items) {
    if (it.kind !== 'battle' || it.start == null || !it.coord || !(it.en || it.enTitle || it.tr)) continue;
    let parent = it.partOf.map(p => qidToConflict.get(p)).find(Boolean) || null;
    const y = it.start;
    // Bağlı olduğu savaşın yıllarından ya da bölgesinden çok uzaksa bağı kopar (hatalı "part of" kayıtları)
    if (parent) {
      const pc0 = conflicts.get(parent);
      if (pc0) {
        const farYear = y < pc0.s - 5 || y > pc0.e + 5;
        const refs = [pc0.at, ...(pc0.k || []).map(k => k[3]), ...(pc0.qid && childCoords.get(pc0.qid) ? [] : [])];
        const farPlace = pc0.cur && Math.min(...refs.map(r => km(r, it.coord))) > 3500;
        if (farYear || farPlace) { parent = null; detached++; }
      }
    }
    const ev = { k: 'b', id: it.id, c: parent, y0: y, y1: it.end ?? y, at: round(it.coord), n: { en: it.en || it.enTitle || '', tr: it.tr || it.trTitle || '' },
      wiki: { en: it.enTitle || undefined, tr: it.trTitle || undefined }, img: it.image || undefined, p: [],
      ...(it.winners?.length ? { win: it.winners.map(w => ({ en: w.en || w.tr || w.id, tr: w.tr || '' })) } : {}) };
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
  console.log(`Savaşından kopartılan muharebe: ${detached}`);
} else {
  console.log('Wikidata verisi yok (data-src/wikidata/conflicts.json) — yalnızca çekirdek veri kullanılıyor.');
}

// ─── 2b) UCDP (varsa): 1946–2025 çatışmalar + 1989 sonrası olay hücreleri ───
const UC = 'data-src/ucdp/ucdp.json';
let ucStats = { conflicts: 0, merged: 0, cells: 0, countryAreas: 0 };
if (fs.existsSync(UC)) {
  const U = JSON.parse(fs.readFileSync(UC, 'utf8'));
  const { createRequire } = await import('node:module');
  const require = createRequire(import.meta.url);
  const topo = require('topojson-client');
  const polylabel = (await import('polylabel')).default;
  const countriesTopo = JSON.parse(fs.readFileSync('public/data/base/countries-50m.json', 'utf8'));
  const countries = topo.feature(countriesTopo, countriesTopo.objects.countries).features;
  const largest = g => { const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates; let best = polys[0], ba = -1; for (const p of polys) { const r = p[0]; let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); if (Math.abs(a) > ba) { ba = Math.abs(a); best = p; } } return best; };
  const byName = new Map(countries.map(f => [f.properties.name.toLowerCase(), f]));
  const ALIAS = { 'korea, north': 'north korea', 'korea, south': 'south korea', 'dr congo': 'dem. rep. congo', 'congo': 'congo', 'bosnia-herzegovina': 'bosnia and herz.', 'ivory coast': "côte d'ivoire",
    'central african republic': 'central african rep.', 'south sudan': 's. sudan', 'dominican republic': 'dominican rep.', 'united states of america': 'united states of america', 'macedonia, fyr': 'macedonia', 'north macedonia': 'macedonia',
    'hyderabad': 'india', 'south vietnam': 'vietnam', 'south yemen': 'yemen', 'east timor': 'timor-leste', 'equatorial guinea': 'eq. guinea', 'solomon islands': 'solomon is.', 'western sahara': 'w. sahara', 'eswatini': 'eswatini', 'swaziland': 'eswatini',
    'russia': 'russia', 'soviet union': 'russia', 'yugoslavia': 'serbia', 'burma': 'myanmar', 'kampuchea': 'cambodia', 'rhodesia': 'zimbabwe', 'zaire': 'dem. rep. congo', 'czechoslovakia': 'czechia', 'czech republic': 'czechia', 'guinea-bissau': 'guinea-bissau', 'trinidad and tobago': 'trinidad and tobago', 'comoros': 'comoros', 'israel': 'israel', 'palestine': 'palestine', 'gambia': 'gambia', 'cameroon': 'cameroon', 'tanzania': 'tanzania', 'laos': 'laos', 'syria': 'syria', 'iran': 'iran', 'turkey': 'turkey', 'türkiye': 'turkey' };
  // Günümüz ülkesi (nokta-poligon) — eşleştirmede "aynı ülke" şartı için
  for (const f of countries) f.bbox = bbox(f.geometry);
  const countryAtPt = p => countries.find(f => { const [a, b, c, d] = f.bbox; if (p[0] < a || p[0] > c || p[1] < b || p[1] > d) return false; const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates; return polys.some(poly => inRing(p, poly[0])); })?.properties.name || null;
  const countryOf = name => { const k = name.toLowerCase().replace(/\s*\(.*?\)\s*/g, '').trim(); return byName.get(ALIAS[k] || k) || null; };
  const splitLoc = loc => { const t = loc.split(/,\s*/); const out = []; for (let i = 0; i < t.length; i++) { if (/^(north|south)$/i.test(t[i + 1] || '') && /^korea$/i.test(t[i])) { out.push(`${t[i]}, ${t[i + 1]}`); i++; } else out.push(t[i]); } return out; };
  const TYPE = { 1: 'colonial', 2: 'interstate', 3: 'civil', 4: 'civil' };
  const containsAt = (p, y) => { for (const r of rows) if (r.f <= y && r.t >= y && contains(r, p)) return r.n; return null; };

  // Yalnızca ülke düzeyinde bilinen olaylar ülkenin orta noktasına konur → uydurma nokta olmasın diye ele
  const countryNames = new Set([...byName.keys(), ...Object.keys(ALIAS)]);
  const before = U.cells.length;
  U.cells = U.cells.filter(c => { const w = (c[8] || '').toLowerCase().trim(); return w && !countryNames.has(w) && w !== (U.conf[c[0]]?.country || '').toLowerCase(); });
  ucStats.countryCentroidDropped = before - U.cells.length;
  // Hücreleri çatışmaya göre grupla
  const cellsBy = new Map();
  for (const c of U.cells) { if (!cellsBy.has(c[0])) cellsBy.set(c[0], []); cellsBy.get(c[0]).push(c); }
  const curated = [...conflicts.values()].filter(c => c.cur);
  const ucToConflict = new Map();
  const ucMerges = {};

  const makeEntry = (id, meta) => {
    const cells = cellsBy.get(id) || [];
    const years = meta.years.length ? meta.years : [...new Set(cells.map(c => c[1]))].sort((a, b) => a - b);
    if (!years.length) return;
    // Konum: olay hücreleri ya da (1989 öncesi) ülke alanı
    let pts = cells.map(c => [c[3], c[2]]);
    let areas = null;
    if (!pts.length && meta.loc) {
      const fs_ = splitLoc(meta.loc).map(countryOf).filter(Boolean);
      if (fs_.length) { areas = fs_.map(f => hull(largest(f.geometry)[0]).map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100])); ucStats.countryAreas++; pts = fs_.map(f => polylabel(largest(f.geometry), 0.5)); }
    }
    if (!pts.length) return;
    const at = pts.reduce((a, p) => [a[0] + p[0] / pts.length, a[1] + p[1] / pts.length], [0, 0]);
    const s0 = years[0], e0 = years[years.length - 1];
    // Çekirdek savaşla eşleşme: yılların çoğu örtüşüyor ve konum yakın → ayrı kayıt açma, olayları ona bağla
    const ucCountries = new Set(pts.map(countryAtPt).filter(Boolean));
    const match = ucCountries.size ? curated.find(c => {
      const ov = years.filter(y => y >= c.s && y <= c.e).length / years.length;
      if (ov < 0.6) return false;
      if ((meta.type === 2) !== (c.ty === 'interstate' || c.ty === 'global')) return false;
      const refs = [c.at, ...c.k.map(k => k[3])];
      // aynı ülke + yakınlık
      return refs.some(p => km(p, at) < 900 && ucCountries.has(countryAtPt(p)));
    }) : null;
    const dead = cells.reduce((a, c) => a + c[4], 0);
    if (match) { ucToConflict.set(id, match.id); (ucMerges[match.id] ||= []).push(meta.name || meta.loc); match.ucdp ||= id; match.dead = (match.dead || 0) + dead; ucStats.merged++; return; }
    const cid = 'ucdp-' + id;
    ucToConflict.set(id, cid);
    const name = meta.name || (meta.terr ? `${meta.loc}: ${meta.terr}` : `${meta.loc}: ${meta.a} – ${meta.b}`);
    const polity = containsAt(at, s0);
    conflicts.set(cid, {
      id: cid, ucdp: id, src: 'ucdp', n: { en: name, tr: '' }, s: s0, e: e0, ys: years, ty: TYPE[meta.type] || 'civil', kind: 'war', reg: meta.region || '',
      at: round(at), r: 200, att: -1,
      sides: [{ n: [meta.a, meta.a2].filter(Boolean).join(' + '), p: polity ? [polity] : [] }, { n: [meta.b, meta.b2].filter(Boolean).join(' + '), p: [] }],
      wiki: {}, cur: 0, k: [], dead, int: meta.maxInt || 0, h: areas || theaters(pts).map(t => t.ring), _ucdpArea: !!areas,
    });
    ucStats.conflicts++;
  };

  for (const c of U.acd) makeEntry(c.id, { years: c.years, loc: c.loc, a: c.a, a2: c.a2, b: c.b, b2: c.b2, terr: c.terr, type: c.type, region: '', maxInt: c.maxInt, name: U.conf[c.id]?.name });
  // ACD'de olmayan devlet dışı çatışmalar (GED type 2)
  for (const [id, m] of Object.entries(U.conf)) if (!ucToConflict.has(id) && !U.acd.some(a => a.id === id)) {
    const cells = cellsBy.get(id) || [];
    const first = cells[0];
    makeEntry(id, { years: [], loc: m.country, a: first ? U.sides[first[6]] : '', b: first ? U.sides[first[7]] : '', type: 3, region: m.region, name: m.name });
  }
  // Olay noktaları
  for (const c of U.cells) {
    const cid = ucToConflict.get(c[0]);
    if (!cid) continue;
    events.push({ k: 'u', c: cid, y0: c[1], y1: c[1], at: [c[3], c[2]], d: c[4], n: c[5], a: U.sides[c[6]], b: U.sides[c[7]], w: c[8] });
    ucStats.cells++;
  }
  console.log('UCDP:', ucStats);
  fs.writeFileSync('.cache/ucdp-merges.json', JSON.stringify(ucMerges, null, 1));
}

// ─── Sonuçlar (kazanan): elle doğrulanmış savaşlar ───
for (const [id, [w, tr, en]] of Object.entries(OUTCOMES)) {
  const c = conflicts.get(id);
  if (!c) { console.warn('sonuç: bilinmeyen savaş', id); continue; }
  c.out = { w, tr, en };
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
  if (c.src === 'ucdp') continue; // UCDP alanları yukarıda hesaplandı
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
for (const c of list) for (const y of (c.ys || Array.from({ length: Math.max(0, Math.min(c.e, 2026) - c.s + 1) }, (_, i) => c.s + i))) density[y] = (density[y] || 0) + (c.cur ? 3 : 1);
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
