// Wikidata kayıtları için elle düzeltmeler. Wikidata yeniden çekilse de korunur.
// Anahtar: Wikidata kimliği (Q…). Alanlar (hepsi isteğe bağlı):
//   hide: true            → kaydı tamamen gizle
//   start, end            → yıl (MÖ için negatif; MÖ 510 = -510)
//   coord: [boylam, enlem] → konum
//   en, tr                → ad
//   wikiEn, wikiTr        → Wikipedia başlığı
//   partOf: 'Q…' | null   → bağlı olduğu savaş (null = bağı kopar)
//   note                  → neden düzeltildiği (yalnızca belge amaçlı)
export const OVERRIDES = {
  // Örnek:
  // Q55832269: { note: 'Sybaris–Kroton muharebesi (MÖ 510); Nika Ayaklanması ile karıştırılmamalı', tr: 'Nika Muharebesi (Sybaris–Kroton)' },
  Q55832269: { tr: 'Nika Muharebesi (Sybaris–Kroton)', note: 'MÖ 510, Güney İtalya. MS 532 Nika Ayaklanması ile ilgisi yok.' },
};
