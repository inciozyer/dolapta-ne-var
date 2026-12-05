# Dolapta Ne Var? 🍳

Evdeki malzemeleri seç, yapabileceğin tarifleri anında gör. Adım adım pişirme modu, akıllı alışveriş listesi ve el çizimi tarzı sevimli ikonlarla.

React + TypeScript + Vite ile yapıldı; internet bağlantısı olmadan da çalışır ve telefonda ana ekrana eklenebilir.

<p align="center">
  <img src="docs/screenshots/01-ana-sayfa.png" width="240" alt="Ana sayfa" />
  <img src="docs/screenshots/04-tarif-detayi.png" width="240" alt="Tarif detayı" />
  <img src="docs/screenshots/06-pisirme-modu.png" width="240" alt="Pişirme modu" />
</p>

## Ekran görüntüleri

| Malzeme seçimi | Uygun tarifler | Püf noktaları |
| :---: | :---: | :---: |
| <img src="docs/screenshots/02-malzeme-secimi.png" width="220" alt="Adım adım malzeme seçimi" /> | <img src="docs/screenshots/03-tarif-secimi.png" width="220" alt="Malzemelere göre tarif önerileri" /> | <img src="docs/screenshots/05-puf-noktalari.png" width="220" alt="Püf noktaları ve hazırlanış" /> |

| İçecekler | Mutfağım: Dolabım | Alışveriş listesi |
| :---: | :---: | :---: |
| <img src="docs/screenshots/07-icecekler.png" width="220" alt="İçecek tarifleri" /> | <img src="docs/screenshots/08-mutfagim.png" width="220" alt="Evdeki malzemeler" /> | <img src="docs/screenshots/09-alisveris-listesi.png" width="220" alt="Alışveriş listesi" /> |

| Kendi tarifini ekle | Karanlık mod |
| :---: | :---: |
| <img src="docs/screenshots/10-kendi-tarifin.png" width="220" alt="Tarif düzenleyici" /> | <img src="docs/screenshots/11-karanlik-mod.png" width="220" alt="Karanlık mod" /> |

## Özellikler

- **73 tarif:** 48 yemek (kolay / orta / zor), 10 tatlı, 15 içecek — Türk kahvesi, latte, dalgona, ayran, salep, limonata…
- **Adım adım malzeme seçimi:** kategori kategori ilerleyen sihirbaz; sonunda hemen ya da 1–2 eksikle yapabileceğin tarifler
- **Akıllı eşleştirme:** uyum yüzdesi (isteğe bağlı malzemeler yüzdeyi düşürmez), eksik sayısı ve süreye göre sıralama
- **Kategori sekmeleri ve filtreler:** Yemekler / Tatlılar / İçecekler; arama, "hemen yapılabilir", süre ve zorluk
- **Püf noktaları:** her tarifte dikkat edilmesi gerekenler
- **Tarif detayı:** porsiyona göre ölçeklenen miktarlar, dokunarak dolabı güncelleme, paylaşma
- **Pişirme modu:** adım adım ilerleme, kaymayan zamanlayıcı (+1 dk, sesli/titreşimli uyarı, bildirim), ekranın kararmasını engelleme
- **Pişirme sonrası:** biten malzemeler dolaptan düşülüp alışveriş listesine eklenir; tarif başına "kaç kez pişirdin" sayacı
- **Mutfağım:** bir yanda evdeki malzemeler (ekle, sil, "bitti" de), bir yanda alışveriş listesi (paylaş, alınanları dolaba aktar)
- **Kendi tarifini ekle:** çizim, renk, kategori, malzeme, adım, zamanlayıcı ve püf noktası; düzenle veya sil
- **Doodle ikonlar:** tüm malzeme ve tarif görselleri el çizimi tarzında, özgün SVG
- **Diğer:** karanlık mod, telefonun geri tuşu desteği, çevrimdışı çalışma (PWA)

## Çalıştırma

```bash
npm install
npm run dev      # geliştirme sunucusu
npm run build    # üretim derlemesi (dist/)
npm run preview  # derlemeyi yerelde dene (service worker yalnızca burada aktif)
```

## Klasör yapısı

```
src/
  App.tsx                ekran yönetimi ve uygulama durumu
  types.ts               tipler
  utils.ts               eşleştirme, biçimlendirme, paylaşım
  alerts.ts              zamanlayıcı sesi / titreşim / bildirim
  data/
    recipes.ts           malzeme kategorileri ve tarif listesinin birleşimi
    recipes-extra.ts     ev yemekleri, çorbalar, kahvaltılıklar
    recipes-more.ts      orta/zor yemekler, tatlılar, içecekler
    tips.ts              ilk tariflerin püf noktaları
    pantry.ts            malzeme ve tarif ikonları
  hooks/                 useLocalStorage, useCountdown, useWakeLock, useNudge
  components/            sekmeler, kartlar, sihirbaz, detay, pişirme ve düzenleyici ekranları
    Doodle.tsx           el çizimi SVG ikon seti
public/
  manifest.webmanifest, sw.js, icon.svg
docs/screenshots/        README görselleri
```

## Yeni tarif eklemek

Uygulamanın içinden **Kendi tarifini ekle** ile ekleyebilirsin (telefonda saklanır).

Uygulamaya kalıcı olarak eklemek için `src/data/recipes-more.ts` dosyasına bir nesne ekle; `category`, `tips`, `icon` ve `tint` alanlarını kullan (`icon` adları `src/components/Doodle.tsx` içinde). Yeni bir malzeme kullanıyorsan `src/data/recipes.ts` içindeki kategorilere ve `src/data/pantry.ts` içindeki ikon tablosuna da ekle.
