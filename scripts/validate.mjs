// Çekirdek veriyi denetler: bilinmeyen devlet adı, eksik yer, tarih/ok tutarlılığı.
// Kullanım: node scripts/validate.mjs   (hata varsa çıkış kodu 1)
import fs from 'node:fs';
import { PL } from '../data-src/curated/places.mjs';
import { ANCIENT_MEDIEVAL } from '../data-src/curated/ancient-medieval.mjs';
import { MODERN_WARS } from '../data-src/curated/modern-wars.mjs';
import { MODERN_OVERLAY } from '../data-src/curated/modern-overlay.mjs';
import { POLITY_GROUPS, POLITY_TR } from '../data-src/polity-groups.mjs';
import { OUTCOMES } from '../data-src/curated/outcomes.mjs';

const polities = new Set(JSON.parse(fs.readFileSync('public/data/polities.json', 'utf8')).map(p => p.n));
const errors = [], warns = [];
const place = (id, x) => { if (typeof x === 'string' && !PL[x]) errors.push(`${id}: bilinmeyen yer "${x}"`); if (Array.isArray(x) && (Math.abs(x[0]) > 360 || Math.abs(x[1]) > 90)) errors.push(`${id}: geçersiz koordinat ${x}`); };
const pol = (id, n) => { if (!polities.has(n)) errors.push(`${id}: Cliopatria'da olmayan devlet "${n}"`); };
const ids = new Set();

for (const w of [...ANCIENT_MEDIEVAL, ...MODERN_WARS]) {
  if (ids.has(w.id)) errors.push(`yinelenen id ${w.id}`); ids.add(w.id);
  if (w.e < w.s) errors.push(`${w.id}: bitiş < başlangıç`);
  place(w.id, w.at);
  [...w.A.slice(1), ...w.B.slice(1)].forEach(n => pol(w.id, n));
  for (const k of w.k) {
    const [y0, y1] = Array.isArray(k[0]) ? k[0] : [k[0], k[0]];
    if (y0 < w.s || y1 > w.e) warns.push(`${w.id}: ok yılı ${y0} savaş aralığının dışında`);
    place(w.id, k[1]); place(w.id, k[2]);
    if (k[3] !== 0 && k[3] !== 1) errors.push(`${w.id}: ok tarafı 0/1 olmalı`);
  }
}
const proto = (await import('../data-src/curated/prototype-wars.mjs')).WARS;
const protoById = new Map(proto.map(w => [w.id, w]));
for (const o of MODERN_OVERLAY) {
  const w = protoById.get(o.id);
  if (!w) { errors.push(`overlay: prototipte olmayan id ${o.id}`); continue; }
  if (ids.has(o.id)) errors.push(`yinelenen id ${o.id}`); ids.add(o.id);
  [...o.p0, ...o.p1].forEach(n => pol(o.id, n));
  for (const k of o.k) {
    if (k[0] < w.startYear || k[0] > w.endYear) warns.push(`${o.id}: ok yılı ${k[0]} savaş aralığının dışında`);
    place(o.id, k[1]); place(o.id, k[2]);
  }
}
for (const g of POLITY_GROUPS) for (const m of g.members) if (!polities.has(m)) warns.push(`grup ${g.id}: "${m}" Cliopatria'da yok`);
for (const n of Object.keys(POLITY_TR)) if (!polities.has(n)) warns.push(`POLITY_TR: "${n}" Cliopatria'da yok`);

for (const id of ids) if (!OUTCOMES[id]) warns.push(`${id}: sonuç (kazanan) yazılmamış`);
for (const [id, o] of Object.entries(OUTCOMES)) { if (!ids.has(id)) errors.push(`sonuç: bilinmeyen savaş ${id}`); if (![0, 1, 'd', 'o'].includes(o[0])) errors.push(`${id}: kazanan 0/1/'d'/'o' olmalı`); }
warns.forEach(w => console.warn('uyarı:', w));
errors.forEach(e => console.error('HATA:', e));
console.log(`${ids.size} çekirdek çatışma denetlendi — ${errors.length} hata, ${warns.length} uyarı`);
process.exit(errors.length ? 1 : 0);
