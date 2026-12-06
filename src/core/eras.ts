import type { I18nText } from './types';

export interface Era {
  id: string;
  name: I18nText;
  from: number;
  to: number;
  start: number; // çağ seçildiğinde gidilecek yıl
}

export const MIN_YEAR = -3000;
export const MAX_YEAR = 2026;

export const ERAS: Era[] = [
  { id: 'bronze', name: { tr: 'Tunç Çağı', en: 'Bronze Age' }, from: -3000, to: -1200, start: -1274 },
  { id: 'classical', name: { tr: 'Klasik Antikçağ', en: 'Classical Antiquity' }, from: -1200, to: 500, start: -480 },
  { id: 'medieval', name: { tr: 'Orta Çağ', en: 'Middle Ages' }, from: 500, to: 1500, start: 1071 },
  { id: 'early-modern', name: { tr: 'Erken Modern', en: 'Early Modern' }, from: 1500, to: 1800, start: 1683 },
  { id: 'long-19th', name: { tr: 'Uzun 19. Yüzyıl', en: 'Long 19th Century' }, from: 1800, to: 1914, start: 1812 },
  { id: 'world-wars', name: { tr: 'Dünya Savaşları', en: 'World Wars' }, from: 1914, to: 1945, start: 1942 },
  { id: 'cold-war', name: { tr: 'Soğuk Savaş', en: 'Cold War' }, from: 1945, to: 1991, start: 1968 },
  { id: 'contemporary', name: { tr: 'Günümüz', en: 'Contemporary' }, from: 1991, to: 2026, start: 2022 },
];

export const eraOf = (y: number): Era => ERAS.find(e => y >= e.from && y < e.to) ?? ERAS[ERAS.length - 1];
