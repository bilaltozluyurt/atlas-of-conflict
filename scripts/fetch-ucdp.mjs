// UCDP (Uppsala Conflict Data Program) verisini indirir ve atlas için özetler.
// Kullanım: node scripts/fetch-ucdp.mjs
// İndirilen (lisans: CC BY 4.0, https://ucdp.uu.se/downloads/):
//   - UCDP/PRIO Armed Conflict Dataset v26.1  (1946–2025, çatışma-yıl)
//   - UCDP Georeferenced Event Dataset v26.1  (1989–2025, tek tek olaylar, koordinatlı)
//   - UCDP Candidate Events v26.0.10          (2026, geçici)
// Çıktı: data-src/ucdp/ucdp.json  (birkaç MB; ham dosyalar data-src/ucdp/raw altında kalır, depoya girmez)
// Ham olaylar 0,5° × 0,5° hücrelere ve çatışma-yıl bazında toplanır; çok küçük hücreler elenir.

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const DIR = 'data-src/ucdp';
const RAW = `${DIR}/raw`;
fs.mkdirSync(RAW, { recursive: true });

const FILES = [
  { url: 'https://ucdp.uu.se/downloads/ucdpprio/ucdp-prio-acd-261-csv.zip', zip: true, kind: 'acd' },
  { url: 'https://ucdp.uu.se/downloads/ged/ged261-csv.zip', zip: true, kind: 'ged' },
  { url: 'https://ucdp.uu.se/downloads/candidateged/GEDEvent_v26_0_10.csv', zip: false, kind: 'ged' },
];

