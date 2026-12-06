// Devletler modu: amaç sınırları görmek. Yıl yıl sınır değişimleri, önceki yılın "hayalet" sınırı,
// devlet kartı (toprak grafiği + değişim geçmişi) ve her değişimi ilgili savaşa (Çatışma modu) bağlama.
import type { MapLayerMouseEvent } from 'maplibre-gl';
import type { AppContext, HudItem, Mode, PolityFocus } from '../../core/types';
import { extendDict } from '../../core/i18n';
import { POLITY_PALETTE } from '../../core/borders';
import { wikiSummary } from '../conflicts/wiki';

interface PolityRow { n: string; tr: string; wp: string; c: number; r: [number, number, number][] }
type Kind = 'new' | 'grow' | 'shrink' | 'end';
interface Change { n: string; kind: Kind; a: number; d: number }
interface ConflictLite { id: string; n: { en: string; tr: string }; s: number; e: number; ys?: number[]; ty: string; pol: string[]; cur: 0 | 1 }
interface SearchItem { id: string; tr: string; en: string; aka: string[]; m: string[]; f?: number; t?: number; c: number }

extendDict({
  'pm.mode': { tr: 'Devletler', en: 'Polities' },
  'pm.search': { tr: 'Devlet ara… (ör. Osmanlı, Roma)', en: 'Search a polity… (e.g. Ottoman, Rome)' },
  'pm.alive': { tr: 'Bu yıl var olan devletler · {n}', en: 'Polities in this year · {n}' },
  'pm.filter': { tr: 'Listede süz…', en: 'Filter list…' },
  'pm.changes': { tr: 'Sınır değişimleri · {y}', en: 'Border changes · {y}' },
  'pm.noChange': { tr: 'Bu yıl kayıtlı bir sınır değişimi yok.', en: 'No recorded border change this year.' },
  'pm.prev': { tr: '◀ Önceki değişim', en: '◀ Previous change' },
  'pm.next': { tr: 'Sonraki değişim ▶', en: 'Next change ▶' },
  'pm.k.new': { tr: 'Kuruldu / sahneye çıktı', en: 'Founded / appears' },
  'pm.k.grow': { tr: 'Genişledi', en: 'Expanded' },
  'pm.k.shrink': { tr: 'Küçüldü', en: 'Contracted' },
  'pm.k.end': { tr: 'Sona erdi', en: 'Ended' },
  'pm.related': { tr: 'İlgili savaş', en: 'Related war' },
  'pm.openConflict': { tr: 'Çatışma modunda aç', en: 'Open in Conflicts' },
  'pm.back': { tr: '← Değişim listesine dön', en: '← Back to changes' },
  'pm.area': { tr: 'Toprak (bu yıl)', en: 'Territory (this year)' },
  'pm.peak': { tr: 'En geniş hali', en: 'Peak extent' },
  'pm.span': { tr: 'Haritadaki dönemi', en: 'Mapped period' },
  'pm.history': { tr: 'Sınır geçmişi · {n} değişim', en: 'Border history · {n} changes' },
  'pm.notAlive': { tr: 'Bu devlet seçili yılda haritada yok.', en: 'This polity is not on the map in the selected year.' },
  'pm.goPeak': { tr: 'En geniş yılına git', en: 'Go to peak year' },
  'pm.wiki': { tr: 'Wikipedia\'da oku', en: 'Read on Wikipedia' },
  'pm.hud.polities': { tr: 'DEVLET', en: 'POLITIES' },
  'pm.hud.changes': { tr: 'SINIR DEĞİŞİMİ', en: 'BORDER CHANGES' },
  'pm.lg.changed': { tr: 'Bu yıl sınırı değişen devlet', en: 'Border changed this year' },
  'pm.lg.ghost': { tr: 'Bir önceki yılın sınırı', en: 'Previous year\'s border' },
  'pm.lg.borders': { tr: 'Dönemin sınırları', en: 'Period borders' },
  'pm.lg.modern': { tr: 'Günümüz sınırları', en: 'Modern borders' },
  'pm.km': { tr: '{n} km²', en: '{n} km²' },
  'pm.note': { tr: 'Sınırlar Cliopatria (Seshat) veri setinden gelir; bir dönemin sınırı bir sonraki kayda kadar sabit kabul edilir. İlgili savaşlar, devletin o yıl ya da hemen öncesinde katıldığı çatışmalardır; değişimin tek nedeni olduklarını göstermez.', en: 'Borders come from Cliopatria (Seshat); each period\'s border holds until the next record. Related wars are conflicts the polity was in that year or just before; they are not necessarily the sole cause of the change.' },
  'pm.showBorders': { tr: 'Sınırlara etkisini gör', en: 'See effect on borders' },
});

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const norm = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i');
const KIND_ICON: Record<Kind, string> = { new: '＋', grow: '▲', shrink: '▼', end: '✕' };
const KIND_COLOR: Record<Kind, string> = { new: '#8fd19e', grow: '#ffd27a', shrink: '#ff8a6b', end: '#94a3b8' };

