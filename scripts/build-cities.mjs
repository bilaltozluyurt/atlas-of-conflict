// data-src/cities.mjs → public/data/cities.json (dönemlere göre şehir adları)
import fs from 'node:fs';
import { CITIES } from '../data-src/cities.mjs';

const ids = new Set();
for (const c of CITIES) {
  if (ids.has(c.id)) throw new Error(`yinelenen şehir ${c.id}`);
  ids.add(c.id);
  for (let i = 1; i < c.names.length; i++) if (c.names[i][0] <= c.names[i - 1][0]) throw new Error(`${c.id}: ad dönemleri sıralı değil`);
  if (c.names[0][0] !== c.from) console.warn(`uyarı: ${c.id} ilk ad yılı kuruluşla aynı değil`);
}
fs.writeFileSync('public/data/cities.json', JSON.stringify(CITIES.map(c => ({ i: c.id, r: c.rank, p: c.ll, f: c.from, t: c.to ?? 9999, n: c.names }))));
console.log(`şehir: ${CITIES.length}`);
