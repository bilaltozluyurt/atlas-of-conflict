// Çatışma modu: savaş halkaları, yıla göre saldırı okları, muharebe noktaları, filtreler ve kartlar.
import * as maplibregl from 'maplibre-gl';
import type { GeoJSONSource, MapLayerMouseEvent } from 'maplibre-gl';
import type { AppContext, HudItem, Mode, PolityFocus } from '../../core/types';
import { extendDict } from '../../core/i18n';
import { arc, bearing, circle, midpoint, trimEnd } from './geo';
import { wikiSummary, commonsThumb, wikidataInfo } from './wiki';
import { reportUrl } from '../../core/config';

type LL = [number, number];
type Strike = [number, number, LL, LL, number, string]; // y0, y1, from, to, side, label
interface Side { n: string; p: string[] }
export interface Conflict {
  id: string; qid?: string; n: { en: string; tr: string }; s: number; e: number; ty: string; kind: string; reg: string;
  at: LL; r: number; att: number; ongoing?: boolean; sides: Side[]; wiki: { en?: string; tr?: string }; img?: string;
  cas?: string; sum?: string; ev?: [number, string][]; cur: 0 | 1; note?: string; pol: string[]; k: Strike[];
  h: LL[][]; // cephe alanları (gerçek muharebe yerlerinin tamponlanmış dışbükey örtüleri)
  ys?: number[]; src?: string; ucdp?: string; dead?: number; int?: number; // UCDP alanları
  out?: { w?: 0 | 1 | 'd' | 'o'; tr?: string; en?: string; names?: { en: string; tr: string }[] }; // sonuç / kazanan
}
interface UcdpCell { k: 'u'; c: string; y0: number; y1: number; at: LL; d: number; n: number; a: string; b: string; w: string }
interface Battle {
  k: 'b'; id: string; c: string | null; y0: number; y1: number; at: LL; n: { en: string; tr: string };
  wiki: { en?: string; tr?: string }; img?: string; p: string[]; f?: LL; att?: string; def?: string;
  win?: { en: string; tr: string }[];
}
interface SearchItem { id: string; tr: string; en: string; aka: string[]; m: string[]; f?: number; t?: number; sub?: number; c: number }

const TYPES: Record<string, { tr: string; en: string; color: string }> = {
  global: { tr: 'Küresel', en: 'Global', color: '#fb7185' },
  interstate: { tr: 'Devletlerarası', en: 'Interstate', color: '#ef4444' },
  civil: { tr: 'İç savaş', en: 'Civil', color: '#f59e0b' },
  colonial: { tr: 'Sömürge / Bağımsızlık', en: 'Colonial', color: '#a855f7' },
};
const ATTACK = '#ff6b3d';
const COUNTER = '#5cc8ff';
const GUESS = '#f3b37a';

extendDict({
  'cf.mode': { tr: 'Çatışmalar', en: 'Conflicts' },
  'cf.search': { tr: 'Savaş ya da devlet ara… (ör. Bizans)', en: 'Search a war or polity… (e.g. Byzantine)' },
  'cf.polities': { tr: 'Devletler', en: 'Polities' },
  'cf.wars': { tr: 'Savaşlar', en: 'Wars' },
  'cf.noResult': { tr: 'Sonuç yok', en: 'No results' },
  'cf.focus': { tr: 'Odaktaki devlet', en: 'Focused polity' },
  'cf.history': { tr: 'Askeri tarih · {n} çatışma', en: 'Military history · {n} conflicts' },
  'cf.historyEmpty': { tr: 'Bu devlet için kayıtlı çatışma yok. Wikidata verisi eklendiğinde liste genişler.', en: 'No conflicts recorded yet. The list grows once Wikidata is imported.' },
  'cf.types': { tr: 'Çatışma türü', en: 'Conflict type' },
  'cf.all': { tr: 'Tümü', en: 'All' },
  'cf.region': { tr: 'Bölge', en: 'Region' },
  'cf.anyRegion': { tr: 'Tüm bölgeler', en: 'All regions' },
  'cf.display': { tr: 'Gösterim', en: 'Display' },
  'cf.arrows': { tr: 'Saldırı okları', en: 'Attack arrows' },
  'cf.battles': { tr: 'Muharebeler (Wikidata)', en: 'Battles (Wikidata)' },
  'cf.guessed': { tr: 'Tahmini yönler', en: 'Estimated directions' },
  'cf.active': { tr: 'Aktif çatışmalar · {y}', en: 'Active conflicts · {y}' },
  'cf.none': { tr: 'Bu yıl için filtreye uyan çatışma yok.', en: 'No conflicts match the filters this year.' },
  'cf.battlesYear': { tr: 'Bu yılın muharebeleri · {n}', en: 'Battles this year · {n}' },
  'cf.back': { tr: '← Listeye dön', en: '← Back to list' },
  'cf.attacker': { tr: 'Başlatan', en: 'Initiator' },
  'cf.sides': { tr: 'Taraflar', en: 'Belligerents' },
  'cf.casualties': { tr: 'Kayıplar', en: 'Casualties' },
  'cf.thisYear': { tr: '{y} yılındaki hamleler', en: 'Moves in {y}' },
  'cf.moves': { tr: 'Tüm hamleler', en: 'All moves' },
  'cf.keyEvents': { tr: 'Önemli olaylar', en: 'Key events' },
  'cf.wiki': { tr: 'Wikipedia\'da oku', en: 'Read on Wikipedia' },
  'cf.fit': { tr: 'Haritada göster', en: 'Show on map' },
  'cf.goStart': { tr: 'Başlangıcına git', en: 'Go to start' },
  'cf.loading': { tr: 'Wikipedia\'dan yükleniyor…', en: 'Loading from Wikipedia…' },
  'cf.wikiFallback': { tr: 'Türkçe madde bulunamadı, İngilizce özet gösteriliyor.', en: '' },
  'cf.hud.wars': { tr: 'AKTİF SAVAŞ', en: 'ACTIVE WARS' },
  'cf.hud.moves': { tr: 'SALDIRI', en: 'OFFENSIVES' },
  'cf.hud.polities': { tr: 'DEVLET', en: 'POLITIES' },
  'cf.lg.attack': { tr: 'Başlatan tarafın saldırısı', en: 'Initiator\'s offensive' },
  'cf.lg.counter': { tr: 'Karşı taraf / karşı saldırı', en: 'Other side / counter-offensive' },
  'cf.lg.guess': { tr: 'Tahmini yön (Wikidata)', en: 'Estimated direction (Wikidata)' },
  'cf.lg.borders': { tr: 'Dönemin sınırları', en: 'Period borders' },
  'cf.lg.modern': { tr: 'Günümüz sınırları', en: 'Modern borders' },
  'cf.curated': { tr: 'Elle doğrulandı', en: 'Hand-verified' },
  'cf.wikidata': { tr: 'Wikidata', en: 'Wikidata' },
  'cf.data': { tr: 'Veri: {c} doğrulanmış çatışma · {w} Wikidata kaydı', en: 'Data: {c} verified conflicts · {w} Wikidata records' },
  'cf.ongoing': { tr: 'sürüyor', en: 'ongoing' },
  'cf.battle': { tr: 'Muharebe', en: 'Battle' },
  'cf.partOf': { tr: 'Bağlı olduğu savaş', en: 'Part of' },
  'cf.estimated': { tr: 'Ok yönü tahminidir: muharebe yeri hangi tarafın topraklarındaysa o taraf savunan sayıldı.', en: 'Arrow direction is estimated: the side whose territory contains the battle is treated as the defender.' },
  'cf.clearFocus': { tr: 'Odağı kaldır', en: 'Clear focus' },
  'cf.winner': { tr: 'Kazanan', en: 'Victor' },
  'cf.outcome': { tr: 'Sonuç', en: 'Outcome' },
  'cf.inconclusive': { tr: 'Sonuçsuz / tartışmalı', en: 'Inconclusive / disputed' },
  'cf.ongoingBadge': { tr: 'Sürüyor', en: 'Ongoing' },
  'cf.report': { tr: 'Hata bildir', en: 'Report an error' },
  'cf.noWiki': { tr: 'Bu kaydın Wikipedia maddesi yok.', en: 'This record has no Wikipedia article.' },
  'cf.ucdpOpt': { tr: 'UCDP olayları (1989+)', en: 'UCDP events (1989+)' },
  'cf.lg.ucdp': { tr: 'UCDP olay yoğunluğu (ölüm sayısı)', en: 'UCDP event hotspot (deaths)' },
  'cf.deaths': { tr: '{n} ölü', en: '{n} deaths' },
  'cf.events': { tr: '{n} olay', en: '{n} events' },
  'cf.ucdpSrc': { tr: 'UCDP', en: 'UCDP' },
  'cf.ucdpDead': { tr: 'UCDP kayıtlı ölüm (1989 sonrası)', en: 'UCDP recorded deaths (since 1989)' },
  'cf.ucdpYear': { tr: '{y} yılında kayıtlı ölüm', en: 'Recorded deaths in {y}' },
  'cf.intensity': { tr: 'Yoğunluk', en: 'Intensity' },
  'cf.int2': { tr: 'Savaş (yılda ≥1.000 ölüm)', en: 'War (≥1,000 deaths/year)' },
  'cf.int1': { tr: 'Küçük çatışma (yılda 25–999 ölüm)', en: 'Minor conflict (25–999 deaths/year)' },
  'cf.activeYears': { tr: 'Aktif yıllar', en: 'Active years' },
  'cf.ucdpLink': { tr: 'UCDP sayfası', en: 'UCDP page' },
  'cf.ucdpNote': { tr: 'UCDP saldıran tarafı kodlamaz; olaylar yön değil yer ve kayıp olarak gösterilir. 1989 öncesi kayıtlarda alan, çatışmanın geçtiği ülkedir.', en: 'UCDP does not code an initiator; events show location and deaths, not direction. Before 1989 the area is the country where the conflict took place.' },
});

