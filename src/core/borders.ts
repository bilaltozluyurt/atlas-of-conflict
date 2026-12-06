import { v } from './version';
// Tarihi sınırlar (Cliopatria): yıla göre parça yükler, o yıl aktif devletleri kesik çizgiyle çizer,
// seçili devletleri (odak) vurgular. Her mod bu katmanı paylaşır.
import type { Map as MLMap, GeoJSONSource, FilterSpecification } from 'maplibre-gl';
import type { Lang } from './types';

interface ChunkIdx { from: number; to: number; file: string; count: number }
interface Props { n: string; f: number; t: number; w: string; c: number; a: number; tr: string; ln: string }
type F = GeoJSON.Feature<GeoJSON.Geometry, Props>;
interface Chunk { polygons: GeoJSON.FeatureCollection<GeoJSON.Geometry, Props>; labels: GeoJSON.FeatureCollection<GeoJSON.Point, Props> }

export const POLITY_PALETTE = ['#c9a66b', '#8fa7c9', '#b98b73', '#7fa39a', '#a493c2', '#c4b38a', '#6f8fb8', '#b07f8c', '#8fb38a', '#c2956b', '#7d9cb0', '#a8a079'];
const paletteExpr = ['match', ['get', 'c'], ...POLITY_PALETTE.flatMap((c, i) => [i, c]), '#9aa'] as unknown as string;

export class Borders {
  private index: ChunkIdx[] = [];
  private cache = new Map<string, Promise<Chunk>>();
  private current: Chunk | null = null;
  private currentFile = '';
  private signature: string | null = null;
  private year = 0;
  private focus = new Set<string>();
  private changed = new Set<string>();
  private emphasis = false;
  private reqId = 0;
  /** O yıl haritada olan devletler (adlar) */
  active: Props[] = [];
  onActiveChange: (() => void) | null = null;

  constructor(private map: MLMap, private base: string) {}