async function download(url, dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) { console.log(`önbellekte: ${path.basename(dest)}`); return; }
  console.log(`indiriliyor: ${url}`);
  const res = await fetch(url, { headers: { 'User-Agent': 'AtlasOfConflict/1.0 (educational map)' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} — ${url}`);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  console.log(`  ${(fs.statSync(dest).size / 1e6).toFixed(1)} MB`);
}

// Tırnaklı alanları (içinde virgül/satır sonu olabilen) destekleyen akışlı CSV ayrıştırıcı
async function* csvRows(file) {
  const stream = fs.createReadStream(file, { encoding: 'utf8', highWaterMark: 1 << 20 });
  let field = '', row = [], inQ = false, prev = '';
  for await (const chunk of stream) {
    for (let i = 0; i < chunk.length; i++) {
      const ch = chunk[i];
      if (inQ) {
        if (ch === '"') { if (chunk[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
        else field += ch;
      } else if (ch === '"') inQ = true;
      else if (ch === ',') { row.push(field); field = ''; }
      else if (ch === '\n') { row.push(field.endsWith('\r') ? field.slice(0, -1) : field); yield row; row = []; field = ''; }
      else field += ch;
      prev = ch;
    }
  }
  if (field || row.length) { row.push(field); yield row; }
  void prev;
}

async function readTable(file, onRow) {
  let header = null, n = 0;
  for await (const r of csvRows(file)) {
    if (!header) { header = r.map(h => h.trim().replace(/^﻿/, '').toLowerCase()); console.log(`  sütunlar: ${header.slice(0, 12).join(', ')}…`); continue; }
    if (r.length < 3) continue;
    const o = {};
    header.forEach((h, i) => { o[h] = r[i]; });
    onRow(o); n++;
  }
  return n;
}

// Bağımlılıksız zip açıcı (merkezi dizin + deflate/stored); UCDP zip'leri için yeterli
function unzip(zipFile, outDir) {
  const buf = fs.readFileSync(zipFile);
  let eocd = buf.length - 22;
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) throw new Error('zip değil: ' + zipFile);
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let i = 0; i < count; i++) {
    const method = buf.readUInt16LE(p + 10), csize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28), extraLen = buf.readUInt16LE(p + 30), commLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    p += 46 + nameLen + extraLen + commLen;
    if (name.endsWith('/')) continue;
    const lStart = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(lStart, lStart + csize);
    const outPath = path.join(outDir, path.basename(name));
    fs.writeFileSync(outPath, method === 8 ? zlib.inflateRawSync(data) : data);
  }
}

function findCsv(dir, kind) {
  const all = [];
  const walk = d => { for (const f of fs.readdirSync(d)) { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) walk(p); else if (/\.csv$/i.test(f)) all.push(p); } };
  walk(dir);
  return all.filter(f => kind === 'acd' ? /acd|prio/i.test(f) : /ged/i.test(f));
}

// ─── 1) İndir ve aç ───
const csvFiles = { acd: [], ged: [] };
for (const f of FILES) {
  const dest = path.join(RAW, path.basename(new URL(f.url).pathname));
  await download(f.url, dest);
  if (f.zip) {
    const out = dest.replace(/\.zip$/, '');
    if (!fs.existsSync(out) || !fs.readdirSync(out).length) { fs.mkdirSync(out, { recursive: true }); unzip(dest, out); }
    csvFiles[f.kind].push(...findCsv(out, f.kind));
  } else csvFiles[f.kind].push(dest);
}
console.log('CSV dosyaları:', csvFiles);

// ─── 2) Çatışma listesi (ACD) ───
const acd = new Map();
for (const file of csvFiles.acd) {
  console.log(`okunuyor: ${file}`);
  await readTable(file, o => {
    const id = o.conflict_id;
    if (!id) return;
    const y = parseInt(o.year, 10);
    let c = acd.get(id);
    if (!c) {
      c = { id, loc: o.location, a: o.side_a, a2: o.side_a_2nd || '', b: o.side_b, b2: o.side_b_2nd || '', inc: +o.incompatibility || 0, terr: o.territory_name || '',
        type: +o.type_of_conflict || 0, region: o.region || '', start: (o.start_date || '').slice(0, 4), years: [], maxInt: 0, gwloc: o.gwno_loc || '' };
      acd.set(id, c);
    }
    if (!isNaN(y)) c.years.push(y);
    c.maxInt = Math.max(c.maxInt, +o.intensity_level || 0);
    if (o.side_b && !c.b.includes(o.side_b)) c.b = o.side_b; // son yılın tarafı
  });
}
console.log(`ACD: ${acd.size} çatışma`);

// ─── 3) Olaylar (GED + aday) → hücreler ───
const CELL = 0.5;
const cells = new Map(); // anahtar: çatışma|yıl|hücre
const confMeta = new Map(); // çatışma → { name, tov, dyads: Map }
let events = 0;
for (const file of csvFiles.ged) {
  console.log(`okunuyor: ${file}`);
  const n = await readTable(file, o => {
    const tov = +o.type_of_violence;
    if (tov !== 1 && tov !== 2) return; // 1: devlet merkezli, 2: devlet dışı çatışma (3: sivillere tek taraflı şiddet hariç)
    const lat = +o.latitude, lon = +o.longitude, y = +o.year, cid = o.conflict_new_id || o.conflict_dset_id;
    if (!cid || !isFinite(lat) || !isFinite(lon) || !y) return;
    const best = +o.best || 0;
    const key = `${cid}|${y}|${Math.floor(lat / CELL)}|${Math.floor(lon / CELL)}`;
    let c = cells.get(key);
    if (!c) { c = { cid, y, lat: 0, lon: 0, w: 0, d: 0, n: 0, where: '', whereD: -1, a: o.side_a, b: o.side_b }; cells.set(key, c); }
    const wt = best + 1;
    c.lat += lat * wt; c.lon += lon * wt; c.w += wt; c.d += best; c.n++;
    if (best > c.whereD) { c.whereD = best; c.where = (o.where_coordinates || o.adm_1 || '').split(/[(,]/)[0].trim(); c.a = o.side_a; c.b = o.side_b; }
    let m = confMeta.get(cid);
    if (!m) { m = { name: o.conflict_name, tov, country: o.country, region: o.region }; confMeta.set(cid, m); }
    events++;
  });
  console.log(`  ${n} satır`);
}
console.log(`GED: ${events} olay → ${cells.size} hücre`);

// Hücre eleme: çatışma-yıl başına en ağır 80 hücre, en az 3 ölü ya da 3 olay
const byCY = new Map();
for (const c of cells.values()) {
  if (c.d < 3 && c.n < 3) continue;
  const k = `${c.cid}|${c.y}`;
  if (!byCY.has(k)) byCY.set(k, []);
  byCY.get(k).push(c);
}
const sides = []; const sideIdx = new Map();
const si = s => { s = s || ''; if (!sideIdx.has(s)) { sideIdx.set(s, sides.length); sides.push(s); } return sideIdx.get(s); };
const outCells = [];
for (const list of byCY.values()) {
  list.sort((a, b) => b.d - a.d);
  for (const c of list.slice(0, 80)) outCells.push([c.cid, c.y, +(c.lat / c.w).toFixed(3), +(c.lon / c.w).toFixed(3), c.d, c.n, si(c.a), si(c.b), c.where]);
}

const out = {
  source: 'UCDP GED v26.1 + Candidate v26.0.10 + UCDP/PRIO ACD v26.1 (CC BY 4.0)',
  acd: [...acd.values()].map(c => ({ ...c, years: [...new Set(c.years)].sort((a, b) => a - b) })),
  conf: Object.fromEntries([...confMeta].map(([k, v]) => [k, v])),
  sides,
  cells: outCells,
};
fs.writeFileSync(`${DIR}/ucdp.json`, JSON.stringify(out));
console.log(`Bitti: ${out.acd.length} çatışma, ${outCells.length} hücre → ${DIR}/ucdp.json (${(fs.statSync(`${DIR}/ucdp.json`).size / 1e6).toFixed(1)} MB)`);
