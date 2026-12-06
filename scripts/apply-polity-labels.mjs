// Wikidata'dan gelen Türkçe devlet adlarını mevcut sınır parçalarına işler (ham Cliopatria gerekmez).
// Kullanım: node scripts/apply-polity-labels.mjs   (fetch-wikidata.mjs sonrası; npm run data içinde çalışır)
import fs from 'node:fs';
import { POLITY_TR } from '../data-src/polity-groups.mjs';

const LBL = 'data-src/wikidata/polity-labels.json';
if (!fs.existsSync(LBL)) { console.log('polity-labels.json yok, atlandı.'); process.exit(0); }
const labels = JSON.parse(fs.readFileSync(LBL, 'utf8'));
const idx = JSON.parse(fs.readFileSync('public/data/borders/index.json', 'utf8'));
let n = 0;
for (const b of idx) {
  const f = `public/data/borders/${b.file}`;
  const ch = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const feat of [...ch.polygons.features, ...ch.labels.features]) {
    const p = feat.properties;
    const tr = POLITY_TR[p.n] || labels[p.w]?.tr || '';
    if (tr && tr !== p.tr) { p.tr = tr; n++; }
  }
  fs.writeFileSync(f, JSON.stringify(ch));
}
console.log(`${n} etiket güncellendi.`);
