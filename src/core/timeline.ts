// Alt zaman çizelgesi: çağ seçici + çağ içinde yakınlaştırma/kaydırma + yoğunluk histogramı + oynatma
import { ERAS, MIN_YEAR, MAX_YEAR } from './eras';
import type { AppState } from './types';
import type { Store } from './store';

const ICON = {
  play: '<svg viewBox="0 0 20 20"><path d="M6 4l10 6-10 6z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 20 20"><rect x="5" y="4" width="3.5" height="12" fill="currentColor"/><rect x="11.5" y="4" width="3.5" height="12" fill="currentColor"/></svg>',
};

export interface TimelineDeps {
  store: Store<AppState>;
  t: (k: string) => string;
  tx: (v: { tr: string; en: string }) => string;
  formatYear: (y: number) => string;
  density: () => Map<number, number>;
}

export class Timeline {
  private el: HTMLElement;
  private canvas!: HTMLCanvasElement;
  private handle!: HTMLElement;
  private bubble!: HTMLElement;
  private raf = 0;
  private lastTick = 0;
  private acc = 0;
  private densityCache: Map<number, number> = new Map();

  constructor(host: HTMLElement, private d: TimelineDeps) {
    this.el = host;
    this.build();
    d.store.subscribe((s, ch) => {
      if (ch.has('year') || ch.has('window') || ch.has('eraId') || ch.has('lang')) this.draw();
      if (ch.has('playing')) this.syncPlay();
      if (ch.has('lang')) this.build();
      if (ch.has('speed')) (this.el.querySelector('.tl-speed') as HTMLElement).textContent = `${s.speed}× ${d.t('tl.speed')}`;
    });
    window.addEventListener('resize', () => this.draw());
    window.addEventListener('keydown', e => this.onKey(e));
  }

  refreshDensity(): void { this.densityCache = this.d.density(); this.draw(); }

  private get s(): AppState { return this.d.store.get(); }

  private build(): void {
    const { t, tx } = this.d;
    const s = this.s;
    this.el.innerHTML = `
      <div class="tl-row">
        <div class="tl-controls">
          <button class="tl-btn tl-play" title="${t('tl.play')}">${s.playing ? ICON.pause : ICON.play}</button>
          <button class="tl-btn mono" data-step="-1">−1</button>
          <button class="tl-btn mono" data-step="1">+1</button>
          <button class="tl-btn mono tl-speed">${s.speed}× ${t('tl.speed')}</button>
        </div>
        <div class="tl-eras">${ERAS.map(e => `<button class="era-chip" data-era="${e.id}"><span>${tx(e.name)}</span><small>${this.d.formatYear(e.from)} – ${this.d.formatYear(e.to)}</small></button>`).join('')}</div>
        <div class="tl-controls">
          <button class="tl-btn mono" data-zoom="out" title="${t('tl.zoomOut')}">−</button>
          <button class="tl-btn mono" data-zoom="in" title="${t('tl.zoomIn')}">+</button>
        </div>
      </div>
      <div class="tl-track">
        <span class="tl-edge tl-edge-l mono"></span>
        <div class="tl-canvas-wrap">
          <canvas></canvas>
          <div class="tl-handle"><div class="tl-bubble mono"></div></div>
        </div>
        <span class="tl-edge tl-edge-r mono"></span>
      </div>
      <div class="tl-hint">${t('tl.hint')}</div>`;
    this.canvas = this.el.querySelector('canvas')!;
    this.handle = this.el.querySelector('.tl-handle')!;
    this.bubble = this.el.querySelector('.tl-bubble')!;

    this.el.querySelector('.tl-play')!.addEventListener('click', () => this.d.store.set({ playing: !this.s.playing }));
    this.el.querySelectorAll<HTMLElement>('[data-step]').forEach(b => b.addEventListener('click', () => this.step(+b.dataset.step!)));
    this.el.querySelector('.tl-speed')!.addEventListener('click', () => {
      const speeds = [1, 2, 5, 10, 25, 50];
      this.d.store.set({ speed: speeds[(speeds.indexOf(this.s.speed) + 1) % speeds.length] });
    });
    this.el.querySelectorAll<HTMLElement>('[data-era]').forEach(b => b.addEventListener('click', () => {
      const era = ERAS.find(e => e.id === b.dataset.era)!;
      this.d.store.set({ eraId: era.id, window: [era.from, era.to], year: era.start });
    }));
    this.el.querySelectorAll<HTMLElement>('[data-zoom]').forEach(b => b.addEventListener('click', () => this.zoom(b.dataset.zoom === 'in' ? 0.6 : 1 / 0.6, this.s.year)));

    const wrap = this.el.querySelector('.tl-canvas-wrap') as HTMLElement;
    let mode: 'year' | 'pan' | null = null, startX = 0, startWin: [number, number] = [0, 0];
    wrap.addEventListener('pointerdown', e => {
      const r = wrap.getBoundingClientRect();
      mode = e.clientY - r.top > r.height - 16 ? 'pan' : 'year';
      startX = e.clientX; startWin = [...this.s.window];
      wrap.setPointerCapture(e.pointerId);
      if (mode === 'year') this.setFromX(e.clientX);
      this.d.store.set({ playing: false });
    });
    wrap.addEventListener('pointermove', e => {
      if (!mode) return;
      if (mode === 'year') this.setFromX(e.clientX);
      else {
        const r = wrap.getBoundingClientRect();
        const span = startWin[1] - startWin[0];
        const dy = Math.round(-(e.clientX - startX) / r.width * span);
        this.setWindow([startWin[0] + dy, startWin[1] + dy]);
      }
    });
    wrap.addEventListener('pointerup', () => { mode = null; });
    wrap.addEventListener('wheel', e => {
      e.preventDefault();
      const r = wrap.getBoundingClientRect();
      const [a, b] = this.s.window;
      const at = a + (e.clientX - r.left) / r.width * (b - a);
      this.zoom(e.deltaY < 0 ? 0.8 : 1.25, at);
    }, { passive: false });
    this.draw();
  }