export class PolityMode implements Mode {
  id = 'polities';
  label = { tr: 'Devletler', en: 'Polities' };
  icon = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 5l5-2 4 2 5-2v12l-5 2-4-2-5 2z"/><path d="M8 3v12M12 5v12" stroke-dasharray="2 2"/></svg>';

  private ctx!: AppContext;
  private rows = new Map<string, PolityRow>();
  private changesByYear = new Map<number, Change[]>();
  private changeYears: number[] = [];
  private conflicts: ConflictLite[] = [];
  private searchIdx: SearchItem[] = [];
  private changeDensity = new Map<number, number>();
  private selected: { label: { tr: string; en: string }; members: string[] } | null = null;
  private left!: HTMLElement;
  private right!: HTMLElement;
  private year = 0;
  private listFilter = '';
  private ghostReq = 0;
  private active = false;
  private onMapClick = (e: MapLayerMouseEvent) => {
    const f = e.features?.[0];
    if (f) this.selectPolities([f.properties!.n as string]);
  };

  async init(ctx: AppContext): Promise<void> {
    this.ctx = ctx;
    const [rows, conflicts, search] = await Promise.all([
      ctx.fetchJSON<PolityRow[]>('data/polity-rows.json'),
      ctx.fetchJSON<ConflictLite[]>('data/conflicts/index.json'),
      ctx.fetchJSON<SearchItem[]>('data/search-polities.json'),
    ]);
    for (const r of rows) this.rows.set(r.n, r);
    this.conflicts = conflicts;
    this.searchIdx = search;
    // Yıl yıl değişimler: yeni dönem başlangıcı (alan farkı ≥ %0,3) ya da devletin sona ermesi
    for (const p of rows) {
      for (let i = 0; i < p.r.length; i++) {
        const [f, , a] = p.r[i];
        const prev = p.r[i - 1];
        let ch: Change | null = null;
        if (!prev || prev[1] < f - 1) ch = { n: p.n, kind: 'new', a, d: a };
        else { const d = a - prev[2]; if (Math.abs(d) / Math.max(1, prev[2]) >= 0.003) ch = { n: p.n, kind: d > 0 ? 'grow' : 'shrink', a, d }; }
        if (ch) this.push(f, ch);
        const next = p.r[i + 1];
        if (!next || next[0] > p.r[i][1] + 1) this.push(p.r[i][1] + 1, { n: p.n, kind: 'end', a: 0, d: -a });
      }
    }
    this.changeYears = [...this.changesByYear.keys()].sort((a, b) => a - b);
    for (const [y, list] of this.changesByYear) this.changeDensity.set(y, list.length);
  }

  private push(y: number, c: Change): void {
    if (y > 2024 || y < -3400) return;
    if (!this.changesByYear.has(y)) this.changesByYear.set(y, []);
    this.changesByYear.get(y)!.push(c);
  }

