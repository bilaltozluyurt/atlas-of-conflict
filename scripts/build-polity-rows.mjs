// Devlet zaman çizelgesi: her Cliopatria devletinin dönemleri ve toprak büyüklüğü (Devletler modu için)
// Girdi: public/data/borders/*.json  →  Çıktı: public/data/polity-rows.json
import fs from 'node:fs';
import { POLITY_TR } from '../data-src/polity-groups.mjs';

const LBL = 'data-src/wikidata/polity-labels.json';
const wdLabels = fs.existsSync(LBL) ? JSON.parse(fs.readFileSync(LBL, 'utf8')) : {};
const meta = new Map(JSON.parse(fs.readFileSync('public/data/polities.json', 'utf8')).map(p => [p.n, p]));
const idx = JSON.parse(fs.readFileSync('public/data/borders/index.json', 'utf8'));
const byName = new Map();
const seen = new Set();
for (const b of idx) {
  const ch = JSON.parse(fs.readFileSync(`public/data/borders/${b.file}`, 'utf8'));
  for (const f of ch.polygons.features) {
    const p = f.properties, key = `${p.n}|${p.f}`;
    if (seen.has(key)) continue;
    seen.add(key);
    if (!byName.has(p.n)) byName.set(p.n, { n: p.n, c: p.c, r: [] });
    byName.get(p.n).r.push([p.f, p.t, p.a]);
  }
}
const out = [...byName.values()].map(x => {
  const m = meta.get(x.n) || {};
  x.r.sort((a, b) => a[0] - b[0]);
  return { n: x.n, tr: POLITY_TR[x.n] || (m.w || []).map(q => wdLabels[q]?.tr).find(Boolean) || '', wp: m.wp || '', c: x.c, r: x.r };
});
fs.writeFileSync('public/data/polity-rows.json', JSON.stringify(out));
console.log(`devlet zaman çizelgesi: ${out.length} devlet, ${seen.size} dönem`);