const centroid = (ring: LL[]): LL => { let x = 0, y = 0; for (const p of ring) { x += p[0]; y += p[1]; } return [x / ring.length, y / ring.length]; };
/** "Malazgirt: Alparslan, IV. Romanos'u esir alır" → "Malazgirt" */
const shortLabel = (l: string) => (l || '').split(/[:—]/)[0].trim();
const norm = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const DASH_SEQ = [[0, 4, 3], [0.5, 4, 2.5], [1, 4, 2], [1.5, 4, 1.5], [2, 4, 1], [2.5, 4, 0.5], [3, 4, 0], [0, 0.5, 3, 3.5], [0, 1, 3, 3], [0, 1.5, 3, 2.5], [0, 2, 3, 2], [0, 2.5, 3, 1.5], [0, 3, 3, 1], [0, 3.5, 3, 0.5]];

export class ConflictMode implements Mode {
  id = 'conflicts';
  label = { tr: 'Çatışmalar', en: 'Conflicts' };
  icon = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 16L14 6M11 4h5v5"/><path d="M16 16L6 6M9 4H4v5" opacity=".55"/></svg>';

  private ctx!: AppContext;
  private all: Conflict[] = [];
  private byId = new Map<string, Conflict>();
  private searchIdx: SearchItem[] = [];
  private polTr = new Map<string, string>();
  private evIndex: { from: number; to: number; file: string; count: number }[] = [];
  private battles: Battle[] = [];
  private ucdpCells: UcdpCell[] = [];
  private yearUcdp: UcdpCell[] = [];
  private showUcdp = true;
  private battleFile = '';
  private baseDensity = new Map<number, number>();
  private wdCount = 0;

  private types = new Set<string>();
  private region = '';
  private showArrows = true;
  private showBattles = true;
  private showGuessed = true;
  private selected: string | null = null;
  private selectedBattle: Battle | null = null;

  private activeList: Conflict[] = [];
  private yearBattles: Battle[] = [];
  private strikeCount = 0;
  private left!: HTMLElement;
  private right!: HTMLElement;
  private popup!: maplibregl.Popup;
  private dashTimer = 0;
  private visible = false;

  async init(ctx: AppContext): Promise<void> {
    this.ctx = ctx;
    const [list, search, evIdx, dens] = await Promise.all([
      ctx.fetchJSON<Conflict[]>('data/conflicts/index.json'),
      ctx.fetchJSON<SearchItem[]>('data/search-polities.json'),
      ctx.fetchJSON<typeof this.evIndex>('data/conflicts/events/index.json'),
      ctx.fetchJSON<Record<string, number>>('data/conflicts/density.json'),
    ]);
    this.all = list;
    for (const c of list) { this.byId.set(c.id, c); if (c.ongoing) c.e = Math.max(c.e, 2026); }
    this.searchIdx = search;
    for (const s of search) if (s.id.startsWith('p:') && s.tr) this.polTr.set(s.en, s.tr);
    this.evIndex = evIdx;
    this.wdCount = list.filter(c => !c.cur).length + evIdx.reduce((a, b) => a + b.count, 0);
    for (const [y, v] of Object.entries(dens)) this.baseDensity.set(+y, v);
    this.addLayers();
  }

