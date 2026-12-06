import { v } from './version';
// Tarihi şehirler: seçili yılda var olan şehirleri o dönemdeki adlarıyla gösterir (ör. Byzantion → Konstantinopolis → İstanbul).
// Çekirdek katman: bütün modlar paylaşır.
import type { Map as MLMap, GeoJSONSource } from 'maplibre-gl';
import type { Lang } from './types';

interface City { i: string; r: number; p: [number, number]; f: number; t: number; n: [number, string, string][] }

export class Cities {
  private list: City[] = [];
  private sig = '';
  private year = 0;
  private lang: Lang = 'tr';

  constructor(private map: MLMap, private base: string) {}

  async init(): Promise<void> {
    this.list = await fetch(v(`${this.base}data/cities.json`)).then(r => r.json());
    const m = this.map;
    m.addSource('cities', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    const minZoom = ['match', ['get', 'r'], 1, 1.4, 2, 2.8, 4.2] as never;
    m.addLayer({ id: 'cities-dot', type: 'circle', source: 'cities', filter: ['>=', ['zoom'], minZoom] as never, paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, ['match', ['get', 'r'], 1, 2.6, 2], 6, ['match', ['get', 'r'], 1, 4.5, 3.5]] as never,
      'circle-color': '#e8dcc4', 'circle-stroke-color': 'rgba(7,11,18,0.9)', 'circle-stroke-width': 1.2, 'circle-opacity': 0.9,
    } });
    m.addLayer({ id: 'cities-label', type: 'symbol', source: 'cities', filter: ['>=', ['zoom'], minZoom] as never, layout: {
      'text-field': ['get', 'name'], 'text-font': ['Noto Sans Regular'],
      'text-size': ['interpolate', ['linear'], ['zoom'], 1, ['match', ['get', 'r'], 1, 11, 10], 6, ['match', ['get', 'r'], 1, 14, 2, 12.5, 11.5]] as never,
      'text-variable-anchor': ['left', 'right', 'top', 'bottom'], 'text-radial-offset': 0.55, 'text-justify': 'auto',
      'symbol-sort-key': ['get', 'r'], 'text-max-width': 9, 'text-padding': 3,
    }, paint: { 'text-color': '#efe4cf', 'text-halo-color': 'rgba(7,11,18,0.9)', 'text-halo-width': 1.4 } });
  }

  setVisible(v: boolean): void {
    for (const id of ['cities-dot', 'cities-label']) this.map.setLayoutProperty(id, 'visibility', v ? 'visible' : 'none');
  }

  update(year: number, lang: Lang): void {
    this.year = year; this.lang = lang;
    const feats: GeoJSON.Feature[] = [];
    for (const c of this.list) {
      if (c.f > year || c.t < year) continue;
      let cur: [number, string, string] | null = null;
      for (const n of c.n) if (n[0] <= year) cur = n;
      const name = cur ? (lang === 'tr' ? cur[1] : cur[2]) : '';
      if (!name) continue;
      feats.push({ type: 'Feature', properties: { r: c.r, name, id: c.i }, geometry: { type: 'Point', coordinates: c.p } });
    }
    const sig = lang + feats.map(f => f.properties!.id + f.properties!.name).join('|');
    if (sig === this.sig) return;
    this.sig = sig;
    (this.map.getSource('cities') as GeoJSONSource).setData({ type: 'FeatureCollection', features: feats });
  }

  /** Şehir adı (kartlarda vb. kullanmak için) */
  nameAt(id: string): string | null {
    const c = this.list.find(x => x.i === id);
    if (!c) return null;
    let cur: [number, string, string] | null = null;
    for (const n of c.n) if (n[0] <= this.year) cur = n;
    return cur ? (this.lang === 'tr' ? cur[1] : cur[2]) : null;
  }
}
