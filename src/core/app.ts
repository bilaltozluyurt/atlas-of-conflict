import { v } from './version';
// Uygulama çekirdeği: kabuk (layout), harita, sınırlar, zaman çizelgesi ve mod yönetimi.
import type { Map as MLMap } from 'maplibre-gl';
import { createMap } from './map';
import { Borders } from './borders';
import { Cities } from './cities';
import { Store } from './store';
import { Timeline } from './timeline';
import { ERAS, eraOf } from './eras';
import { translate, formatYear } from './i18n';
import type { AppContext, AppState, I18nText, Mode } from './types';

const LS_KEY = 'atlas-of-conflict:v1';

function loadPrefs(): Partial<AppState> {
  try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}'); } catch { return {}; }
}
function savePrefs(s: AppState): void {
  try { localStorage.setItem(LS_KEY, JSON.stringify({ lang: s.lang, speed: s.speed, showBorders: s.showBorders, showModern: s.showModern, showLabels: s.showLabels, showCities: s.showCities })); } catch { /* gizli mod vb. */ }
}

/** URL: #y=1942&m=conflicts — paylaşılabilir bağlantı */
function readHash(): Partial<AppState> {
  const p = new URLSearchParams(location.hash.slice(1));
  const out: Partial<AppState> = {};
  if (p.has('y')) { const y = parseInt(p.get('y')!, 10); if (!isNaN(y)) { const e = eraOf(y); Object.assign(out, { year: y, eraId: e.id, window: [e.from, e.to] }); } }
  if (p.get('lang') === 'en' || p.get('lang') === 'tr') out.lang = p.get('lang') as 'tr' | 'en';
  return out;
}

const ICONS = {
  globe: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="7.5"/><ellipse cx="10" cy="10" rx="3.2" ry="7.5"/><line x1="2.5" y1="10" x2="17.5" y2="10"/></svg>',
  flat: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="4.5" width="15" height="11" rx="1.5"/><line x1="2.5" y1="10" x2="17.5" y2="10"/><line x1="10" y1="4.5" x2="10" y2="15.5"/></svg>',
  left: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="3" width="15" height="14" rx="2"/><line x1="7.5" y1="3" x2="7.5" y2="17"/></svg>',
  right: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="3" width="15" height="14" rx="2"/><line x1="12.5" y1="3" x2="12.5" y2="17"/></svg>',
  plus: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="10" y1="4" x2="10" y2="16"/><line x1="4" y1="10" x2="16" y2="10"/></svg>',
  minus: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="4" y1="10" x2="16" y2="10"/></svg>',
  reset: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 10a6 6 0 1 0 2-4.5"/><polyline points="4,3 4,6.5 7.5,6.5"/></svg>',
  layers: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><polygon points="10,3 18,7.5 10,12 2,7.5"/><polyline points="2,11 10,15.5 18,11"/></svg>',
};

export class App {
  store: Store<AppState>;
  modes: Mode[] = [];
  map!: MLMap;
  borders!: Borders;
  cities!: Cities;
  timeline!: Timeline;
  ctx!: AppContext;
  private active: Mode | null = null;
  private els!: Record<'left' | 'right' | 'map' | 'hud' | 'legend' | 'timeline' | 'modes' | 'top', HTMLElement>;
  private jsonCache = new Map<string, Promise<unknown>>();

  constructor(private root: HTMLElement) {
    const start = ERAS.find(e => e.id === 'world-wars')!;
    this.store = new Store<AppState>({
      year: 1942, eraId: start.id, window: [start.from, start.to], lang: 'tr', modeId: 'conflicts', projection: 'mercator',
      playing: false, speed: 2, focus: [], showBorders: true, showModern: true, showLabels: true, showCities: true,
      leftOpen: window.innerWidth > 900, rightOpen: window.innerWidth > 1200,
      ...loadPrefs(), ...readHash(),
    });
  }

  registerMode(m: Mode): void { this.modes.push(m); }

