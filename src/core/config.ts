// Proje ayarları
export const REPO_URL = 'https://github.com/bilaltozluyurt/atlas-of-conflict';

/** Önceden doldurulmuş GitHub hata bildirimi bağlantısı */
export function reportUrl(title: string, lines: string[]): string {
  const body = [...lines, '', `Sayfa: ${location.href}`, '', 'Ne yanlış? (doğrusu ve kaynak varsa ekleyin):', ''].join('\n');
  return `${REPO_URL}/issues/new?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}&labels=veri`;
}
