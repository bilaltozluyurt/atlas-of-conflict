// Wikidata'dan savaş / muharebe / kuşatma / harekât kayıtlarını çeker.
// Kullanım: node scripts/fetch-wikidata.mjs
// Çıktı: data-src/wikidata/conflicts.json ve polity-labels.json (build-conflicts.mjs işler)
// Not: WDQS uzun POST sorgularına 502 dönebiliyor; bu yüzden GET + sınıf başına sayfalama kullanılır.
// Yarıda kesilirse yeniden çalıştır: tamamlanan sayfalar data-src/wikidata/cache altında saklanır.

import fs from 'node:fs';

const ENDPOINT = 'https://query.wikidata.org/sparql';
const UA = 'AtlasOfConflict/1.0 (https://github.com/bilaltozluyurt; educational map project)';
const OUT_DIR = 'data-src/wikidata';
const CACHE_DIR = `${OUT_DIR}/cache`;
fs.mkdirSync(CACHE_DIR, { recursive: true });

// [sınıf, tür, yaklaşık kayıt sayısı (sayfalama için üst sınır)]
const CLASSES = [
  ['Q178561', 'battle', 19000], ['Q188055', 'battle', 4000], ['Q1261499', 'battle', 1400], ['Q645883', 'battle', 3500],
  ['Q2001676', 'battle', 600], ['Q831663', 'battle', 700],
  ['Q198', 'war', 1800], ['Q8465', 'war', 400], ['Q103495', 'war', 10], ['Q1006311', 'war', 30], ['Q124734', 'war', 1800],
  ['Q467011', 'war', 500], ['Q350604', 'war', 600], ['Q1323212', 'war', 150], ['Q766875', 'war', 70],
];

const sleep = ms => new Promise(r => setTimeout(r, ms));
const id = u => u.split('/').pop();
const yr = s => { const m = s && s.match(/^(-?)(\d+)-/); return m ? (m[1] ? -1 : 1) * parseInt(m[2], 10) : null; };
const pc = s => { const m = s && s.match(/Point\(([-\d.eE]+) ([-\d.eE]+)\)/); return m ? [+(+m[1]).toFixed(3), +(+m[2]).toFixed(3)] : null; };

async function sparql(query) {
  for (let i = 0; i < 6; i++) {
    try {
      const res = await fetch(`${ENDPOINT}?format=json&query=${encodeURIComponent(query)}`, { headers: { 'User-Agent': UA, Accept: 'application/sparql-results+json' } });
      if (res.ok) return (await res.json()).results.bindings;
      console.warn(`  HTTP ${res.status}, tekrar (${i + 1}/6)`);
      if (res.status === 429) await sleep(15000);
    } catch (e) { console.warn(`  ${e.message}, tekrar (${i + 1}/6)`); }
    await sleep(3000 * (i + 1));
  }
  return null;
}

async function cached(name, query) {
  const f = `${CACHE_DIR}/${name}.json`;
  if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, 'utf8'));
  const rows = await sparql(query);
  await sleep(250); // WDQS hız sınırı (429) için kısa bekleme
  if (rows) fs.writeFileSync(f, JSON.stringify(rows));
  else console.error(`  BAŞARISIZ: ${name} (yeniden çalıştırınca tekrar denenir)`);
  return rows || [];
}

const pageQ = (cls, off, lim) => `SELECT ?item ?date ?start ?end ?coord ?locCoord ?partOf ?image ?enLabel ?trLabel ?enTitle ?trTitle WHERE {
 { SELECT ?item WHERE { ?item wdt:P31 wd:${cls} . } ORDER BY ?item LIMIT ${lim} OFFSET ${off} }
 OPTIONAL { ?item wdt:P585 ?date } OPTIONAL { ?item wdt:P580 ?start } OPTIONAL { ?item wdt:P582 ?end }
 OPTIONAL { ?item wdt:P625 ?coord } OPTIONAL { ?item wdt:P276/wdt:P625 ?locCoord }
 OPTIONAL { ?item wdt:P361 ?partOf } OPTIONAL { ?item wdt:P18 ?image }
 OPTIONAL { ?item rdfs:label ?enLabel FILTER(LANG(?enLabel)="en") }
 OPTIONAL { ?item rdfs:label ?trLabel FILTER(LANG(?trLabel)="tr") }
 OPTIONAL { ?en schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?enTitle }
 OPTIONAL { ?tr schema:about ?item ; schema:isPartOf <https://tr.wikipedia.org/> ; schema:name ?trTitle }
}`;