  private era() { return ERAS.find(e => e.id === this.s.eraId) ?? ERAS[0]; }

  private setWindow([a, b]: [number, number]): void {
    const era = this.era();
    const span = b - a;
    if (a < era.from) { a = era.from; b = a + span; }
    if (b > era.to) { b = era.to; a = Math.max(era.from, b - span); }
    this.d.store.set({ window: [Math.round(a), Math.round(b)] });
  }

  private zoom(factor: number, around: number): void {
    const era = this.era();
    const [a, b] = this.s.window;
    const span = Math.max(12, Math.min(era.to - era.from, (b - a) * factor));
    const ratio = (around - a) / (b - a);
    this.setWindow([around - ratio * span, around - ratio * span + span]);
  }

  private setFromX(x: number): void {
    const r = this.canvas.getBoundingClientRect();
    const [a, b] = this.s.window;
    const y = Math.round(a + Math.max(0, Math.min(1, (x - r.left) / r.width)) * (b - a));
    this.d.store.set({ year: y });
  }

  step(n: number): void {
    const s = this.s;
    let y = Math.max(MIN_YEAR, Math.min(MAX_YEAR, s.year + n));
    const era = this.era();
    const patch: Partial<AppState> = { year: y };
    // Çağ sınırını geçince sonraki/önceki çağa geç
    if (y >= era.to && y < MAX_YEAR) { const ne = ERAS[ERAS.indexOf(era) + 1]; if (ne) Object.assign(patch, { eraId: ne.id, window: [ne.from, ne.to] }); }
    if (y < era.from) { const pe = ERAS[ERAS.indexOf(era) - 1]; if (pe) Object.assign(patch, { eraId: pe.id, window: [pe.from, pe.to] }); else y = era.from; }
    // Pencere dışına çıkınca kaydır
    const w = (patch.window as [number, number]) ?? s.window;
    if (!patch.window && (y > w[1] || y < w[0])) { const span = w[1] - w[0]; const a = y > w[1] ? y - span * 0.1 : y - span * 0.9; patch.window = [Math.round(a), Math.round(a + span)]; }
    this.d.store.set(patch);
    if (y >= MAX_YEAR) this.d.store.set({ playing: false });
  }

