// Çekirdek ↔ mod sözleşmesi.
// Yeni bir mod (ör. Diller) eklemek için: src/modes/<ad>/index.ts içinde Mode arayüzünü uygula,
// src/main.ts içinde registerMode(...) ile kaydet. Çekirdeğe dokunmak gerekmez.

import type { Map as MLMap } from 'maplibre-gl';
import type { Store } from './store';
import type { Borders } from './borders';
import type { Cities } from './cities';

export type Lang = 'tr' | 'en';
export type I18nText = { tr: string; en: string };

/** Sol panelde seçilen devlet (tek devlet ya da grup) */
export interface PolityFocus {
  id: string;
  label: I18nText;
  members: string[]; // Cliopatria adları
}

export interface AppState {
  year: number;
  eraId: string;
  window: [number, number]; // zaman çizelgesinde görünen aralık
  lang: Lang;
  modeId: string;
  projection: 'mercator' | 'globe';
  playing: boolean;
  speed: number; // yıl/saniye
  focus: PolityFocus[];
  showBorders: boolean;
  showModern: boolean;
  showLabels: boolean;
  showCities: boolean;
  leftOpen: boolean;
  rightOpen: boolean;
}

export interface HudItem { value: string; label: string }

export interface AppContext {
  map: MLMap;
  store: Store<AppState>;
  borders: Borders;
  cities: Cities;
  t: (key: string, vars?: Record<string, string | number>) => string;
  /** Dile göre metin seçer ({tr,en} ya da düz metin) */
  tx: (v: Partial<I18nText> | string | undefined | null) => string;
  formatYear: (y: number) => string;
  /** Zaman çizelgesi histogramı / HUD tekrar çizilsin */
  refreshChrome: () => void;
  goToYear: (y: number, opts?: { era?: boolean }) => void;
  flyTo: (center: [number, number], zoom?: number) => void;
  fetchJSON: <T = unknown>(url: string) => Promise<T>;
  /** Başka bir moda geç ve ona yük gönder (ör. { select: 'world-war-2' } ya da { polity: 'Ottoman Empire' }) */
  switchMode: (id: string, payload?: Record<string, unknown>) => void;
}

export interface Mode {
  id: string;
  label: I18nText;
  icon: string; // svg
  /** Henüz hazır değilse true → mod seçicide "Yakında" */
  disabled?: boolean;
  init(ctx: AppContext): Promise<void>;
  activate(): void;
  deactivate(): void;
  /** Yıl veya filtre değiştiğinde */
  update(year: number): void;
  renderLeft(el: HTMLElement): void;
  renderRight(el: HTMLElement): void;
  /** Zaman çizelgesi histogramı için yıl → yoğunluk */
  density(): Map<number, number>;
  hud(year: number): HudItem[];
  /** Haritada gösterilecek lejant (HTML) */
  legend(): string;
  /** Başka bir moddan gelen yönlendirme */
  receive?(payload: Record<string, unknown>): void;
}
