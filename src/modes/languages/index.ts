// Diller modu — sonraki sürüm için yer tutucu.
// Plan: aynı zaman çizelgesi ve sınır katmanı üzerinde dil ailelerinin yayılımı (poligon/ısı haritası),
// dil ağaçlarının dallanması ve yazı sistemleri. Çatışma moduyla aynı Mode arayüzünü uygular;
// veri: data-src/languages → scripts/build-languages.mjs → public/data/languages/*.
import type { AppContext, HudItem, Mode } from '../../core/types';

export class LanguageMode implements Mode {
  id = 'languages';
  label = { tr: 'Diller', en: 'Languages' };
  icon = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 5h8M7 3v2M5 5c0 4 3 7 6 8M9 5c-.5 3-3 6-6 7"/><path d="M11 17l3.5-8 3.5 8M12.3 14h4.4"/></svg>';
  disabled = true;
  async init(_ctx: AppContext): Promise<void> { /* sonraki sürüm */ }
  activate(): void {}
  deactivate(): void {}
  update(_year: number): void {}
  renderLeft(el: HTMLElement): void { el.innerHTML = ''; }
  renderRight(el: HTMLElement): void { el.innerHTML = ''; }
  density(): Map<number, number> { return new Map(); }
  hud(_year: number): HudItem[] { return []; }
  legend(): string { return ''; }
}
