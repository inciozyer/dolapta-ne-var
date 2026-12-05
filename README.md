# Dolapta Ne Var?

Evdeki malzemeleri seç, yapabileceğin tarifleri anında gör. React + TypeScript + Vite.

## Çalıştırma

```bash
npm install
npm run dev      # geliştirme sunucusu
npm run build    # üretim derlemesi (dist/)
npm run preview  # derlemeyi yerelde dene (service worker yalnızca burada aktif)
```

## Özellikler

- **73 tarif:** 48 yemek (kolay/orta/zor), 10 tatlı, 15 içecek (Türk kahvesi, latte, dalgona, ayran, salep, limonata…)
- **Püf noktaları:** her tarifte dikkat edilmesi gerekenler
- **Kategori sekmeleri ve zorluk filtresi:** Yemekler / Tatlılar / İçecekler; Kolay / Orta / Zor
- **Kendi tarifini ekle:** çizim ve renk seç, malzeme/adım/zamanlayıcı gir; düzenle veya sil (telefonda saklanır)
- **Doodle ikonlar:** tüm malzeme ve tarif görselleri el çizimi tarzında, özgün SVG

- **Dolabım:** kategorili malzeme listesi, arama, listede olmayan malzemeyi ekleme, temel malzemeleri (tuz, karabiber, su) otomatik sayma
- **Akıllı eşleştirme:** uyum yüzdesi (isteğe bağlı malzemeler yüzdeyi düşürmez), eksik sayısı ve süreye göre sıralama
- **Filtreler:** tarif arama, "hemen yapılabilir", ≤ 15 / ≤ 30 dk
- **Tarif detayı:** porsiyona göre ölçek, malzemeye dokunarak dolabı güncelleme, adımların önizlemesi, paylaşma
- **Pişirme modu:** adım adım ilerleme, kaymayan zamanlayıcı (+1 dk, sesli/titreşimli uyarı, bildirim), ekranın kararmasını engelleme, malzeme paneli, klavyede ← → ile gezinme
- **Pişirme sonrası:** biten malzemeler dolaptan düşülüp alışveriş listesine eklenir, tarif başına "kaç kez pişirdin" sayacı
- **Alışveriş listesi:** tekrar eden ürün engeli, silmeyi geri alma, alınanları tek dokunuşla dolaba aktarma, listeyi paylaşma
- **Diğer:** telefonun geri tuşu ekranlar arasında çalışır, karanlık mod, ana ekrana eklenebilir (PWA) ve çevrimdışı çalışır

## Klasör yapısı

```
src/
  App.tsx              ekran yönetimi ve uygulama durumu
  types.ts             tipler
  utils.ts             eşleştirme, biçimlendirme, paylaşım
  alerts.ts            zamanlayıcı sesi / titreşim / bildirim
  data/recipes.ts      tarifler ve malzeme kategorileri
  hooks/               useLocalStorage, useCountdown, useWakeLock
  components/          sekmeler, kartlar, detay ve pişirme ekranları
public/
  manifest.webmanifest, sw.js, icon.svg
```

Uygulamaya kalıcı yeni tarif eklemek için `src/data/recipes-more.ts` dosyasına bir nesne ekle (`category`, `tips` alanlarıyla); `icon` ve `tint` ile çizimini seç (`src/components/Doodle.tsx` içindeki adlar). Yeni bir malzeme kullanıyorsan `src/data/recipes.ts` içindeki kategorilere ve `src/data/pantry.ts` içindeki ikon tablosuna da ekle.
