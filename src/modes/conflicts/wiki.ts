// Wikipedia özeti + görseli (tarayıcıdan, CORS destekli REST API). Önce seçili dil, yoksa İngilizce.
import type { Lang } from '../../core/types';

export interface WikiSummary { title: string; extract: string; image?: string; url: string; lang: Lang }

const cache = new Map<string, Promise<WikiSummary | null>>();

async function rest(lang: string, title: string): Promise<WikiSummary | null> {
  const r = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}?redirect=true`);
  if (!r.ok) return null;
  const j = await r.json();
  if (j.type === 'disambiguation' || !j.extract) return null;
  return { title: j.title, extract: j.extract, image: j.thumbnail?.source || j.originalimage?.source, url: j.content_urls?.desktop?.page, lang: lang as Lang };
}

async function langLink(enTitle: string, to: string): Promise<string | null> {
  const r = await fetch(`https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(enTitle)}&prop=langlinks&lllang=${to}&redirects=1&format=json&origin=*`);
  if (!r.ok) return null;
  const j = await r.json();
  const pages = j.query?.pages ?? {};
  for (const p of Object.values(pages) as { langlinks?: { '*': string }[] }[]) if (p.langlinks?.[0]) return p.langlinks[0]['*'];
  return null;
}

async function search(lang: string, q: string): Promise<string | null> {
  const r = await fetch(`https://${lang}.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(q)}&limit=1&namespace=0&format=json&origin=*`);
  if (!r.ok) return null;
  const j = await r.json();
  return j?.[1]?.[0] ?? null;
}

/** Arama sonucu, aranan adla gerçekten ilgili mi? (en az iki anlamlı sözcük ya da tamamı ortak olmalı) */
function related(query: string, title: string): boolean {
  const words = (x: string) => x.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, ' ').split(/\s+/).filter(w => w.length > 2 && !['the', 'battle', 'war', 'siege', 'of', 'and'].includes(w));
  const q = words(query), t = new Set(words(title));
  const common = q.filter(w => t.has(w)).length;
  return q.length > 0 && (common >= Math.min(2, q.length));
}

/**
 * Wikipedia özeti. Yalnızca kaydın kendi Wikipedia başlığı kullanılır; başlığı olmayan kayıtlar için
 * ada göre serbest arama yapılmaz (ör. "Battle of Nika" → Niğbolu gibi yanlış eşleşmeleri önlemek için).
 * allowSearch: yalnızca elle doğrulanmış kayıtlarda, başlık bulunamazsa sıkı benzerlik denetimiyle arama.
 */
export function wikiSummary(wiki: { en?: string; tr?: string } | undefined, fallbackName: string, lang: Lang, allowSearch = false): Promise<WikiSummary | null> {
  const key = `${lang}|${wiki?.en}|${wiki?.tr}|${fallbackName}|${allowSearch}`;
  if (!cache.has(key)) {
    cache.set(key, (async () => {
      try {
        if (!wiki?.en && !wiki?.tr && !allowSearch) return null;
        const en = wiki?.en;
        if (lang === 'tr') {
          const trTitle = wiki?.tr || (en ? await langLink(en, 'tr') : null);
          if (trTitle) { const s = await rest('tr', trTitle); if (s) return s; }
        }
        if (en) { const s = await rest('en', en); if (s) return s; }
        if (wiki?.tr && lang !== 'tr') { const s = await rest('tr', wiki.tr); if (s) return s; }
        if (allowSearch) {
          const found = await search('en', fallbackName);
          if (found && related(fallbackName, found)) return await rest('en', found);
        }
        return null;
      } catch { return null; }
    })());
  }
  return cache.get(key)!;
}

/** Wikidata P18 → küçük görsel */
export function commonsThumb(url: string | undefined, w = 640): string | undefined {
  if (!url) return undefined;
  if (url.includes('Special:FilePath')) return url.replace(/^http:/, 'https:') + `?width=${w}`;
  return url;
}

export interface WikidataInfo { desc: string; links: { lang: string; title: string; url: string }[] }
const wdCache = new Map<string, Promise<WikidataInfo | null>>();
/** Wikipedia maddesi olmayan kayıtlar için Wikidata açıklaması ve diğer dillerdeki maddeler */
export function wikidataInfo(qid: string, lang: Lang): Promise<WikidataInfo | null> {
  if (!/^Q\d+$/.test(qid)) return Promise.resolve(null);
  const key = qid + lang;
  if (!wdCache.has(key)) {
    wdCache.set(key, (async () => {
      try {
        const r = await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${qid}&props=descriptions|sitelinks&languages=${lang}|en&format=json&origin=*`);
        if (!r.ok) return null;
        const e = (await r.json()).entities?.[qid];
        if (!e) return null;
        const desc = e.descriptions?.[lang]?.value || e.descriptions?.en?.value || '';
        const order = [lang, 'en', 'de', 'fr', 'it', 'es', 'ru', 'ar', 'fa', 'el', 'bg', 'sr', 'hu', 'pl', 'zh', 'ja'];
        const links = Object.values((e.sitelinks || {}) as Record<string, { site: string; title: string }>)
          .filter(l => /^[a-z-]+wiki$/.test(l.site) && !['commonswiki', 'specieswiki', 'metawiki'].includes(l.site))
          .map(l => { const lg = l.site.replace(/wiki$/, ''); return { lang: lg, title: l.title, url: `https://${lg}.wikipedia.org/wiki/${encodeURIComponent(l.title.replace(/ /g, '_'))}` }; })
          .sort((a, b) => (order.indexOf(a.lang) + 1 || 99) - (order.indexOf(b.lang) + 1 || 99))
          .slice(0, 4);
        return { desc, links };
      } catch { return null; }
    })());
  }
  return wdCache.get(key)!;
}