  private t = (k: string, v?: Record<string, string | number>) => translate(this.store.get().lang, k, v);
  private tx = (v: Partial<I18nText> | string | undefined | null): string => {
    if (v == null) return '';
    if (typeof v === 'string') return v;
    const lang = this.store.get().lang;
    return v[lang] || v.en || v.tr || '';
  };

  async start(): Promise<void> {
    document.documentElement.lang = this.store.get().lang;
    this.buildShell();
    const base = import.meta.env.BASE_URL;
    this.map = await createMap(this.els.map);
    this.borders = new Borders(this.map, base);
    await this.borders.init();
    this.borders.setLang(this.store.get().lang);
    this.cities = new Cities(this.map, base);
    await this.cities.init();

    this.ctx = {
      map: this.map, store: this.store, borders: this.borders, cities: this.cities, t: this.t, tx: this.tx,
      formatYear: y => formatYear(this.store.get().lang, y),
      refreshChrome: () => { this.timeline.refreshDensity(); this.renderHud(); this.renderLegend(); },
      goToYear: (y, opts) => {
        const s = this.store.get();
        const e = eraOf(y);
        const patch: Partial<AppState> = { year: y, playing: false };
        if (opts?.era !== false && (e.id !== s.eraId || y < s.window[0] || y > s.window[1])) Object.assign(patch, { eraId: e.id, window: [e.from, e.to] });
        this.store.set(patch);
      },
      flyTo: (c, z) => this.map.flyTo({ center: c, zoom: z ?? Math.max(this.map.getZoom(), 3), speed: 1.2, essential: true }),
      switchMode: (id, payload) => {
        this.store.set({ modeId: id });
        this.activate(id);
        if (payload) setTimeout(() => this.modes.find(m => m.id === id)?.receive?.(payload), 0);
      },
      fetchJSON: <T,>(url: string) => {
        if (!this.jsonCache.has(url)) this.jsonCache.set(url, fetch(v(base + url)).then(r => { if (!r.ok) throw new Error(url); return r.json(); }));
        return this.jsonCache.get(url) as Promise<T>;
      },
    };

    this.timeline = new Timeline(this.els.timeline, {
      store: this.store, t: this.t, tx: this.tx, formatYear: this.ctx.formatYear,
      density: () => this.active?.density() ?? new Map(),
    });

    for (const m of this.modes.filter(m => !m.disabled)) await m.init(this.ctx);
    // Devlet adları ve şehirler mod katmanlarının üstünde: etiket çakışmasında öncelik onlarda
    for (const id of ['hist-ghost', 'hist-labels', 'cities-dot', 'cities-label']) this.map.moveLayer(id);
    this.renderModeSwitch();
    this.activate(this.store.get().modeId);

    this.store.subscribe((s, ch) => this.onChange(s, ch));
    // Mobilde haritaya dokununca sol çekmece kapansın
    this.map.on('click', () => { if (window.innerWidth <= 900 && this.store.get().leftOpen) this.store.set({ leftOpen: false }); });
    this.applyLayerVisibility();
    this.applyPanels();
    await this.borders.setYear(this.store.get().year);
    this.cities.update(this.store.get().year, this.store.get().lang);
    this.active?.update(this.store.get().year);
    this.renderHud();
    this.root.classList.add('ready');
  }

  private onChange(s: AppState, ch: Set<keyof AppState>): void {
    if (ch.has('year')) {
      void this.borders.setYear(s.year);
      this.cities.update(s.year, s.lang);
      this.active?.update(s.year);
      this.renderHud();
      this.writeHash();
    }
    if (ch.has('lang')) {
      this.borders.setLang(s.lang);
      this.cities.update(s.year, s.lang);
      document.documentElement.lang = s.lang;
      this.renderTop();
      this.renderModeSwitch();
      this.active?.renderLeft(this.els.left);
      this.active?.renderRight(this.els.right);
      this.active?.update(s.year);
      this.renderHud(); this.renderLegend();
      this.writeHash();
    }
    if (ch.has('focus')) {
      this.borders.setFocus(s.focus.flatMap(f => f.members));
      this.active?.update(s.year);
      this.timeline.refreshDensity();
      this.renderHud();
    }
    if (ch.has('projection')) {
      this.map.setProjection({ type: s.projection });
      this.renderTop();
    }
    if (ch.has('showBorders') || ch.has('showModern') || ch.has('showLabels') || ch.has('showCities')) this.applyLayerVisibility();
    if (ch.has('leftOpen') || ch.has('rightOpen')) this.applyPanels();
    if (ch.has('modeId')) this.activate(s.modeId);
    savePrefs(s);
  }