  private name(n: string): string {
    const r = this.rows.get(n);
    const lang = this.ctx.store.get().lang;
    return (lang === 'tr' && r?.tr) || n.replace(/^\((.*)\)$/, '$1');
  }

  private fmt(n: number): string { return Math.round(n).toLocaleString(this.ctx.store.get().lang === 'tr' ? 'tr-TR' : 'en-US'); }

  // ─── Mod yaşam döngüsü ───
  activate(): void {
    this.active = true;
    this.ctx.borders.setEmphasis(true);
    this.ctx.borders.onActiveChange = () => this.renderAliveList();
    this.ctx.map.on('click', 'hist-fill', this.onMapClick);
    this.ctx.map.on('mouseenter', 'hist-fill', this.cursorOn);
    this.ctx.map.on('mouseleave', 'hist-fill', this.cursorOff);
  }

  deactivate(): void {
    this.active = false;
    this.ctx.borders.setEmphasis(false);
    this.ctx.borders.onActiveChange = null;
    this.ctx.borders.setChanged([]);
    this.ctx.borders.setGhost([]);
    this.ctx.map.off('click', 'hist-fill', this.onMapClick);
    this.ctx.map.off('mouseenter', 'hist-fill', this.cursorOn);
    this.ctx.map.off('mouseleave', 'hist-fill', this.cursorOff);
    this.ctx.map.getCanvas().style.cursor = '';
  }

  private cursorOn = () => { this.ctx.map.getCanvas().style.cursor = 'pointer'; };
  private cursorOff = () => { this.ctx.map.getCanvas().style.cursor = ''; };

  density(): Map<number, number> {
    if (!this.selected) return this.changeDensity;
    const d = new Map<number, number>();
    const set = new Set(this.selected.members);
    for (const [y, list] of this.changesByYear) { const n = list.filter(c => set.has(c.n)).length; if (n) d.set(y, n * 4); }
    return d;
  }

  hud(year: number): HudItem[] {
    const t = this.ctx.t;
    return [
      { value: String(this.ctx.borders.active.length), label: t('pm.hud.polities') },
      { value: String(this.changesAt(year).length), label: t('pm.hud.changes') },
    ];
  }

  legend(): string {
    const t = this.ctx.t;
    return `<div class="lg-row">
      <span class="lg-item"><i class="lg-chg"></i>${t('pm.lg.changed')}</span>
      <span class="lg-item"><i class="lg-ghost"></i>${t('pm.lg.ghost')}</span>
      <span class="lg-item"><i class="border-hist"></i>${t('pm.lg.borders')}</span>
      <span class="lg-item"><i class="border-modern"></i>${t('pm.lg.modern')}</span>
    </div>`;
  }

  receive(payload: Record<string, unknown>): void {
    const list = (payload.polities as string[] | undefined) ?? (payload.polity ? [payload.polity as string] : []);
    if (list.length) this.selectPolities(list.filter(n => this.rows.has(n)));
  }

  private changesAt(year: number): Change[] {
    const list = this.changesByYear.get(year) ?? [];
    if (!this.selected) return list;
    const set = new Set(this.selected.members);
    return list.filter(c => set.has(c.n));
  }

  update(year: number): void {
    this.year = year;
    if (!this.active) return;
    const changes = this.changesAt(year);
    this.ctx.borders.setChanged(changes.filter(c => c.kind !== 'end').map(c => c.n));
    void this.updateGhost(year, changes);
    if (this.selected) this.renderCard(); else this.renderChanges();
    this.renderAliveList();
  }

  private async updateGhost(year: number, changes: Change[]): Promise<void> {
    const id = ++this.ghostReq;
    const names = new Set(changes.filter(c => c.kind !== 'new').slice(0, 60).map(c => c.n));
    if (!names.size) { this.ctx.borders.setGhost([]); return; }
    const prev = await this.ctx.borders.featuresAt(year - 1);
    if (id !== this.ghostReq) return;
    this.ctx.borders.setGhost(prev.filter(f => names.has(f.properties.n)));
  }