  private syncPlay(): void {
    const btn = this.el.querySelector('.tl-play') as HTMLElement;
    btn.innerHTML = this.s.playing ? ICON.pause : ICON.play;
    btn.title = this.d.t(this.s.playing ? 'tl.pause' : 'tl.play');
    cancelAnimationFrame(this.raf);
    if (!this.s.playing) return;
    this.lastTick = performance.now(); this.acc = 0;
    const tick = (now: number) => {
      this.acc += (now - this.lastTick) / 1000 * this.s.speed;
      this.lastTick = now;
      if (this.acc >= 1) { const n = Math.floor(this.acc); this.acc -= n; this.step(n); }
      if (this.s.playing) this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  private onKey(e: KeyboardEvent): void {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === 'ArrowRight') { this.step(e.shiftKey ? 10 : 1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { this.step(e.shiftKey ? -10 : -1); e.preventDefault(); }
    else if (e.key === ' ') { this.d.store.set({ playing: !this.s.playing }); e.preventDefault(); }
  }

  draw(): void {
    if (!this.canvas) return;
    const s = this.s;
    this.el.querySelectorAll<HTMLElement>('[data-era]').forEach(b => b.classList.toggle('active', b.dataset.era === s.eraId));
    const [a, b] = s.window;
    (this.el.querySelector('.tl-edge-l') as HTMLElement).textContent = this.d.formatYear(a);
    (this.el.querySelector('.tl-edge-r') as HTMLElement).textContent = this.d.formatYear(b);
    const dpr = window.devicePixelRatio || 1;
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w) return;
    this.canvas.width = w * dpr; this.canvas.height = h * dpr;
    const g = this.canvas.getContext('2d')!;
    g.scale(dpr, dpr);
    g.clearRect(0, 0, w, h);
    const span = b - a;
    const x = (y: number) => (y - a) / span * w;
    // Histogram
    const barW = Math.max(2, w / span);
    const bins = Math.min(span, Math.floor(w / 3));
    const per = span / bins;
    const vals: number[] = [];
    let max = 1;
    for (let i = 0; i < bins; i++) {
      let v = 0;
      const y0 = Math.floor(a + i * per), y1 = Math.floor(a + (i + 1) * per);
      for (let y = y0; y < Math.max(y1, y0 + 1); y++) v = Math.max(v, this.densityCache.get(y) ?? 0);
      vals.push(v); if (v > max) max = v;
    }
    const histH = h - 20;
    for (let i = 0; i < bins; i++) {
      const v = vals[i]; if (!v) continue;
      const bh = Math.max(2, Math.sqrt(v / max) * histH);
      const yr = a + (i + 0.5) * per;
      g.fillStyle = yr <= s.year ? 'rgba(226,183,114,0.55)' : 'rgba(148,163,184,0.28)';
      g.fillRect(i * (w / bins), histH - bh + 2, Math.max(1, w / bins - 1), bh);
    }
    void barW;
    // Eksen + tik
    g.fillStyle = 'rgba(148,163,184,0.10)';
    g.fillRect(0, h - 16, w, 16);
    g.fillStyle = 'rgba(226,183,114,0.75)';
    g.fillRect(0, h - 17, Math.max(0, x(s.year)), 2);
    const steps = [1, 2, 5, 10, 25, 50, 100, 200, 250, 500, 1000];
    const stepY = steps.find(st => span / st <= w / 70) ?? 1000;
    g.font = '10px "JetBrains Mono", monospace';
    g.textAlign = 'center';
    for (let y = Math.ceil(a / stepY) * stepY; y <= b; y += stepY) {
      const px = x(y);
      g.fillStyle = 'rgba(148,163,184,0.35)';
      g.fillRect(px, h - 16, 1, 4);
      g.fillStyle = 'rgba(148,163,184,0.65)';
      g.fillText(this.d.formatYear(y), px, h - 4);
    }
    // Tutamaç
    const hx = Math.max(0, Math.min(w, x(s.year)));
    this.handle.style.left = `${hx}px`;
    this.handle.style.display = s.year >= a && s.year <= b ? '' : 'none';
    this.bubble.textContent = this.d.formatYear(s.year);
  }
}