  async init(): Promise<void> {
    this.index = await fetch(v(`${this.base}data/borders/index.json`)).then(r => r.json());
    const m = this.map;
    const empty: GeoJSON.FeatureCollection = { type: 'FeatureCollection', features: [] };
    m.addSource('hist', { type: 'geojson', data: empty, tolerance: 0.5 });
    m.addSource('hist-labels', { type: 'geojson', data: empty });
    const before = 'coast';
    m.addLayer({ id: 'hist-fill', type: 'fill', source: 'hist', paint: {
      'fill-color': paletteExpr,
      'fill-opacity': ['case', ['boolean', ['get', 'foc'], false], 0.5, ['boolean', ['get', 'chg'], false], 0.42, ['boolean', ['get', 'dim'], false], 0.05, ['==', ['global-state', 'emph'], true], 0.3, 0.15],
    } }, before);
    m.addLayer({ id: 'hist-line', type: 'line', source: 'hist', layout: { 'line-join': 'round' }, paint: {
      'line-color': ['case', ['boolean', ['get', 'foc'], false], '#f4d29a', paletteExpr],
      'line-opacity': ['case', ['boolean', ['get', 'dim'], false], 0.3, ['==', ['global-state', 'emph'], true], 1, 0.85],
      'line-width': ['interpolate', ['linear'], ['zoom'], 1, ['case', ['boolean', ['get', 'foc'], false], 1.6, 0.8], 6, ['case', ['boolean', ['get', 'foc'], false], 3, 1.6]],
      'line-dasharray': [3, 2],
    } });
    // Önceki yılın sınırı (Devletler modu: kazanılan/kaybedilen toprak görünsün)
    m.addSource('hist-ghost', { type: 'geojson', data: empty, tolerance: 0.5 });
    m.addLayer({ id: 'hist-chg', type: 'line', source: 'hist', filter: ['boolean', ['get', 'chg'], false], layout: { 'line-join': 'round' }, paint: {
      'line-color': '#ffd27a', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 2, 6, 4] as never, 'line-opacity': 0.95, 'line-blur': 0.5,
    } });
    m.addLayer({ id: 'hist-ghost', type: 'line', source: 'hist-ghost', layout: { 'line-join': 'round' }, paint: {
      'line-color': '#ffffff', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1, 6, 2] as never, 'line-opacity': 0.75, 'line-dasharray': [1, 1.5],
    } });
    m.addLayer({ id: 'hist-labels', type: 'symbol', source: 'hist-labels', layout: {
      // Büyük harf dönüşümü burada değil, apply() içinde arayüz diline göre yapılır
      // (kütüphanenin text-transform'u cihaz dilini kullanır: Türkçe telefonda "REPUBLİC" çıkıyordu)
      'text-field': ['get', 'U'],
      'text-font': ['Noto Sans Medium'],
      'text-size': ['interpolate', ['linear'], ['zoom'], 1, ['interpolate', ['linear'], ['get', 'a'], 20000, 8, 500000, 10, 4000000, 13], 6, ['interpolate', ['linear'], ['get', 'a'], 20000, 12, 4000000, 18]],
      'text-letter-spacing': 0.08,
      'text-max-width': 8,
      'symbol-sort-key': ['-', 0, ['get', 'a']],
      'text-padding': 4,
    }, paint: {
      'text-color': ['case', ['boolean', ['get', 'foc'], false], '#f8e2b8', 'rgba(226,214,190,0.62)'],
      'text-halo-color': 'rgba(7,11,18,0.85)',
      'text-halo-width': 1.2,
    }, filter: ['>=', ['zoom'], ['interpolate', ['linear'], ['get', 'a'], 8000, 4.2, 60000, 3, 400000, 1.8, 2000000, 0.6]] as FilterSpecification });
  }

  private lang: Lang = 'tr';
  setLang(lang: Lang): void { this.lang = lang; this.map.setGlobalStateProperty('lang', lang); this.signature = null; this.apply(); }

  /** Devletler modu: sınırlar daha belirgin */
  setEmphasis(on: boolean): void {
    this.emphasis = on;
    this.map.setGlobalStateProperty('emph', on);
    this.map.setPaintProperty('hist-labels', 'text-color', on ? ['case', ['boolean', ['get', 'foc'], false], '#fff1cf', 'rgba(240,228,204,0.9)'] : ['case', ['boolean', ['get', 'foc'], false], '#f8e2b8', 'rgba(226,214,190,0.62)']);
  }

  /** O yıl sınırı değişen devletler (vurgulu kenar) */
  setChanged(names: string[]): void { this.changed = new Set(names); this.signature = null; this.apply(); }

  /** Önceki dönemin sınırları (hayalet çizgi) */
  setGhost(features: GeoJSON.Feature[]): void {
    (this.map.getSource('hist-ghost') as GeoJSONSource).setData({ type: 'FeatureCollection', features });
  }

  /** Belirli bir yılda aktif poligonlar (parçayı gerekirse yükler) */
  async featuresAt(year: number): Promise<F[]> {
    const last = [...this.index].reverse().find(c => c.count > 0);
    if (last) year = Math.min(year, last.to);
    const idx = this.index.find(c => year >= c.from && year <= c.to);
    if (!idx) return [];
    const ch = await this.load(idx.file);
    return ch.polygons.features.filter(f => f.properties.f <= year && f.properties.t >= year);
  }

  setVisible(borders: boolean, labels: boolean): void {
    for (const id of ['hist-fill', 'hist-line', 'hist-chg', 'hist-ghost']) this.map.setLayoutProperty(id, 'visibility', borders ? 'visible' : 'none');
    this.map.setLayoutProperty('hist-labels', 'visibility', borders && labels ? 'visible' : 'none');
  }

  setFocus(members: string[]): void {
    this.focus = new Set(members);
    this.signature = null;
    this.apply();
  }

  /** Bir devletin en geniş olduğu yılın poligon sınırı (haritayı oraya götürmek için) */
  boundsOf(names: string[]): [number, number, number, number] | null {
    if (!this.current) return null;
    let b: [number, number, number, number] | null = null;
    for (const f of this.current.polygons.features) {
      if (!names.includes(f.properties.n) || f.properties.f > this.year || f.properties.t < this.year) continue;
      const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : (f.geometry as GeoJSON.MultiPolygon).coordinates;
      for (const p of polys) for (const [x, y] of p[0]) {
        if (!b) b = [x, y, x, y];
        else { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); }
      }
    }
    return b;
  }

  private load(file: string): Promise<Chunk> {
    if (!this.cache.has(file)) {
      const p = fetch(v(`${this.base}data/borders/${file}`)).then(r => r.json() as Promise<Chunk>);
      p.catch(() => this.cache.delete(file));
      this.cache.set(file, p);
      if (this.cache.size > 8) this.cache.delete(this.cache.keys().next().value as string);
    }
    return this.cache.get(file)!;
  }

  async setYear(year: number): Promise<void> {
    // Cliopatria 2024'te biter: sonrası için son bilinen sınırlar gösterilir
    const last = [...this.index].reverse().find(c => c.count > 0);
    if (last) year = Math.min(year, last.to);
    this.year = year;
    const i = this.index.findIndex(c => year >= c.from && year <= c.to);
    const idx = this.index[i] ?? this.index[this.index.length - 1];
    if (!idx) return;
    const id = ++this.reqId;
    if (idx.file !== this.currentFile) {
      const chunk = await this.load(idx.file);
      if (id !== this.reqId) return;
      this.current = chunk;
      this.currentFile = idx.file;
      this.signature = null;
      // komşu parçaları önceden yükle
      for (const n of [this.index[i + 1], this.index[i - 1]]) if (n) void this.load(n.file);
    }
    this.apply();
  }

  private apply(): void {
    if (!this.current) return;
    const y = this.year;
    const act = this.current.polygons.features.filter(f => f.properties.f <= y && f.properties.t >= y);
    const sig = act.map(f => f.properties.n + f.properties.f).join('|');
    if (sig === this.signature) return;
    this.signature = sig;
    const hasFocus = this.focus.size > 0;
    const decorate = (f: F): F => ({ ...f, properties: { ...f.properties, foc: this.focus.has(f.properties.n), chg: this.changed.has(f.properties.n), dim: hasFocus && !this.focus.has(f.properties.n) } as Props });
    (this.map.getSource('hist') as GeoJSONSource).setData({ type: 'FeatureCollection', features: act.map(decorate) });
    const lab = this.current.labels.features.filter(f => f.properties.f <= y && f.properties.t >= y);
    const upper = (p: Props) => (this.lang === 'tr' && p.tr ? p.tr.toLocaleUpperCase('tr') : p.ln.toLocaleUpperCase('en'));
    (this.map.getSource('hist-labels') as GeoJSONSource).setData({ type: 'FeatureCollection', features: lab.map(f => { const d = decorate(f as F); (d.properties as Props & { U: string }).U = upper(f.properties); return d; }) });
    this.active = act.map(f => f.properties);
    this.onActiveChange?.();
  }
}
