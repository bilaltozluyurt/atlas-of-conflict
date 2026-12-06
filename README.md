# Çatışmalar Atlası · Atlas of Conflict

MÖ 2700'den 2026'ya kadar dünyadaki savaşları gösteren etkileşimli bir atlas. Seçtiğin yılın sınırları haritada kesik çizgiyle, günümüz sınırları altta silik olarak görünür. Saldırı okları kimin nereye saldırdığını gösterir. Her savaşın Wikipedia'dan gelen görselli bir kartı vardır.

- **Zaman:** çağ seçici (Tunç Çağı → Günümüz) + çağ içinde yakınlaştırma (tekerlek) ve kaydırma (alt şeridi sürükle). Klavye: `←` `→` adım (`Shift` ile 10 yıl), `Boşluk` oynat.
- **Sol panel:** savaş ya da devlet arama (ör. *Bizans* → bütün askeri tarihi), tür ve bölge filtresi, gösterim seçenekleri.
- **Sağ panel:** o yıl süren çatışmalar ve seçili savaşın kartı (taraflar, başlatan taraf, o yılki hamleler, önemli olaylar, Wikipedia özeti ve görseli).
- **Devletler modu:** yıl yıl sınır değişimleri (kuruldu / genişledi / küçüldü / sona erdi), bir önceki yılın sınırı hayalet çizgiyle, devlet kartında toprak grafiği ve sınır geçmişi; her değişimin yanında ilgili savaş → tek tıkla Çatışma modunda açılır.
- **Harita:** düz harita ya da küre (sağ üstteki tuş), TR/EN dil seçimi, paylaşılabilir bağlantı (`#y=1453`).

## Kurulum

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/ klasörünü üretir
```

İşlenmiş veriler `public/data` altında depoda hazır. Uygulamayı çalıştırmak için başka bir adım gerekmez.

## Cloudflare'de yayın

**Seçenek A — GitHub bağlantısı (önerilen):** Depoyu GitHub'a gönder. Cloudflare panelinde *Workers & Pages → Create → Import a repository* adımlarını izle:
- Build command: `npm run build`
- Deploy command: `npx wrangler deploy` (yapılandırma `wrangler.jsonc` içinde, statik varlıklar `dist/` klasöründen)

**Seçenek B — komut satırından:**
```bash
npx wrangler login
npm run deploy
```

> Cloudflare Pages'i tercih edersen: Build command `npm run build`, Output directory `dist`.

## Veri hattı

| Kaynak | Ne sağlar | Lisans |
|---|---|---|
| [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria) (Seshat) | MÖ 3400 – 2024 arası yıllık devlet sınırları; her devletin Wikidata kimliği | CC BY 4.0 |
| Elle doğrulanmış çekirdek (`data-src/curated`) | 245 savaş: taraflar, başlatan taraf, yıla göre saldırı okları | — |
| [Wikidata](https://www.wikidata.org) | Savaş, muharebe ve kuşatma kayıtları; katılımcılar; görsel; TR/EN Wikipedia başlıkları | CC0 |
| [UCDP](https://ucdp.uu.se/downloads/) — GED v26.1, Candidate v26.0.10, UCDP/PRIO ACD v26.1 | 1946–2026 çatışmalar; 1989 sonrası olaylar koordinat ve kayıp sayısıyla | CC BY 4.0 |
| Wikipedia REST API | Kart özeti ve görseli (tarayıcıda, anlık) | CC BY-SA |
| Natural Earth / world-atlas | Kara ve günümüz sınırları | Kamu malı |

### Wikidata verisini eklemek (bir kez, kendi bilgisayarında)

Çekirdek veri hazır. Binlerce muharebeyi ve savaşı eklemek için:

```bash
npm run data:wikidata   # ~10–20 dk; yarıda kalırsa tekrar çalıştır, kaldığı yerden devam eder
npm run data            # birleştir + Türkçe devlet adlarını işle + denetle
npm run build
```

Wikidata'daki muharebelerin yönü **tahmini** olarak hesaplanır: muharebe yeri hangi tarafın topraklarındaysa o taraf savunan sayılır. Ok, öbür tarafın merkezinden muharebe yerine çizilir. Bu oklar haritada kesik ve soluk görünür. Elle doğrulanmış oklar ise düz çizgiyle ve hareketli akışla çizilir.

### Hatalı kayıtları düzeltmek

Her kartta **⚑ Hata bildir** bağlantısı var; GitHub'da kayıt bilgileri doldurulmuş bir bildirim açar.
Wikidata'dan gelen bir kaydı düzeltmek ya da gizlemek için `data-src/overrides.mjs` dosyasına satır ekle:

```js
Q55832269: { tr: 'Nika Muharebesi (Sybaris–Kroton)', note: 'MÖ 510; Nika Ayaklanması ile ilgisi yok' },
Q12345678: { hide: true },                         // tamamen gizle
Q23456789: { start: 1453, end: 1453, coord: [28.98, 41.01] },
```

Sonra `npm run data` ve `git push`. Düzeltmeler Wikidata yeniden çekilse de korunur.
Not: Wikidata SPARQL tarihleri astronomik sayımla gelir (−509 = MÖ 510); derleme bunu otomatik çevirir.

### UCDP verisini güncellemek

```bash
node scripts/fetch-ucdp.mjs   # resmi CSV'leri indirir, olayları 0,5° hücrelere toplar → data-src/ucdp/ucdp.json
npm run data
```

UCDP saldıran tarafı kodlamaz; olaylar ok olarak değil, kayıpla orantılı noktalar olarak gösterilir. Yalnızca ülke düzeyinde konumlanmış olaylar (ülke merkezine düşenler) elenir. 1989 öncesi kayıtlarda alan, çatışmanın geçtiği ülkedir. Çekirdek savaşla aynı ülkede, yakın konumda ve örtüşen yıllarda olan UCDP çatışmaları ayrı kayıt açılmadan o savaşa bağlanır.

Atıf: Davies, Pettersson & Öberg (2026), *Journal of Peace Research*; Sundberg & Melander (2013); Gleditsch vd. (2002).

### Sınırları yeniden üretmek (isteğe bağlı)

```bash
git clone --depth 1 https://github.com/Seshat-Global-History-Databank/cliopatria
unzip cliopatria/cliopatria.geojson.zip -d data-src/
npm run data:borders    # mapshaper ile sadeleştirir, yıllara göre 53 parçaya böler
```

### Elle doğrulanmış savaş eklemek

`data-src/curated/ancient-medieval.mjs` ya da `modern-wars.mjs` dosyasına bir satır ekle:

```js
W('manzikert', 'Battle of Manzikert', 'Malazgirt Muharebesi', 1071, 1071, 'interstate', 'Anatolia', 'manzikert', 150,
  ['Seljuks', 'Great Seljuk Empire'],        // A tarafı = başlatan: [etiket, ...Cliopatria devlet adları]
  ['Byzantine Empire', 'Byzantine Empire'],  // B tarafı
  [[1071, 'isfahan', 'manzikert', 0, 'Alparslan batıya yürür']],  // [yıl, nereden, nereye, taraf, etiket]
  { wiki: 'Battle of Manzikert', kind: 'battle' }),
