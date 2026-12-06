import type { I18nText, Lang } from './types';

const DICT: Record<string, I18nText> = {
  'app.title': { tr: 'Çatışmalar Atlası', en: 'Atlas of Conflict' },
  'app.subtitle': { tr: 'MÖ 2700 – 2026 · Dünya savaşları ve sınırlar', en: '2700 BCE – 2026 · Wars & borders of the world' },
  'mode.soon': { tr: 'Yakında', en: 'Soon' },
  'hud.year': { tr: 'YIL', en: 'YEAR' },
  'tl.play': { tr: 'Oynat', en: 'Play' },
  'tl.pause': { tr: 'Duraklat', en: 'Pause' },
  'tl.speed': { tr: 'hız', en: 'speed' },
  'tl.zoomIn': { tr: 'Yakınlaştır', en: 'Zoom in' },
  'tl.zoomOut': { tr: 'Uzaklaştır', en: 'Zoom out' },
  'tl.hint': { tr: '← → adım · Boşluk oynat · tekerlek: zaman yakınlaştır · alt şeridi sürükle: kaydır', en: '← → step · Space play · wheel: zoom time · drag lower strip: pan' },
  'map.globe': { tr: 'Küre görünümü', en: 'Globe view' },
  'map.flat': { tr: 'Düz harita', en: 'Flat map' },
  'map.reset': { tr: 'Görünümü sıfırla', en: 'Reset view' },
  'layers.title': { tr: 'Katmanlar', en: 'Layers' },
  'layers.borders': { tr: 'Dönemin sınırları', en: 'Period borders' },
  'layers.modern': { tr: 'Günümüz sınırları', en: 'Modern borders' },
  'layers.labels': { tr: 'Devlet adları', en: 'Polity names' },
  'layers.cities': { tr: 'Şehirler (dönemin adıyla)', en: 'Cities (period names)' },
  'era.bce': { tr: 'MÖ', en: 'BCE' },
  'era.ce': { tr: 'MS', en: 'CE' },
  'panel.left': { tr: 'Arama ve filtre paneli', en: 'Search & filter panel' },
  'panel.right': { tr: 'Çatışma paneli', en: 'Conflict panel' },
  'attrib': { tr: 'Sınırlar: Cliopatria (Seshat, CC BY 4.0) · Çatışmalar: Wikidata, UCDP (CC BY 4.0) · Kıyı/ülke: Natural Earth · Metin ve görseller: Wikipedia / Wikimedia Commons', en: 'Borders: Cliopatria (Seshat, CC BY 4.0) · Conflicts: Wikidata, UCDP (CC BY 4.0) · Coast/countries: Natural Earth · Text & images: Wikipedia / Wikimedia Commons' },
};

export function translate(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  let s = DICT[key]?.[lang] ?? key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

/** Modların kendi sözlüklerini eklemesi için */
export function extendDict(entries: Record<string, I18nText>): void { Object.assign(DICT, entries); }

export function formatYear(lang: Lang, y: number): string {
  if (y < 0) return `${translate(lang, 'era.bce')} ${Math.abs(y)}`;
  if (y < 1000) return `${translate(lang, 'era.ce')} ${y}`;
  return String(y);
}