  private writeHash(): void {
    const s = this.store.get();
    const h = `y=${s.year}${s.lang !== 'tr' ? '&lang=' + s.lang : ''}`;
    if (location.hash.slice(1) !== h) history.replaceState(null, '', '#' + h);
  }

  private activate(id: string): void {
    const m = this.modes.find(x => x.id === id && !x.disabled) ?? this.modes.find(x => !x.disabled)!;
    if (this.active === m) return;
    this.active?.deactivate();
    this.active = m;
    m.activate();
    m.renderLeft(this.els.left);
    m.renderRight(this.els.right);
    m.update(this.store.get().year);
    this.timeline.refreshDensity();
    this.renderLegend();
    this.renderModeSwitch();
    if (this.ctx) this.renderHud();
  }

  private applyLayerVisibility(): void {
    const s = this.store.get();
    this.borders.setVisible(s.showBorders, s.showLabels);
    this.cities.setVisible(s.showCities);
    this.map.setLayoutProperty('modern', 'visibility', s.showModern ? 'visible' : 'none');
    this.root.querySelectorAll<HTMLInputElement>('[data-layer]').forEach(i => { i.checked = !!s[i.dataset.layer as 'showBorders']; });
  }

  private applyPanels(): void {
    const s = this.store.get();
    this.root.classList.toggle('left-closed', !s.leftOpen);
    this.root.classList.toggle('right-closed', !s.rightOpen);
    setTimeout(() => { this.map?.resize(); this.timeline?.draw(); }, 260);
  }

  // ─── Kabuk ───
  private buildShell(): void {
    this.root.innerHTML = `
      <header class="topbar"></header>
      <main class="workspace">
        <aside class="panel panel-left"></aside>
        <section class="map-stage">
          <div class="map"></div>
          <div class="hud"></div>
          <div class="map-legend"></div>
          <div class="map-tools">
            <button class="icon-btn" data-act="zin">${ICONS.plus}</button>
            <button class="icon-btn" data-act="zout">${ICONS.minus}</button>
            <button class="icon-btn" data-act="reset">${ICONS.reset}</button>
            <div class="layer-pop">
              <button class="icon-btn" data-act="layers">${ICONS.layers}</button>
              <div class="layer-menu"></div>
            </div>
          </div>
          <div class="attrib"></div>
        </section>
        <aside class="panel panel-right"></aside>
      </main>
      <footer class="timeline"></footer>`;
    const q = (s: string) => this.root.querySelector(s) as HTMLElement;
    this.els = { left: q('.panel-left'), right: q('.panel-right'), map: q('.map'), hud: q('.hud'), legend: q('.map-legend'), timeline: q('.timeline'), modes: q('.topbar'), top: q('.topbar') };
    this.renderTop();
    q('.map-tools').addEventListener('click', e => {
      const act = (e.target as HTMLElement).closest<HTMLElement>('[data-act]')?.dataset.act;
      if (act === 'zin') this.map.zoomIn();
      if (act === 'zout') this.map.zoomOut();
      if (act === 'reset') this.map.flyTo({ center: [30, 35], zoom: 1.6 });
      if (act === 'layers') q('.layer-pop').classList.toggle('open');
    });
  }