```

Yerler `places.mjs` içindeki anahtarlarla ya da `[boylam, enlem]` olarak yazılır. Sonra `npm run data` çalıştır: denetleyici bilinmeyen devlet adlarını ve yerleri bildirir.

## Mimari

```
src/
  core/                 ← her modun paylaştığı temel
    app.ts              kabuk, mod yönetimi, URL, tercih kaydı
    map.ts              MapLibre: arka plan, kara, günümüz sınırları (harici karo yok)
    borders.ts          tarihi sınırlar: yıla göre parça yükleme, odak vurgusu
    timeline.ts         çağ seçici + yakınlaştırma + histogram + oynatma
    types.ts            Mode arayüzü (çekirdek ↔ mod sözleşmesi)
  modes/
    conflicts/          ← savaşlar: cephe alanları, oklar, muharebeler, UCDP olayları, kartlar
    polities/           ← devletler: sınır değişimleri, hayalet sınır, devlet kartı
    languages/          ← sonraki sürüm için yer tutucu ("Yakında")
scripts/                veri hattı (Node)
data-src/               elle yazılan veri + ham kaynaklar
public/data/            uygulamanın okuduğu işlenmiş veri
```

**Yeni mod eklemek (ör. Diller):** `src/modes/languages/index.ts` içinde `Mode` arayüzünü uygula (`init`, `update(year)`, `renderLeft`, `renderRight`, `density`, `hud`, `legend`), `disabled` satırını kaldır. Zaman çizelgesi, tarihi sınırlar, devlet odağı, dil seçimi ve harita çekirdekten hazır gelir. Çekirdeğe dokunmak gerekmez.

## Atıflar

Sınırlar: Cliopatria — Seshat Global History Databank (CC BY 4.0; sadeleştirildi ve yıllara bölündü). Kara/ülke: Natural Earth. Metin ve görseller: Wikipedia / Wikimedia Commons. Yazı tipleri: Noto Sans (OFL), Inter, Newsreader, JetBrains Mono. Harita: MapLibre GL JS (BSD-3).