  // ─── Harita katmanları ───
  private addLayers(): void {
    const m = this.ctx.map;
    const empty: GeoJSON.FeatureCollection = { type: 'FeatureCollection', features: [] };
    for (const id of ['cf-halo', 'cf-center', 'cf-arrows', 'cf-heads', 'cf-battles', 'cf-arrow-labels', 'cf-area-labels', 'cf-ucdp']) m.addSource(id, { type: 'geojson', data: empty });

    // Ok ucu (SDF → renk veriye göre)
    const size = 48, cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const g = cv.getContext('2d')!;
    g.fillStyle = '#fff';
    g.beginPath(); g.moveTo(size / 2, 2); g.lineTo(size - 6, size - 6); g.lineTo(size / 2, size - 16); g.lineTo(6, size - 6); g.closePath(); g.fill();
    m.addImage('arrowhead', g.getImageData(0, 0, size, size), { sdf: true, pixelRatio: 2 });

    const typeColor = ['match', ['get', 'ty'], ...Object.entries(TYPES).flatMap(([k, v]) => [k, v.color]), '#ef4444'] as unknown as string;
    const dim = ['boolean', ['get', 'dim'], false];
    const sel = ['boolean', ['get', 'sel'], false];

    m.addLayer({ id: 'cf-halo-fill', type: 'fill', source: 'cf-halo', paint: { 'fill-color': typeColor, 'fill-opacity': ['case', sel, 0.14, dim, 0.02, 0.06] as never } });
    m.addLayer({ id: 'cf-halo-line', type: 'line', source: 'cf-halo', layout: { 'line-join': 'round' }, paint: { 'line-color': typeColor, 'line-opacity': ['case', sel, 0.85, dim, 0.1, 0.38] as never, 'line-width': ['case', sel, 1.6, 0.9] as never, 'line-dasharray': [2, 2] } });
    m.addLayer({ id: 'cf-area-labels', type: 'symbol', source: 'cf-area-labels', layout: {
      'text-field': ['get', 'name'], 'text-font': ['Noto Sans Italic'], 'text-size': ['interpolate', ['linear'], ['zoom'], 1, 10.5, 6, 14] as never,
      'text-letter-spacing': 0.04, 'text-max-width': 10, 'text-padding': 6,
    }, paint: { 'text-color': typeColor, 'text-halo-color': 'rgba(7,11,18,0.92)', 'text-halo-width': 1.5, 'text-opacity': ['case', sel, 1, dim, 0.25, 0.8] as never } });

    const arrowColor = ['case', ['==', ['get', 'g'], 1], GUESS, ['==', ['get', 'a'], 1], ATTACK, COUNTER] as unknown as string;
    const arrowOpacity = ['case', dim, 0.18, ['==', ['get', 'g'], 1], 0.55, 0.95] as never;
    const width = ['interpolate', ['linear'], ['zoom'], 1, ['case', sel, 2.6, 1.8], 5, ['case', sel, 5, 3.4]] as never;
    m.addLayer({ id: 'cf-arrow-casing', type: 'line', source: 'cf-arrows', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': 'rgba(5,8,14,0.75)', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 4, 5, 7] as never, 'line-opacity': ['case', dim, 0.2, 0.8] as never } });
    m.addLayer({ id: 'cf-arrow', type: 'line', source: 'cf-arrows', filter: ['!=', ['get', 'g'], 1], layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': arrowColor, 'line-width': width, 'line-opacity': arrowOpacity } });
    m.addLayer({ id: 'cf-arrow-guess', type: 'line', source: 'cf-arrows', filter: ['==', ['get', 'g'], 1], layout: { 'line-join': 'round' }, paint: { 'line-color': arrowColor, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.4, 5, 2.6] as never, 'line-opacity': arrowOpacity, 'line-dasharray': [1.5, 1.5] } });
    m.addLayer({ id: 'cf-arrow-flow', type: 'line', source: 'cf-arrows', filter: ['all', ['!=', ['get', 'g'], 1], ['!', dim]] as never, layout: { 'line-join': 'round' }, paint: { 'line-color': 'rgba(255,240,220,0.75)', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 0.9, 5, 1.6] as never, 'line-dasharray': [0, 4, 3] } });
    m.addLayer({ id: 'cf-heads', type: 'symbol', source: 'cf-heads', layout: {
      'icon-image': 'arrowhead', 'icon-rotate': ['get', 'b'], 'icon-rotation-alignment': 'map', 'icon-allow-overlap': true, 'icon-ignore-placement': true,
      'icon-size': ['interpolate', ['linear'], ['zoom'], 1, ['case', ['==', ['get', 'g'], 1], 0.45, 0.6], 5, ['case', ['==', ['get', 'g'], 1], 0.75, 1.05]] as never,
    }, paint: { 'icon-color': arrowColor, 'icon-opacity': arrowOpacity, 'icon-halo-color': 'rgba(5,8,14,0.9)', 'icon-halo-width': 1.5 } });

    m.addLayer({ id: 'cf-ucdp', type: 'circle', source: 'cf-ucdp', paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, ['min', 14, ['+', 1.5, ['*', 0.12, ['sqrt', ['get', 'd']]]]], 6, ['min', 34, ['+', 3, ['*', 0.35, ['sqrt', ['get', 'd']]]]]] as never,
      'circle-color': typeColor, 'circle-opacity': ['case', dim, 0.08, 0.38] as never, 'circle-stroke-color': typeColor, 'circle-stroke-width': 0.8,
      'circle-stroke-opacity': ['case', dim, 0.15, 0.85] as never,
    } });
    m.addLayer({ id: 'cf-battles', type: 'circle', source: 'cf-battles', paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, 2.5, 6, 6] as never, 'circle-color': '#fde6c4', 'circle-opacity': ['case', dim, 0.25, 0.9] as never,
      'circle-stroke-color': ['case', ['has', 'f'], ATTACK, '#b48a55'] as never, 'circle-stroke-width': 1.5,
    } });
    m.addLayer({ id: 'cf-center-glow', type: 'circle', source: 'cf-center', paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, ['+', 6, ['*', 3, ['get', 'sc']]], 6, ['+', 14, ['*', 5, ['get', 'sc']]]] as never, 'circle-color': typeColor, 'circle-blur': 1, 'circle-opacity': ['case', dim, 0.06, 0.35] as never } });
    m.addLayer({ id: 'cf-center', type: 'circle', source: 'cf-center', paint: {
      'circle-radius': ['interpolate', ['linear'], ['zoom'], 1, ['+', 2, ['get', 'sc']], 6, ['+', 4, ['*', 2, ['get', 'sc']]]] as never,
      'circle-color': typeColor, 'circle-stroke-color': ['case', sel, '#fff4dc', 'rgba(7,11,18,0.9)'] as never, 'circle-stroke-width': ['case', sel, 2.5, 1.5] as never,
      'circle-opacity': ['case', dim, 0.35, 1] as never,
    } });
    m.addLayer({ id: 'cf-arrow-labels', type: 'symbol', source: 'cf-arrow-labels', minzoom: 2.6, layout: {
      'text-field': ['get', 'l'], 'text-font': ['Noto Sans Italic'], 'text-size': 11, 'text-offset': [0, -0.9], 'text-max-width': 12, 'text-optional': true,
    }, paint: { 'text-color': '#ffd9c2', 'text-halo-color': 'rgba(7,11,18,0.9)', 'text-halo-width': 1.4, 'text-opacity': ['case', dim, 0, 1] as never } });
    m.addLayer({ id: 'cf-labels', type: 'symbol', source: 'cf-center', layout: {
      'text-field': ['get', 'name'], 'text-font': ['Noto Sans Medium'], 'text-size': ['interpolate', ['linear'], ['zoom'], 1, ['+', 9.5, ['get', 'sc']], 6, ['+', 12, ['get', 'sc']]] as never,
      'text-offset': [0, -1.1], 'text-anchor': 'bottom', 'text-max-width': 11, 'symbol-sort-key': ['-', 10, ['get', 'sc']] as never, 'text-optional': true,
    }, paint: { 'text-color': ['case', sel, '#fff4dc', '#f1f5f9'] as never, 'text-halo-color': 'rgba(7,11,18,0.92)', 'text-halo-width': 1.6, 'text-opacity': ['case', dim, 0.35, 1] as never } });

    m.moveLayer('cf-heads', 'cf-arrow-labels'); // ok ucu merkez noktasının üstünde kalsın

    // Etkileşim
    this.popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: 'cf-pop', offset: 12 });
    const hoverLayers = ['cf-center', 'cf-halo-fill', 'cf-battles', 'cf-arrow', 'cf-ucdp'];
    for (const id of hoverLayers) {
      m.on('mousemove', id, (e: MapLayerMouseEvent) => this.onHover(e));
      m.on('mouseleave', id, () => { m.getCanvas().style.cursor = ''; this.popup.remove(); });
    }
    m.on('click', e => {
      const f = m.queryRenderedFeatures(e.point, { layers: ['cf-battles', 'cf-center', 'cf-arrow', 'cf-ucdp', 'cf-halo-fill'] })[0];
      if (!f) return;
      const p = f.properties as Record<string, string>;
      if (f.layer.id === 'cf-battles') { const b = this.yearBattles.find(x => x.id === p.id); if (b) this.selectBattle(b); }
      else if (f.layer.id === 'cf-ucdp') this.select(p.cid, false);
      else this.select(p.cid || p.id);
    });
  }

  private onHover(e: MapLayerMouseEvent): void {
    const f = e.features?.[0];
    if (!f) return;
    const m = this.ctx.map;
    m.getCanvas().style.cursor = 'pointer';
    const p = f.properties as Record<string, string>;
    const { tx, formatYear } = this.ctx;
    let html = '';
    if (f.layer.id === 'cf-battles') {
      const b = this.yearBattles.find(x => x.id === p.id);
      if (b) html = `<b>${esc(tx(b.n) || b.id)}</b><span>${formatYear(b.y0)}${b.att ? ` · ${esc(b.att)} → ${esc(b.def || '')}` : ''}</span>`;
    } else if (f.layer.id === 'cf-ucdp') {
      const c = this.byId.get(p.cid);
      const fmt = (n: number) => n.toLocaleString(this.ctx.store.get().lang === 'tr' ? 'tr-TR' : 'en-US');
      html = `<b>${esc(p.w || (c ? tx(c.n) : ''))}</b><span>${this.ctx.t('cf.deaths', { n: fmt(+p.d) })} · ${this.ctx.t('cf.events', { n: fmt(+p.n) })}</span><span>${esc(p.a)} – ${esc(p.b)}</span>`;
    } else if (f.layer.id === 'cf-arrow') {
      const c = this.byId.get(p.cid);
      html = `<b>${esc(p.tip || p.l || (c ? tx(c.n) : ''))}</b><span>${c ? esc(tx(c.n)) : ''}</span>`;
    } else {
      const c = this.byId.get(p.id);
      if (c) html = `<b>${esc(tx(c.n))}</b><span>${formatYear(c.s)} – ${c.ongoing ? this.ctx.t('cf.ongoing') : formatYear(c.e)}</span>`;
    }
    if (html) this.popup.setLngLat(e.lngLat).setHTML(html).addTo(m);
  }

  // ─── Filtreler ───
  private focusMembers(): Set<string> { return new Set(this.ctx.store.get().focus.flatMap(f => f.members)); }

  private passes(c: Conflict, focus: Set<string>): boolean {
    if (this.types.size && !this.types.has(c.ty)) return false;
    if (this.region && c.reg !== this.region) return false;
    if (focus.size && !c.pol.some(p => focus.has(p))) return false;
    return true;
  }

  density(): Map<number, number> {
    const focus = this.focusMembers();
    if (!focus.size && !this.types.size && !this.region) return this.baseDensity;
    const d = new Map<number, number>();
    for (const c of this.all) {
      if (!this.passes(c, focus)) continue;
      for (const y of c.ys ?? Array.from({ length: Math.max(0, Math.min(c.e, 2026) - c.s + 1) }, (_, i) => c.s + i)) d.set(y, (d.get(y) ?? 0) + (c.cur ? 3 : 1));
    }
    return d;
  }

  hud(): HudItem[] {
    const t = this.ctx.t;
    return [
      { value: String(this.activeList.length), label: t('cf.hud.wars') },
      { value: String(this.strikeCount), label: t('cf.hud.moves') },
      { value: String(this.ctx.borders.active.length), label: t('cf.hud.polities') },
    ];
  }

  legend(): string {
    const { t, tx } = this.ctx;
    return `
      <div class="lg-row">${Object.values(TYPES).map(v => `<span class="lg-item"><i class="dot" style="--c:${v.color}"></i>${tx(v)}</span>`).join('')}</div>
      <div class="lg-row">
        <span class="lg-item"><i class="arrow" style="--c:${ATTACK}"></i>${t('cf.lg.attack')}</span>
        <span class="lg-item"><i class="arrow" style="--c:${COUNTER}"></i>${t('cf.lg.counter')}</span>
        <span class="lg-item"><i class="arrow dashed" style="--c:${GUESS}"></i>${t('cf.lg.guess')}</span>
        <span class="lg-item"><i class="ucdp-dot"></i>${t('cf.lg.ucdp')}</span>
      </div>
      <div class="lg-row">
        <span class="lg-item"><i class="border-hist"></i>${t('cf.lg.borders')}</span>
        <span class="lg-item"><i class="border-modern"></i>${t('cf.lg.modern')}</span>
      </div>`;
  }

  activate(): void {
    this.visible = true;
    this.setVisibility(true);
    const tick = () => {
      if (!this.visible) return;
      const step = Math.floor(performance.now() / 55) % DASH_SEQ.length;
      if (this.ctx.map.getLayer('cf-arrow-flow')) this.ctx.map.setPaintProperty('cf-arrow-flow', 'line-dasharray', DASH_SEQ[step]);
      this.dashTimer = window.setTimeout(() => requestAnimationFrame(tick), 55);
    };
    tick();
  }

  deactivate(): void {
    this.visible = false;
    clearTimeout(this.dashTimer);
    this.setVisibility(false);
  }

  private setVisibility(v: boolean): void {
    for (const l of ['cf-halo-fill', 'cf-halo-line', 'cf-area-labels', 'cf-ucdp', 'cf-arrow-casing', 'cf-arrow', 'cf-arrow-guess', 'cf-arrow-flow', 'cf-heads', 'cf-battles', 'cf-center-glow', 'cf-center', 'cf-arrow-labels', 'cf-labels'])
      this.ctx.map.setLayoutProperty(l, 'visibility', v ? 'visible' : 'none');
  }

  // ─── Güncelleme ───
  update(year: number): void {
    void this.loadBattles(year);
    const focus = this.focusMembers();
    const { tx } = this.ctx;
    this.activeList = this.all.filter(c => (c.ys ? c.ys.includes(year) : c.s <= year && c.e >= year) && this.passes(c, focus))
      .sort((a, b) => (b.cur - a.cur) || (b.r - a.r));
    const hasSel = !!this.selected;
    const isSel = (id: string | null) => hasSel && id === this.selected;
    const dimOf = (id: string | null) => hasSel && id !== this.selected;

    const halos: GeoJSON.Feature[] = [], centers: GeoJSON.Feature[] = [], arrows: GeoJSON.Feature[] = [], heads: GeoJSON.Feature[] = [], labels: GeoJSON.Feature[] = [], areaLabels: GeoJSON.Feature[] = [];
    let strikes = 0;
    for (const c of this.activeList) {
      const base = { id: c.id, ty: c.ty, sel: isSel(c.id), dim: dimOf(c.id) };
      if (c.kind === 'battle') {
        // Tek yerde geçen olay: gerçek konumunda nokta
        centers.push({ type: 'Feature', properties: { ...base, sc: 2, name: tx(c.n) }, geometry: { type: 'Point', coordinates: c.at } });
      } else {
        // Uzun savaş: tek nokta yok; gerçek muharebe yerlerini kapsayan cephe alanları
        (c.h || []).forEach((ring, i) => {
          halos.push({ type: 'Feature', properties: base, geometry: { type: 'Polygon', coordinates: [[...ring, ring[0]]] } });
          if (i === 0) areaLabels.push({ type: 'Feature', properties: { ...base, name: tx(c.n) }, geometry: { type: 'Point', coordinates: centroid(ring) } });
        });
      }
      if (!this.showArrows) continue;
      for (const k of c.k) {
        if (k[0] > year || k[1] < year) continue;
        strikes++;
        this.pushArrow(arrows, heads, labels, k[2], k[3], { cid: c.id, a: k[4] === c.att ? 1 : 0, g: 0, l: '', tip: k[5], sel: isSel(c.id), dim: dimOf(c.id) });
        // Hamlenin hedefi = muharebe/harekât yeri: kendi noktası ve kısa adıyla
        if (c.kind !== 'battle') centers.push({ type: 'Feature', properties: { ...base, sc: 1, name: shortLabel(k[5]) || tx(c.n) }, geometry: { type: 'Point', coordinates: k[3] } });
      }
    }
    // Wikidata muharebeleri
    this.yearBattles = [];
    const battles: GeoJSON.Feature[] = [];
    if (this.showBattles) {
      const ids = new Set(this.activeList.map(c => c.id));
      // Aynı noktadan çok sayıda tahmini ok çıkıyorsa (yelpaze) hiçbirini çizme: yön bilgisi güvenilmez
      const originCount = new Map<string, number>();
      for (const b of this.battles) if (b.f && b.y0 <= year && b.y1 >= year) { const k = b.f.join(','); originCount.set(k, (originCount.get(k) ?? 0) + 1); }
      for (const b of this.battles) {
        if (b.y0 > year || b.y1 < year) continue;
        if (focus.size && !b.p.some(p => focus.has(p)) && !(b.c && ids.has(b.c))) continue;
        if ((this.types.size || this.region) && !(b.c && ids.has(b.c))) continue;
        this.yearBattles.push(b);
        const d = dimOf(b.c) && this.selectedBattle?.id !== b.id;
        battles.push({ type: 'Feature', properties: { id: b.id, cid: b.c, dim: d, ...(b.f ? { f: 1 } : {}) }, geometry: { type: 'Point', coordinates: b.at } });
        if (b.f && this.showGuessed && this.showArrows && (originCount.get(b.f.join(',')) ?? 0) <= 5) {
          strikes++;
          this.pushArrow(arrows, heads, labels, b.f, b.at, { cid: b.c || '', a: 1, g: 1, l: '', sel: false, dim: d });
        }
      }
    }
    // UCDP olay hücreleri (yön yok: yer + kayıp)
    this.yearUcdp = [];
    const ucdp: GeoJSON.Feature[] = [];
    if (this.showUcdp) {
      const ids = new Map(this.activeList.map(c => [c.id, c]));
      for (const u of this.ucdpCells) {
        if (u.y0 !== year) continue;
        const c = ids.get(u.c);
        if (!c) continue; // filtre dışı çatışma
        this.yearUcdp.push(u);
        ucdp.push({ type: 'Feature', properties: { cid: u.c, ty: c.ty, d: u.d, n: u.n, a: u.a, b: u.b, w: u.w, dim: dimOf(u.c) }, geometry: { type: 'Point', coordinates: u.at } });
      }
    }
    this.strikeCount = strikes;
    const set = (id: string, f: GeoJSON.Feature[]) => (this.ctx.map.getSource(id) as GeoJSONSource).setData({ type: 'FeatureCollection', features: f });
    set('cf-halo', halos); set('cf-center', centers); set('cf-arrows', arrows); set('cf-heads', heads); set('cf-battles', battles); set('cf-arrow-labels', labels); set('cf-area-labels', areaLabels); set('cf-ucdp', ucdp);

    if (!this.selected && !this.selectedBattle) this.renderList();
    else this.refreshCardYear();
  }

  private pushArrow(arrows: GeoJSON.Feature[], heads: GeoJSON.Feature[], labels: GeoJSON.Feature[], from: LL, to: LL, props: Record<string, unknown>): void {
    const line = arc(from, to, 0.18);
    const body = trimEnd(line, 0.05);
    arrows.push({ type: 'Feature', properties: props, geometry: { type: 'LineString', coordinates: body } });
    const end = line[line.length - 1];
    heads.push({ type: 'Feature', properties: { ...props, b: bearing(line[line.length - 3], end) }, geometry: { type: 'Point', coordinates: end } });
    if (props.l) labels.push({ type: 'Feature', properties: props, geometry: { type: 'Point', coordinates: midpoint(line) } });
  }

  private async loadBattles(year: number): Promise<void> {
    const idx = this.evIndex.find(c => year >= c.from && year <= c.to);
    if (!idx || idx.file === this.battleFile) return;
    this.battleFile = idx.file;
    if (!idx.count) { this.battles = []; this.ucdpCells = []; return; }
    const data = await this.ctx.fetchJSON<(Battle | UcdpCell)[]>(`data/conflicts/events/${idx.file}`);
    if (this.battleFile !== idx.file) return;
    this.battles = data.filter((e): e is Battle => e.k === 'b');
    this.ucdpCells = data.filter((e): e is UcdpCell => e.k === 'u');
    this.update(this.ctx.store.get().year);
  }

  // ─── Sol panel ───
  renderLeft(el: HTMLElement): void {
    this.left = el;
    const { t, tx } = this.ctx;
    const regions = [...new Set(this.all.map(c => c.reg).filter(Boolean))].sort();
    el.innerHTML = `
      <div class="panel-scroll">
        <div class="search-box">
          <svg class="search-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="9" r="6"/><line x1="13.5" y1="13.5" x2="18" y2="18"/></svg>
          <input type="search" class="cf-search" placeholder="${t('cf.search')}" autocomplete="off" />
          <div class="search-results hidden"></div>
        </div>
        <div class="cf-focus"></div>
        <section class="block">
          <h3>${t('cf.types')}</h3>
          <div class="chips cf-types">
            <button class="chip" data-type="">${t('cf.all')}</button>
            ${Object.entries(TYPES).map(([k, v]) => `<button class="chip" data-type="${k}"><i class="dot" style="--c:${v.color}"></i>${tx(v)}</button>`).join('')}
          </div>
        </section>
        <section class="block">
          <h3>${t('cf.region')}</h3>
          <select class="select cf-region"><option value="">${t('cf.anyRegion')}</option>${regions.map(r => `<option ${r === this.region ? 'selected' : ''}>${esc(r)}</option>`).join('')}</select>
        </section>
        <section class="block">
          <h3>${t('cf.display')}</h3>
          <label class="check"><input type="checkbox" data-opt="showArrows" ${this.showArrows ? 'checked' : ''}/><span>${t('cf.arrows')}</span></label>
          <label class="check"><input type="checkbox" data-opt="showBattles" ${this.showBattles ? 'checked' : ''}/><span>${t('cf.battles')}</span></label>
          <label class="check"><input type="checkbox" data-opt="showGuessed" ${this.showGuessed ? 'checked' : ''}/><span>${t('cf.guessed')}</span></label>
          <label class="check"><input type="checkbox" data-opt="showUcdp" ${this.showUcdp ? 'checked' : ''}/><span>${t('cf.ucdpOpt')}</span></label>
        </section>
        <p class="data-note">${t('cf.data', { c: this.all.filter(c => c.cur).length, w: this.wdCount })}</p>
      </div>`;
    this.syncTypeChips();
    const input = el.querySelector('.cf-search') as HTMLInputElement;
    const results = el.querySelector('.search-results') as HTMLElement;
    input.addEventListener('input', () => this.renderSearch(input.value, results));
    input.addEventListener('focus', () => input.value && this.renderSearch(input.value, results));
    input.addEventListener('keydown', e => {
      if (e.key === 'Escape') { results.classList.add('hidden'); input.blur(); }
      if (e.key === 'Enter') (results.querySelector('[data-pick]') as HTMLElement | null)?.click();
    });
    document.addEventListener('click', e => { if (!el.querySelector('.search-box')?.contains(e.target as Node)) results.classList.add('hidden'); });
    results.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-pick]');
      if (!b) return;
      const [kind, id] = [b.dataset.kind, b.dataset.pick!];
      results.classList.add('hidden'); input.value = '';
      if (kind === 'p') this.setFocus(id);
      else { const c = this.byId.get(id); if (c) { this.ctx.goToYear(c.s); this.select(c.id, true); } }
    });
    el.querySelector('.cf-types')!.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-type]');
      if (!b) return;
      const ty = b.dataset.type!;
      if (!ty) this.types.clear(); else if (this.types.has(ty)) this.types.delete(ty); else this.types.add(ty);
      this.syncTypeChips(); this.filtersChanged();
    });
    (el.querySelector('.cf-region') as HTMLSelectElement).onchange = ev => { this.region = (ev.target as HTMLSelectElement).value; this.filtersChanged(); };
    el.querySelectorAll<HTMLInputElement>('[data-opt]').forEach(i => i.onchange = () => {
      (this as unknown as Record<string, boolean>)[i.dataset.opt!] = i.checked; this.update(this.ctx.store.get().year); this.ctx.refreshChrome();
    });
    this.renderFocus();
  }

  private syncTypeChips(): void {
    this.left?.querySelectorAll<HTMLElement>('[data-type]').forEach(b => b.classList.toggle('on', b.dataset.type ? this.types.has(b.dataset.type) : this.types.size === 0));
  }

  private filtersChanged(): void {
    this.update(this.ctx.store.get().year);
    this.ctx.refreshChrome();
    this.renderFocus();
  }

  private renderSearch(q: string, box: HTMLElement): void {
    const { t, tx, formatYear } = this.ctx;
    const nq = norm(q.trim());
    if (nq.length < 2) { box.classList.add('hidden'); return; }
    const pol = this.searchIdx
      .filter(s => [s.tr, s.en, ...s.aka].some(x => x && norm(x).includes(nq)))
      .sort((a, b) => (+b.id.startsWith('g:') - +a.id.startsWith('g:')) || (b.c - a.c) || (a.sub ?? 0) - (b.sub ?? 0))
      .slice(0, 7);
    const wars = this.all.filter(c => norm(c.n.tr).includes(nq) || norm(c.n.en).includes(nq)).sort((a, b) => b.cur - a.cur || a.s - b.s).slice(0, 8);
    box.innerHTML = (pol.length ? `<div class="sr-head">${t('cf.polities')}</div>` + pol.map(p => `
        <button class="sr-item" data-kind="p" data-pick="${esc(p.id)}"><span class="sr-name">${esc(tx({ tr: p.tr, en: p.en }) || p.en)}</span>
        <span class="sr-meta">${p.f != null ? `${formatYear(p.f)} – ${formatYear(p.t!)}` : `${p.m.length} dönem`} · ${p.c}</span></button>`).join('') : '')
      + (wars.length ? `<div class="sr-head">${t('cf.wars')}</div>` + wars.map(c => `
        <button class="sr-item" data-kind="c" data-pick="${esc(c.id)}"><span class="sr-name"><i class="dot" style="--c:${TYPES[c.ty]?.color}"></i>${esc(tx(c.n))}</span>
        <span class="sr-meta">${formatYear(c.s)}${c.e !== c.s ? ' – ' + formatYear(c.e) : ''}</span></button>`).join('') : '')
      || `<div class="sr-empty">${t('cf.noResult')}</div>`;
    box.classList.remove('hidden');
  }

  private setFocus(searchId: string | null): void {
    if (!searchId) { this.ctx.store.set({ focus: [] }); this.renderFocus(); return; }
    const s = this.searchIdx.find(x => x.id === searchId);
    if (!s) return;
    const f: PolityFocus = { id: s.id, label: { tr: s.tr || s.en, en: s.en }, members: s.m };
    this.ctx.store.set({ focus: [f] });
    this.renderFocus();
    // O devletin ilk savaşına ya da varlık dönemine git
    const wars = this.all.filter(c => c.pol.some(p => s.m.includes(p))).sort((a, b) => a.s - b.s);
    const y = this.ctx.store.get().year;
    const alive = s.f != null ? y >= s.f && y <= s.t! : wars.some(c => c.s <= y && c.e >= y);
    if (!alive) this.ctx.goToYear(wars[0]?.s ?? s.f ?? y);
  }

  private renderFocus(): void {
    const box = this.left?.querySelector('.cf-focus') as HTMLElement | null;
    if (!box) return;
    const { t, tx, formatYear } = this.ctx;
    const focus = this.ctx.store.get().focus;
    if (!focus.length) { box.innerHTML = ''; return; }
    const f = focus[0];
    const members = new Set(f.members);
    const wars = this.all.filter(c => c.pol.some(p => members.has(p)) && (!this.types.size || this.types.has(c.ty))).sort((a, b) => a.s - b.s);
    box.innerHTML = `
      <section class="block focus-block">
        <div class="focus-head"><div><h3>${t('cf.focus')}</h3><div class="focus-name">${esc(tx(f.label))}</div></div>
        <button class="icon-btn ghost cf-clear" title="${t('cf.clearFocus')}">✕</button></div>
        <h4>${t('cf.history', { n: wars.length })}</h4>
        ${wars.length ? `<ol class="history">${wars.map(c => `<li><button data-hist="${esc(c.id)}" class="${this.selected === c.id ? 'on' : ''}"><span class="mono">${formatYear(c.s)}</span><i class="dot" style="--c:${TYPES[c.ty]?.color}"></i><span>${esc(tx(c.n))}</span></button></li>`).join('')}</ol>` : `<p class="muted">${t('cf.historyEmpty')}</p>`}
      </section>`;
    box.querySelector('.cf-clear')!.addEventListener('click', () => this.setFocus(null));
    box.querySelectorAll<HTMLElement>('[data-hist]').forEach(b => b.addEventListener('click', () => {
      const c = this.byId.get(b.dataset.hist!)!;
      this.ctx.goToYear(c.s); this.select(c.id, true);
    }));
  }

  // ─── Sağ panel ───
  renderRight(el: HTMLElement): void {
    this.right = el;
    if (this.selectedBattle) this.renderBattleCard(this.selectedBattle);
    else if (this.selected) this.renderCard();
    else this.renderList();
  }

  private renderList(): void {
    if (!this.right) return;
    const { t, tx, formatYear } = this.ctx;
    const y = this.ctx.store.get().year;
    this.right.innerHTML = `
      <div class="panel-scroll">
        <div class="list-head"><h3>${t('cf.active', { y: formatYear(y) })}</h3><span class="count">${this.activeList.length}</span></div>
        ${this.activeList.length ? '' : `<p class="muted pad">${t('cf.none')}</p>`}
        <div class="war-list">${this.activeList.map(c => `
          <button class="war-item" data-id="${esc(c.id)}" style="--c:${TYPES[c.ty]?.color}">
            <div class="wi-top"><span class="wi-name">${esc(tx(c.n))}</span><span class="wi-years mono">${formatYear(c.s)}${c.e !== c.s ? '–' + (c.ongoing ? '' : formatYear(c.e)) : ''}</span></div>
            <div class="wi-meta"><span class="badge" style="--c:${TYPES[c.ty]?.color}">${tx(TYPES[c.ty])}</span>${c.reg ? `<span>${esc(c.reg)}</span>` : ''}${c.k.some(k => k[0] <= y && k[1] >= y) ? '<span class="wi-arrow">➚</span>' : ''}</div>
          </button>`).join('')}</div>
        ${this.yearBattles.length ? `<div class="list-head sub"><h3>${t('cf.battlesYear', { n: this.yearBattles.length })}</h3></div>
          <div class="battle-list">${this.yearBattles.slice(0, 80).map(b => `<button class="battle-item" data-b="${esc(b.id)}"><span>${esc(tx(b.n) || b.id)}</span>${b.f ? '<i class="wi-arrow">➚</i>' : ''}</button>`).join('')}</div>` : ''}
      </div>`;
    this.right.querySelectorAll<HTMLElement>('[data-id]').forEach(b => b.addEventListener('click', () => this.select(b.dataset.id!, true)));
    this.right.querySelectorAll<HTMLElement>('[data-b]').forEach(b => b.addEventListener('click', () => { const x = this.yearBattles.find(v => v.id === b.dataset.b); if (x) this.selectBattle(x); }));
  }

  receive(payload: Record<string, unknown>): void {
    if (typeof payload.select === 'string' && this.byId.has(payload.select)) this.select(payload.select, true);
  }

  select(id: string | null, fly = false): void {
    this.selected = id;
    this.selectedBattle = null;
    if (id && !this.ctx.store.get().rightOpen) this.ctx.store.set({ rightOpen: true });
    this.update(this.ctx.store.get().year);
    if (id) {
      this.renderCard();
      const c = this.byId.get(id);
      if (c && fly) this.fit(c);
    } else this.renderList();
    this.renderFocus();
  }

  private selectBattle(b: Battle): void {
    this.selectedBattle = b;
    this.selected = b.c;
    if (!this.ctx.store.get().rightOpen) this.ctx.store.set({ rightOpen: true });
    this.update(this.ctx.store.get().year);
    this.renderBattleCard(b);
  }

  private fit(c: Conflict): void {
    const pts: LL[] = [...(c.h || []).flat(), ...c.k.flatMap(k => [k[2], k[3]])];
    if (!pts.length) pts.push(c.at);
    let [a, b, cc, d] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); cc = Math.max(cc, p[0]); d = Math.max(d, p[1]); }
    if (cc - a > 300) { this.ctx.flyTo(c.at, 1.6); return; }
    const pad = Math.max(0.6, (cc - a) * 0.05);
    this.ctx.map.fitBounds([[a - pad, Math.max(-75, b - pad)], [cc + pad, Math.min(80, d + pad)]], { padding: 70, maxZoom: 6.5, duration: 900 });
  }

  private renderCard(): void {
    const c = this.selected ? this.byId.get(this.selected) : null;
    if (!c || !this.right) return this.renderList();
    const { t, tx, formatYear } = this.ctx;
    const lang = this.ctx.store.get().lang;
    const ty = TYPES[c.ty];
    const sides = c.sides.filter(s => s.n || s.p.length);
    const ev = (c.ev || []);
    const moves = [...c.k].sort((a, b) => a[0] - b[0]);
    this.right.innerHTML = `
      <div class="panel-scroll card-wrap">
        <button class="link-btn cf-back">${t('cf.back')}</button>
        <article class="card" style="--c:${ty?.color}">
          <div class="card-img loading"></div>
          <div class="card-body">
            <div class="card-kicker"><span class="badge" style="--c:${ty?.color}">${tx(ty)}</span>${c.reg ? `<span>${esc(c.reg)}</span>` : ''}<span class="src ${c.cur ? 'cur' : ''}">${t(c.cur ? 'cf.curated' : c.src === 'ucdp' ? 'cf.ucdpSrc' : 'cf.wikidata')}</span></div>
            <h2>${esc(tx(c.n))}</h2>
            ${lang === 'tr' && c.n.tr && c.n.en !== c.n.tr ? `<div class="card-alt">${esc(c.n.en)}</div>` : ''}
            <div class="card-years mono">${formatYear(c.s)}${c.e !== c.s ? ' – ' + (c.ongoing ? t('cf.ongoing') : formatYear(c.e)) : ''}</div>
            ${sides.length ? `<h4>${t('cf.sides')}</h4><div class="sides">${sides.map((s, i) => `
              <div class="side ${i === c.att ? 'att' : ''} ${c.out?.w === i ? 'won' : ''}" style="--sc:${i === c.att ? ATTACK : COUNTER}">
                <div class="side-badges">${i === c.att ? `<span class="att-badge">⚔ ${t('cf.attacker')}</span>` : ''}${c.out?.w === i ? `<span class="win-badge">🏆 ${t('cf.winner')}</span>` : ''}</div>
                <div class="side-name">${esc(this.sideName(s))}</div>
              </div>`).join('<div class="vs">vs</div>')}</div>` : ''}
            ${this.outcomeBlock(c)}
            ${c.cas ? `<div class="kv"><span>${t('cf.casualties')}</span><b>${esc(c.cas)}</b></div>` : ''}
            ${this.ucdpBlock(c)}
            ${c.src === 'ucdp' ? '' : `<div class="card-summary"><p class="muted">${t('cf.loading')}</p></div>`}
            <div class="card-year-moves"></div>
            ${ev.length ? `<h4>${t('cf.keyEvents')}</h4><ul class="events">${ev.map(([y, txt]) => `<li><button data-year="${y}"><span class="mono">${formatYear(y)}</span><span>${esc(txt)}</span></button></li>`).join('')}</ul>` : ''}
            ${moves.length ? `<h4>${t('cf.moves')}</h4><ul class="moves">${moves.map(k => `<li><button data-year="${k[0]}"><span class="mono">${formatYear(k[0])}</span><i class="arrow-mini" style="--c:${k[4] === c.att ? ATTACK : COUNTER}"></i><span>${esc(k[5] || '—')}</span></button></li>`).join('')}</ul>` : ''}
            ${c.note ? `<p class="note">${esc(c.note)}</p>` : ''}
            <div class="card-actions">
              <button class="btn cf-fit">${t('cf.fit')}</button>
              <button class="btn ghost cf-start">${t('cf.goStart')}</button>
              ${c.pol.length ? `<button class="btn ghost cf-borders">${t('pm.showBorders')}</button>` : ''}
              <a class="btn ghost cf-wiki hidden" target="_blank" rel="noopener">${t('cf.wiki')} ↗</a>
            </div>
            <a class="report-link" target="_blank" rel="noopener" href="${esc(reportUrl(`Veri hatası: ${c.n.en}`, [`Kayıt: ${c.id}${c.qid ? ` (Wikidata ${c.qid})` : ''}${c.ucdp ? ` (UCDP ${c.ucdp})` : ''}`, `Ad: ${c.n.tr || c.n.en}`, `Yıllar: ${c.s} – ${c.e}`]))}">⚑ ${t('cf.report')}</a>
          </div>
        </article>
      </div>`;
    this.right.querySelector('.cf-back')!.addEventListener('click', () => this.select(null));
    this.right.querySelector('.cf-fit')!.addEventListener('click', () => this.fit(c));
    this.right.querySelector('.cf-start')!.addEventListener('click', () => this.ctx.goToYear(c.s));
    this.right.querySelector('.cf-borders')?.addEventListener('click', () => this.ctx.switchMode('polities', { polities: c.pol }));
    this.right.querySelectorAll<HTMLElement>('[data-year]').forEach(b => b.addEventListener('click', () => this.ctx.goToYear(+b.dataset.year!)));
    this.refreshCardYear();
    if (c.src === 'ucdp') this.right.querySelector('.card-img')?.remove();
    else void this.fillWiki(c.id, c.wiki, c.n.en, c.img, c.sum, !!c.cur, c.qid);
  }

  private outcomeBlock(c: Conflict): string {
    const o = c.out;
    if (!o) return '';
    const { t, tx } = this.ctx;
    const lang = this.ctx.store.get().lang;
    if (o.names?.length) return `<div class="outcome"><span class="win-badge">🏆 ${t('cf.winner')}</span><b>${esc(o.names.map(n => tx(n) || n.en).join(', '))}</b><small>Wikidata</small></div>`;
    const badge = o.w === 'o' ? `<span class="out-badge ongoing">${t('cf.ongoingBadge')}</span>` : o.w === 'd' ? `<span class="out-badge">${t('cf.inconclusive')}</span>` : `<span class="win-badge">🏆 ${t('cf.winner')}: ${esc((c.sides[o.w as number] ? this.sideName(c.sides[o.w as number]) : '').split(/[,(—;]/)[0].trim())}</span>`;
    const text = lang === 'tr' ? o.tr : o.en;
    return `<div class="outcome"><div>${badge}</div>${text ? `<p>${esc(text)}</p>` : ''}</div>`;
  }

  private ucdpBlock(c: Conflict): string {
    if (!c.ucdp) return '';
    const { t } = this.ctx;
    const lang = this.ctx.store.get().lang;
    const fmt = (n: number) => n.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US');
    const ranges: string[] = [];
    if (c.ys?.length) {
      let a = c.ys[0], b = a;
      for (const y of c.ys.slice(1).concat([NaN])) { if (y === b + 1) b = y; else { ranges.push(a === b ? `${a}` : `${a}–${b}`); a = b = y; } }
    }
    return `
      ${c.int ? `<div class="kv"><span>${t('cf.intensity')}</span><b>${t(c.int >= 2 ? 'cf.int2' : 'cf.int1')}</b></div>` : ''}
      ${c.dead ? `<div class="kv"><span>${t('cf.ucdpDead')}</span><b>${fmt(c.dead)}</b></div>` : ''}
      ${ranges.length ? `<div class="kv"><span>${t('cf.activeYears')}</span><b class="mono">${ranges.join(', ')}</b></div>` : ''}
      <div class="kv ucdp-year"></div>
      ${c.src === 'ucdp' ? `<p class="note">${t('cf.ucdpNote')}</p>` : ''}
      <a class="btn ghost ucdp-link" href="https://ucdp.uu.se/conflict/${encodeURIComponent(c.ucdp)}" target="_blank" rel="noopener">${t('cf.ucdpLink')} ↗</a>`;
  }

  /** Türkçe arayüzde taraf adı: tüm devletlerin Türkçe adı varsa onları kullan */
  private sideName(s: Side): string {
    if (this.ctx.store.get().lang === 'tr' && s.p.length && s.p.every(p => this.polTr.has(p))) {
      const tr = [...new Set(s.p.map(p => this.polTr.get(p)!))].join(', ');
      return /\(|,/.test(s.n) && s.n.length > tr.length + 25 ? `${tr} — ${s.n}` : tr;
    }
    return s.n || s.p.join(', ');
  }

  private refreshCardYear(): void {
    const box = this.right?.querySelector('.card-year-moves');
    const c = this.selected ? this.byId.get(this.selected) : null;
    if (!box || !c) return;
    const { t, formatYear } = this.ctx;
    const y = this.ctx.store.get().year;
    const yu = this.right?.querySelector('.ucdp-year');
    if (yu) {
      const d = this.yearUcdp.filter(u => u.c === c.id).reduce((a, u) => a + u.d, 0);
      yu.innerHTML = d ? `<span>${t('cf.ucdpYear', { y: formatYear(y) })}</span><b>${d.toLocaleString(this.ctx.store.get().lang === 'tr' ? 'tr-TR' : 'en-US')}</b>` : '';
    }
    const now = c.k.filter(k => k[0] <= y && k[1] >= y);
    box.innerHTML = now.length ? `<h4>${t('cf.thisYear', { y: formatYear(y) })}</h4><ul class="moves now">${now.map(k => `<li><i class="arrow-mini" style="--c:${k[4] === c.att ? ATTACK : COUNTER}"></i><span>${esc(k[5] || '—')}</span><em>${esc(c.sides[k[4]] ? this.sideName(c.sides[k[4]]).split(/[,(—]/)[0].trim() : '')}</em></li>`).join('')}</ul>` : '';
  }

  private async fillWiki(id: string, wiki: { en?: string; tr?: string }, name: string, img?: string, curatedSummary?: string, curated = false, qid?: string): Promise<void> {
    const lang = this.ctx.store.get().lang;
    const imgBox = this.right.querySelector('.card-img') as HTMLElement;
    const sumBox = this.right.querySelector('.card-summary') as HTMLElement;
    const ws = await wikiSummary(wiki, name, lang, curated);
    if ((this.selectedBattle?.id ?? this.selected) !== id) return;
    const image = ws?.image || commonsThumb(img);
    if (image) { imgBox.classList.remove('loading'); imgBox.innerHTML = `<img src="${esc(image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.remove()"/>`; }
    else imgBox.remove();
    const parts: string[] = [];
    if (ws) {
      if (lang === 'tr' && ws.lang !== 'tr') parts.push(`<p class="fallback">${this.ctx.t('cf.wikiFallback')}</p>`);
      parts.push(`<p>${esc(ws.extract)}</p>`);
      const a = this.right.querySelector('.cf-wiki') as HTMLAnchorElement | null;
      if (a && ws.url) { a.href = ws.url; a.classList.remove('hidden'); }
    }
    if (curatedSummary && (!ws || lang === 'en')) parts.push(`<p class="muted">${esc(curatedSummary)}</p>`);
    if (!ws && qid) {
      // Wikipedia (TR/EN) maddesi yok → Wikidata açıklaması ve diğer dillerdeki maddeler
      const info = await wikidataInfo(qid, lang);
      if ((this.selectedBattle?.id ?? this.selected) !== id) return;
      if (info?.desc) parts.push(`<p>${esc(info.desc)}</p>`);
      if (!curatedSummary) parts.push(`<p class="muted">${this.ctx.t('cf.noWiki')}</p>`);
      const links = [`<a class="link-btn" href="https://www.wikidata.org/wiki/${encodeURIComponent(qid)}" target="_blank" rel="noopener">Wikidata ↗</a>`,
        ...(info?.links ?? []).map(l => `<a class="link-btn" href="${esc(l.url)}" target="_blank" rel="noopener">Wikipedia (${esc(l.lang)}) ↗</a>`)];
      parts.push(`<p class="wd-links">${links.join(' · ')}</p>`);
    } else if (!ws && !curatedSummary) parts.push(`<p class="muted">${this.ctx.t('cf.noWiki')}</p>`);
    sumBox.innerHTML = parts.join('') || '';
  }

  private renderBattleCard(b: Battle): void {
    const { t, tx, formatYear } = this.ctx;
    const parent = b.c ? this.byId.get(b.c) : null;
    this.right.innerHTML = `
      <div class="panel-scroll card-wrap">
        <button class="link-btn cf-back">${t('cf.back')}</button>
        <article class="card" style="--c:${ATTACK}">
          <div class="card-img loading"></div>
          <div class="card-body">
            <div class="card-kicker"><span class="badge" style="--c:#b48a55">${t('cf.battle')}</span><span class="src">Wikidata</span></div>
            <h2>${esc(tx(b.n) || b.id)}</h2>
            <div class="card-years mono">${formatYear(b.y0)}</div>
            ${b.att ? `<div class="sides"><div class="side att" style="--sc:${GUESS}"><span class="att-badge">⚔ ${t('cf.attacker')}</span><div class="side-name">${esc(b.att)}</div></div><div class="vs">vs</div><div class="side" style="--sc:${COUNTER}"><div class="side-name">${esc(b.def || '')}</div></div></div><p class="note">${t('cf.estimated')}</p>` : (b.p.length ? `<h4>${t('cf.sides')}</h4><p>${esc(b.p.join(', '))}</p>` : '')}
            ${b.win?.length ? `<div class="outcome"><span class="win-badge">🏆 ${t('cf.winner')}</span><b>${esc(b.win.map(n => tx(n) || n.en).join(', '))}</b><small>Wikidata</small></div>` : ''}
            ${parent ? `<div class="kv"><span>${t('cf.partOf')}</span><button class="link-btn cf-parent">${esc(tx(parent.n))}</button></div>` : ''}
            <div class="card-summary"><p class="muted">${t('cf.loading')}</p></div>
            <div class="card-actions"><a class="btn ghost cf-wiki hidden" target="_blank" rel="noopener">${t('cf.wiki')} ↗</a></div>
            <a class="report-link" target="_blank" rel="noopener" href="${esc(reportUrl(`Veri hatası: ${b.n.en || b.id}`, [`Muharebe: Wikidata ${b.id}`, `Ad: ${b.n.tr || b.n.en}`, `Yıl: ${b.y0}`, `Konum: ${b.at.join(', ')}`]))}">⚑ ${t('cf.report')}</a>
          </div>
        </article>
      </div>`;
    this.right.querySelector('.cf-back')!.addEventListener('click', () => this.select(null));
    this.right.querySelector('.cf-parent')?.addEventListener('click', () => this.select(b.c, true));
    this.ctx.flyTo(b.at, Math.max(this.ctx.map.getZoom(), 4));
    void this.fillWiki(b.id, b.wiki, b.n.en, b.img, undefined, false, b.id);
  }
}