  private renderTop(): void {
    const s = this.store.get();
    const t = this.t;
    this.els.top.innerHTML = `
      <div class="brand">
        <button class="icon-btn ghost" data-top="left" title="${t('panel.left')}">${ICONS.left}</button>
        <div class="brand-emblem"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9.5"/><line x1="2.5" y1="12" x2="21.5" y2="12"/><line x1="12" y1="2.5" x2="12" y2="21.5"/><circle cx="12" cy="12" r="3.2" fill="currentColor" opacity="0.3"/></svg></div>
        <div class="brand-text"><h1>${t('app.title')}</h1><p>${t('app.subtitle')}</p></div>
      </div>
      <nav class="mode-switch"></nav>
      <div class="top-right">
        <div class="seg" role="group">
          <button class="${s.lang === 'tr' ? 'on' : ''}" data-lang="tr">TR</button>
          <button class="${s.lang === 'en' ? 'on' : ''}" data-lang="en">EN</button>
        </div>
        <button class="icon-btn" data-top="proj" title="${t(s.projection === 'globe' ? 'map.flat' : 'map.globe')}">${s.projection === 'globe' ? ICONS.flat : ICONS.globe}</button>
        <button class="icon-btn ghost" data-top="right" title="${t('panel.right')}">${ICONS.right}</button>
      </div>`;
    this.els.top.onclick = e => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-top],[data-lang],[data-mode]');
      if (!el) return;
      if (el.dataset.lang) this.store.set({ lang: el.dataset.lang as 'tr' | 'en' });
      if (el.dataset.top === 'proj') this.store.set({ projection: s.projection === 'globe' ? 'mercator' : 'globe' });
      if (el.dataset.top === 'left') this.store.set({ leftOpen: !this.store.get().leftOpen });
      if (el.dataset.top === 'right') this.store.set({ rightOpen: !this.store.get().rightOpen });
      if (el.dataset.mode) this.store.set({ modeId: el.dataset.mode });
    };
    const attrib = this.root.querySelector('.attrib');
    if (attrib) attrib.textContent = t('attrib');
    const menu = this.root.querySelector('.layer-menu');
    if (menu) {
      menu.innerHTML = `<div class="menu-title">${t('layers.title')}</div>` + (['showBorders', 'showModern', 'showLabels', 'showCities'] as const).map(k =>
        `<label class="check"><input type="checkbox" data-layer="${k}" ${s[k] ? 'checked' : ''}/><span>${t({ showBorders: 'layers.borders', showModern: 'layers.modern', showLabels: 'layers.labels', showCities: 'layers.cities' }[k])}</span></label>`).join('');
      menu.querySelectorAll<HTMLInputElement>('[data-layer]').forEach(i => i.onchange = () => this.store.set({ [i.dataset.layer!]: i.checked } as Partial<AppState>));
    }
    this.renderModeSwitch();
  }

  private renderModeSwitch(): void {
    const nav = this.root.querySelector('.mode-switch');
    if (!nav) return;
    const cur = this.active?.id;
    nav.innerHTML = this.modes.map(m => `<button class="mode-btn ${m.id === cur ? 'on' : ''}" ${m.disabled ? 'disabled' : `data-mode="${m.id}"`}>${m.icon}<span>${this.tx(m.label)}</span>${m.disabled ? `<em>${this.t('mode.soon')}</em>` : ''}</button>`).join('');
  }

  private renderHud(): void {
    const s = this.store.get();
    const era = eraOf(s.year);
    const items = this.active?.hud(s.year) ?? [];
    this.els.hud.innerHTML = `
      <div class="hud-year"><span class="hud-label">${this.t('hud.year')}</span><span class="hud-value">${this.ctx.formatYear(s.year)}</span><span class="hud-era">${this.tx(era.name)}</span></div>
      ${items.map(i => `<div class="hud-stat"><span class="hud-num">${i.value}</span><span class="hud-label">${i.label}</span></div>`).join('')}`;
  }

  private renderLegend(): void { this.els.legend.innerHTML = this.active?.legend() ?? ''; }
}
