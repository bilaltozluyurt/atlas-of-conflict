import 'maplibre-gl/dist/maplibre-gl.css';
import './styles/main.css';
import { App } from './core/app';
import { ConflictMode } from './modes/conflicts';
import { LanguageMode } from './modes/languages';

const app = new App(document.getElementById('app')!);
app.registerMode(new ConflictMode());
app.registerMode(new LanguageMode()); // yakında
(window as unknown as { atlas: App }).atlas = app; // tarayıcı konsolundan hata ayıklama için
app.start().catch(err => {
  console.error(err);
  document.getElementById('app')!.insertAdjacentHTML('beforeend', `<div class="fatal">Harita yüklenemedi: ${String(err?.message || err)}</div>`);
});