  /** Devletin o yıl ya da hemen öncesinde katıldığı savaşlar */
  private related(members: string[], year: number, max = 3): ConflictLite[] {
    const set = new Set(members);
    return this.conflicts
      .filter(c => c.pol.some(p => set.has(p)) && c.s <= year && (c.ys ? c.ys.some(y => y >= year - 3 && y <= year) : c.e >= year - 3))
      .sort((a, b) => (b.cur - a.cur) || (Math.abs(a.e - year) - Math.abs(b.e - year)))
      .slice(0, max);
  }

  // ─── Sol panel ───
  renderLeft(el: HTMLElement): void {
    this.left = el;
    const { t } = this.ctx;
    el.innerHTML = `
      <div class="panel-scroll">
        <div class="search-box">
          <svg class="search-icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="9" r="6"/><line x1="13.5" y1="13.5" x2="18" y2="18"/></svg>
          <input type="search" class="pm-search" placeholder="${t('pm.search')}" autocomplete="off" />
          <div class="search-results hidden"></div>
        </div>
        <section class="block">
          <h3 class="pm-alive-title"></h3>
          <input class="select pm-filter" placeholder="${t('pm.filter')}" value="${esc(this.listFilter)}" />
          <ol class="alive-list"></ol>
        </section>
        <p class="data-note">${t('pm.note')}</p>
      </div>`;
    const input = el.querySelector('.pm-search') as HTMLInputElement;
    const box = el.querySelector('.search-results') as HTMLElement;
    input.addEventListener('input', () => this.renderSearch(input.value, box));
    input.addEventListener('keydown', e => { if (e.key === 'Enter') (box.querySelector('[data-pick]') as HTMLElement | null)?.click(); if (e.key === 'Escape') box.classList.add('hidden'); });
    box.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-pick]');
      if (!b) return;
      const s = this.searchIdx.find(x => x.id === b.dataset.pick);
      box.classList.add('hidden'); input.value = '';
      if (s) this.selectPolities(s.m, { tr: s.tr || s.en, en: s.en }, true);
    });
    document.addEventListener('click', e => { if (!el.querySelector('.search-box')?.contains(e.target as Node)) box.classList.add('hidden'); });
    (el.querySelector('.pm-filter') as HTMLInputElement).addEventListener('input', ev => { this.listFilter = (ev.target as HTMLInputElement).value; this.renderAliveList(); });
    el.querySelector('.alive-list')!.addEventListener('click', e => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-n]');
      if (b) this.selectPolities([b.dataset.n!], undefined, true);
    });
    this.renderAliveList();
  }

  private renderSearch(q: string, box: HTMLElement): void {
    const { tx, formatYear } = this.ctx;
    const nq = norm(q.trim());
    if (nq.length < 2) { box.classList.add('hidden'); return; }
    const res = this.searchIdx.filter(s => [s.tr, s.en, ...s.aka].some(x => x && norm(x).includes(nq)))
      .sort((a, b) => (+b.id.startsWith('g:') - +a.id.startsWith('g:')) || (b.m.length - a.m.length)).slice(0, 10);
    box.innerHTML = res.map(s => `<button class="sr-item" data-pick="${esc(s.id)}"><span class="sr-name">${esc(tx({ tr: s.tr, en: s.en }) || s.en)}</span>
      <span class="sr-meta">${s.f != null ? `${formatYear(s.f)} – ${formatYear(s.t!)}` : `${s.m.length}`}</span></button>`).join('') || `<div class="sr-empty">—</div>`;
    box.classList.remove('hidden');
  }

  private renderAliveList(): void {
    const ol = this.left?.querySelector('.alive-list');
    if (!ol) return;
    const nq = norm(this.listFilter.trim());
    const act = [...this.ctx.borders.active].sort((a, b) => b.a - a.a);
    const shown = act.filter(p => !nq || norm(this.name(p.n)).includes(nq) || norm(p.n).includes(nq)).slice(0, 120);
    (this.left.querySelector('.pm-alive-title') as HTMLElement).textContent = this.ctx.t('pm.alive', { n: act.length });
    const sel = new Set(this.selected?.members ?? []);
    ol.innerHTML = shown.map(p => `<li><button data-n="${esc(p.n)}" class="${sel.has(p.n) ? 'on' : ''}"><i class="dot" style="--c:${POLITY_PALETTE[p.c] ?? '#999'}"></i><span>${esc(this.name(p.n))}</span><em class="mono">${this.fmt(p.a / 1000)}k</em></button></li>`).join('');
  }

  // ─── Sağ panel ───
  renderRight(el: HTMLElement): void {
    this.right = el;
    if (this.selected) this.renderCard(); else this.renderChanges();
  }

  private navButtons(): string {
    const { t } = this.ctx;
    return `<div class="pm-nav"><button class="btn ghost" data-nav="-1">${t('pm.prev')}</button><button class="btn ghost" data-nav="1">${t('pm.next')}</button></div>`;
  }

  private bindNav(): void {
    this.right.querySelectorAll<HTMLElement>('[data-nav]').forEach(b => b.addEventListener('click', () => this.jumpChange(+b.dataset.nav!)));
  }

  private jumpChange(dir: number): void {
    const set = this.selected ? new Set(this.selected.members) : null;
    const years = set ? this.changeYears.filter(y => (this.changesByYear.get(y) ?? []).some(c => set.has(c.n))) : this.changeYears;
    const y = this.year;
    const target = dir > 0 ? years.find(v => v > y) : [...years].reverse().find(v => v < y);
    if (target != null) this.ctx.goToYear(target);
  }

  private changeItem(c: Change): string {
    const { t, tx } = this.ctx;
    const rel = c.kind === 'new' ? [] : this.related([c.n], this.year, 2);
    const delta = c.kind === 'grow' || c.kind === 'shrink' ? `<em class="mono" style="color:${KIND_COLOR[c.kind]}">${c.d > 0 ? '+' : '−'}${this.fmt(Math.abs(c.d))} km²</em>` : '';
    return `<li class="chg-item">
      <button class="chg-main" data-sel="${esc(c.n)}"><i class="chg-icon" style="color:${KIND_COLOR[c.kind]}">${KIND_ICON[c.kind]}</i>
        <span class="chg-name">${esc(this.name(c.n))}</span><span class="chg-kind">${t('pm.k.' + c.kind)}</span>${delta}</button>
      ${rel.map(r => `<button class="rel-chip" data-conf="${esc(r.id)}" title="${t('pm.openConflict')}">⚔ ${esc(tx(r.n))} <span class="mono">${this.ctx.formatYear(r.s)}</span></button>`).join('')}
    </li>`;
  }

  private bindItems(root: HTMLElement): void {
    root.querySelectorAll<HTMLElement>('[data-sel]').forEach(b => b.addEventListener('click', () => this.selectPolities([b.dataset.sel!])));
    root.querySelectorAll<HTMLElement>('[data-conf]').forEach(b => b.addEventListener('click', () => this.ctx.switchMode('conflicts', { select: b.dataset.conf })));
  }

  private renderChanges(): void {
    if (!this.right) return;
    const { t, formatYear } = this.ctx;
    const list = this.changesAt(this.year);
    const order: Record<Kind, number> = { grow: 0, shrink: 1, new: 2, end: 3 };
    const sorted = [...list].sort((a, b) => order[a.kind] - order[b.kind] || Math.abs(b.d) - Math.abs(a.d));
    this.right.innerHTML = `
      <div class="panel-scroll">
        <div class="list-head"><h3>${t('pm.changes', { y: formatYear(this.year) })}</h3><span class="count">${list.length}</span></div>
        ${this.navButtons()}
        ${sorted.length ? `<ul class="chg-list">${sorted.slice(0, 150).map(c => this.changeItem(c)).join('')}</ul>` : `<p class="muted pad">${t('pm.noChange')}</p>`}
      </div>`;
    this.bindNav();
    this.bindItems(this.right);
  }

  private selectPolities(members: string[], label?: { tr: string; en: string }, fly = false): void {
    if (!members.length) return;
    const lbl = label ?? { tr: this.name(members[0]), en: members[0] };
    this.selected = { label: lbl, members };
    const focus: PolityFocus = { id: 'pm:' + members.join('|'), label: lbl, members };
    this.ctx.store.set({ focus: [focus], rightOpen: true });
    // Seçili yılda yoksa en geniş yılına git
    const rows = members.flatMap(n => this.rows.get(n)?.r ?? []);
    const alive = rows.some(r => r[0] <= this.year && r[1] >= this.year);
    if (!alive && rows.length) { const peak = rows.reduce((a, b) => (b[2] > a[2] ? b : a)); this.ctx.goToYear(peak[0]); }
    this.renderCard();
    this.renderAliveList();
    if (fly) setTimeout(() => this.flyToSelected(), 350);
  }

  private flyToSelected(): void {
    if (!this.selected) return;
    const b = this.ctx.borders.boundsOf(this.selected.members);
    if (b) this.ctx.map.fitBounds([[b[0], b[1]], [b[2], b[3]]], { padding: 60, maxZoom: 6, duration: 900 });
  }

  private sparkline(rows: [number, number, number][]): string {
    if (!rows.length) return '';
    const w = 300, h = 70;
    const x0 = rows[0][0], x1 = Math.max(rows[rows.length - 1][1], x0 + 1);
    const max = Math.max(...rows.map(r => r[2]));
    const X = (y: number) => ((y - x0) / (x1 - x0)) * w;
    const Y = (a: number) => h - 4 - (a / max) * (h - 10);
    let d = '';
    for (const r of rows) d += `${d ? 'L' : 'M'}${X(r[0]).toFixed(1)},${Y(r[2]).toFixed(1)} L${X(r[1] + 1).toFixed(1)},${Y(r[2]).toFixed(1)} `;
    const cx = X(Math.min(Math.max(this.year, x0), x1));
    return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
      <path d="${d} L${w},${h} L0,${h} Z" fill="rgba(226,183,114,0.14)" stroke="none"/>
      <path d="${d}" fill="none" stroke="#e2b772" stroke-width="1.5"/>
      <line x1="${cx}" x2="${cx}" y1="0" y2="${h}" stroke="#fff" stroke-dasharray="2 2" stroke-width="1"/>
    </svg><div class="spark-axis mono"><span>${this.ctx.formatYear(x0)}</span><span>${this.ctx.formatYear(x1)}</span></div>`;
  }

  private renderCard(): void {
    if (!this.right || !this.selected) return;
    const { t, tx, formatYear } = this.ctx;
    const sel = this.selected;
    const rows = sel.members.flatMap(n => (this.rows.get(n)?.r ?? []).map(r => [...r, n] as [number, number, number, string])).sort((a, b) => a[0] - b[0]);
    // Birden çok üye varsa (grup) yıl başına toplam alan
    const merged: [number, number, number][] = [];
    if (sel.members.length === 1) for (const r of rows) merged.push([r[0], r[1], r[2]]);
    else {
      const ys = [...new Set(rows.flatMap(r => [r[0], r[1] + 1]))].sort((a, b) => a - b);
      for (let i = 0; i < ys.length - 1; i++) {
        const a = rows.filter(r => r[0] <= ys[i] && r[1] >= ys[i]).reduce((s, r) => s + r[2], 0);
        if (a) merged.push([ys[i], ys[i + 1] - 1, a]);
      }
    }
    const now = rows.filter(r => r[0] <= this.year && r[1] >= this.year).reduce((s, r) => s + r[2], 0);
    const peak = merged.reduce((a, b) => (b[2] > a[2] ? b : a), merged[0] ?? [0, 0, 0]);
    const set = new Set(sel.members);
    const hist = this.changeYears.flatMap(y => (this.changesByYear.get(y) ?? []).filter(c => set.has(c.n)).map(c => ({ y, c })));
    const wp = sel.members.length === 1 ? this.rows.get(sel.members[0])?.wp : '';
    this.right.innerHTML = `
      <div class="panel-scroll card-wrap">
        <button class="link-btn pm-back">${t('pm.back')}</button>
        <article class="card" style="--c:#e2b772">
          <div class="card-body">
            <div class="card-kicker"><span class="badge" style="--c:#e2b772">${t('pm.mode')}</span><span class="src">Cliopatria</span></div>
            <h2>${esc(tx(sel.label))}</h2>
            ${sel.label.en !== tx(sel.label) ? `<div class="card-alt">${esc(sel.label.en)}</div>` : ''}
            ${merged.length ? `<div class="card-years mono">${formatYear(merged[0][0])} – ${formatYear(merged[merged.length - 1][1])}</div>` : ''}
            <div class="kv"><span>${t('pm.area')}</span><b>${now ? t('pm.km', { n: this.fmt(now) }) : '—'}</b></div>
            ${peak ? `<div class="kv"><span>${t('pm.peak')}</span><button class="link-btn pm-peak">${t('pm.km', { n: this.fmt(peak[2]) })} · ${formatYear(peak[0])}</button></div>` : ''}
            ${!now ? `<p class="note">${t('pm.notAlive')}</p>` : ''}
            ${this.sparkline(merged)}
            ${this.navButtons()}
            <div class="card-summary pm-wiki"></div>
            <h4>${t('pm.history', { n: hist.length })}</h4>
            <ul class="pm-history">${hist.map(({ y, c }) => {
              const rel = c.kind === 'new' ? [] : this.related(sel.members, y, 2);
              return `<li class="${y === this.year ? 'now' : ''}"><button class="pm-hy" data-year="${y}"><span class="mono">${formatYear(y)}</span><i style="color:${KIND_COLOR[c.kind]}">${KIND_ICON[c.kind]}</i><span>${sel.members.length > 1 ? esc(this.name(c.n)) + ' · ' : ''}${t('pm.k.' + c.kind)}</span>${c.kind === 'grow' || c.kind === 'shrink' ? `<em class="mono">${c.d > 0 ? '+' : '−'}${this.fmt(Math.abs(c.d))}</em>` : ''}</button>
                ${rel.map(r => `<button class="rel-chip" data-conf="${esc(r.id)}">⚔ ${esc(tx(r.n))}</button>`).join('')}</li>`;
            }).join('')}</ul>
            <p class="note">${t('pm.note')}</p>
          </div>
        </article>
      </div>`;
    this.right.querySelector('.pm-back')!.addEventListener('click', () => { this.selected = null; this.ctx.store.set({ focus: [] }); this.renderChanges(); this.renderAliveList(); });
    this.right.querySelector('.pm-peak')?.addEventListener('click', () => { this.ctx.goToYear(peak[0]); setTimeout(() => this.flyToSelected(), 400); });
    this.right.querySelectorAll<HTMLElement>('.pm-hy').forEach(b => b.addEventListener('click', () => this.ctx.goToYear(+b.dataset.year!)));
    this.bindNav();
    this.bindItems(this.right);
    this.right.querySelector('.pm-history li.now')?.scrollIntoView({ block: 'nearest' });
    if (wp) void this.fillWiki(wp, sel.members[0]);
  }

  private async fillWiki(title: string, forName: string): Promise<void> {
    const ws = await wikiSummary({ en: title }, title, this.ctx.store.get().lang);
    if (this.selected?.members[0] !== forName) return;
    const box = this.right.querySelector('.pm-wiki');
    if (!box || !ws) return;
    box.innerHTML = `${ws.image ? `<img class="pm-img" src="${esc(ws.image)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()"/>` : ''}<p>${esc(ws.extract)}</p>${ws.url ? `<a class="link-btn" href="${esc(ws.url)}" target="_blank" rel="noopener">${this.ctx.t('pm.wiki')} ↗</a>` : ''}`;
  }
}