const items = new Map();
const LIM = 2500;
for (const [cls, kind, n] of CLASSES) {
  for (let off = 0; off < n + LIM; off += LIM) {
    const rows = await cached(`${cls}_${off}`, pageQ(cls, off, LIM));
    for (const r of rows) {
      const q = id(r.item.value);
      let it = items.get(q);
      if (!it) { it = { id: q, kind, start: null, end: null, coord: null, partOf: [], image: null, en: null, tr: null, enTitle: null, trTitle: null, participants: [] }; items.set(q, it); }
      if (kind === 'war') it.kind = 'war';
      const s = yr(r.date?.value) ?? yr(r.start?.value);
      if (s != null) it.start = it.start == null ? s : Math.min(it.start, s);
      const e = yr(r.end?.value) ?? yr(r.date?.value);
      if (e != null) it.end = it.end == null ? e : Math.max(it.end, e);
      it.coord ||= pc(r.coord?.value) || pc(r.locCoord?.value);
      if (r.partOf) { const p = id(r.partOf.value); if (!it.partOf.includes(p)) it.partOf.push(p); }
      it.image ||= r.image?.value || null;
      it.en ||= r.enLabel?.value || null; it.tr ||= r.trLabel?.value || null;
      it.enTitle ||= r.enTitle?.value || null; it.trTitle ||= r.trTitle?.value || null;
    }
    console.log(`${cls} ${off}: ${rows.length} satır — toplam ${items.size}`);
    if (!rows.length) break;
  }
}

// Katılımcılar (P710): ilk aşamada bulunan kimliklerle, 250'lik VALUES gruplarıyla (sıralama/sayfalama yok → hafif sorgu)
const parts = new Map();
const allIds = [...items.keys()];
for (let i = 0; i < allIds.length; i += 250) {
  const rows = await cached(`p710v_${i}`, `SELECT ?item ?p WHERE { VALUES ?item { ${allIds.slice(i, i + 250).map(x => 'wd:' + x).join(' ')} } ?item wdt:P710 ?p . }`);
  for (const r of rows) { const q = id(r.item.value); if (!parts.has(q)) parts.set(q, new Set()); parts.get(q).add(id(r.p.value)); }
  if (i % 5000 === 0) console.log(`katılımcılar: ${Math.min(i + 250, allIds.length)}/${allIds.length}`);
}
// Kazanan (P1346)
const winners = new Map();
for (let i = 0; i < allIds.length; i += 250) {
  const rows = await cached(`p1346v_${i}`, `SELECT ?item ?w WHERE { VALUES ?item { ${allIds.slice(i, i + 250).map(x => 'wd:' + x).join(' ')} } ?item wdt:P1346 ?w . }`);
  for (const r of rows) { const q = id(r.item.value); if (!winners.has(q)) winners.set(q, new Set()); winners.get(q).add(id(r.w.value)); }
  if (i % 5000 === 0) console.log(`kazananlar: ${Math.min(i + 250, allIds.length)}/${allIds.length}`);
}
const pids = [...new Set([...[...parts.values()].flatMap(s => [...s]), ...[...winners.values()].flatMap(s => [...s])])];
const plabels = {};
for (let i = 0; i < pids.length; i += 300) {
  const rows = await cached(`plabels2_${i}`, `SELECT ?p ?en ?tr WHERE { VALUES ?p { ${pids.slice(i, i + 300).map(x => 'wd:' + x).join(' ')} } OPTIONAL { ?p rdfs:label ?en FILTER(LANG(?en)="en") } OPTIONAL { ?p rdfs:label ?tr FILTER(LANG(?tr)="tr") } }`);
  for (const r of rows) plabels[id(r.p.value)] = { en: r.en?.value || null, tr: r.tr?.value || null };
}
for (const it of items.values()) {
  it.participants = [...(parts.get(it.id) || [])].map(p => ({ id: p, ...(plabels[p] || { en: null, tr: null }) }));
  it.winners = [...(winners.get(it.id) || [])].map(p => ({ id: p, ...(plabels[p] || { en: null, tr: null }) }));
}

fs.writeFileSync(`${OUT_DIR}/conflicts.json`, JSON.stringify([...items.values()]));
console.log(`Çatışmalar: ${items.size} kayıt → ${OUT_DIR}/conflicts.json`);

// Cliopatria devletlerinin TR/EN adları
const polFile = 'public/data/polities.json';
if (fs.existsSync(polFile)) {
  const qids = [...new Set(JSON.parse(fs.readFileSync(polFile, 'utf8')).flatMap(p => p.w))].filter(q => /^Q\d+$/.test(q));
  const labels = {};
  for (let i = 0; i < qids.length; i += 250) {
    const rows = await cached(`polity_labels_${i}`, `SELECT ?item ?tr ?en WHERE { VALUES ?item { ${qids.slice(i, i + 250).map(q => 'wd:' + q).join(' ')} } OPTIONAL { ?item rdfs:label ?tr FILTER(LANG(?tr)="tr") } OPTIONAL { ?item rdfs:label ?en FILTER(LANG(?en)="en") } }`);
    for (const r of rows) labels[id(r.item.value)] = { tr: r.tr?.value || '', en: r.en?.value || '' };
  }
  fs.writeFileSync(`${OUT_DIR}/polity-labels.json`, JSON.stringify(labels));
  console.log(`Devlet adları: ${Object.keys(labels).length} → ${OUT_DIR}/polity-labels.json`);
}
console.log('Sıradaki adım: npm run data');
