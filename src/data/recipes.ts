import type { Recipe } from '../types';
import { EXTRA_RECIPES } from './recipes-extra';
import { MORE_RECIPES } from './recipes-more';
import { CATEGORY_OVERRIDES, TIPS } from './tips';
import { SALAD_RECIPES } from './recipes-salads';

/** Her evde var sayılabilecek temel malzemeler (ayarlardan kapatılabilir). */
export const STAPLES: string[] = ['Tuz', 'Karabiber', 'Su', 'Pul Biber'];

export const PANTRY_CATEGORIES: { title: string; items: string[] }[] = [
  {
    title: 'Sebzeler',
    items: [
      'Domates', 'Salatalık', 'Yeşil Biber', 'Kırmızı Biber', 'Soğan', 'Taze Soğan', 'Sarımsak', 'Patates', 'Havuç',
      'Patlıcan', 'Kabak', 'Mantar', 'Brokoli', 'Lahana', 'Bezelye', 'Mısır',
    ],
  },
  {
    title: 'Yeşillik & Meyve',
    items: ['Marul', 'Roka', 'Ispanak', 'Maydanoz', 'Dereotu', 'Limon', 'Portakal', 'Elma', 'Muz', 'Çilek', 'Nar', 'Avokado'],
  },
  {
    title: 'Süt Ürünleri & Yumurta',
    items: ['Yumurta', 'Tereyağı', 'Kaşar Peyniri', 'Beyaz Peynir', 'Yoğurt', 'Krema', 'Süt'],
  },
  {
    title: 'Et & Şarküteri',
    items: ['Tavuk Göğsü', 'Kıyma', 'Kuşbaşı Et', 'Sucuk', 'Ton Balığı'],
  },
  {
    title: 'Bakliyat & Kuru Gıda',
    items: ['Makarna', 'Şehriye', 'Pirinç', 'Pilavlık Bulgur', 'İnce Bulgur', 'Kırmızı Mercimek', 'Kuru Fasulye', 'Nohut', 'Un', 'İrmik', 'Nişasta', 'Ekmek', 'Yufka', 'Asma Yaprağı', 'Zeytin'],
  },
  {
    title: 'Baharat & Sos',
    items: ['Zeytinyağı', 'Sıvı Yağ', 'Salça', 'Tuz', 'Karabiber', 'Pul Biber', 'Nane', 'Kimyon', 'Sumak', 'Tarçın'],
  },
  {
    title: 'Soslar & Sirkeler',
    items: [
      'Nar Ekşisi', 'Soya Sosu', 'Sirke', 'Balsamik Sirke', 'Biber Salçası', 'Hardal', 'Mayonez', 'Ketçap', 'Acı Sos',
      'Tahin', 'Pekmez',
    ],
  },
  {
    title: 'Tatlı Malzemeleri',
    items: ['Şeker', 'Bal', 'Kakao', 'Vanilya', 'Kabartma Tozu', 'Maya', 'Ceviz'],
  },
  {
    title: 'Kahve & Çay',
    items: ['Türk Kahvesi', 'Filtre Kahve', 'Granül Kahve', 'Siyah Çay', 'Salep', 'Buz'],
  },
];

const img = (id: string) => `https://images.unsplash.com/${id}?w=600&q=70&auto=format&fit=crop`;

const BASE_RECIPES: Recipe[] = [
  {
    id: 'menemen',
    title: 'Klasik Menemen',
    image: img('photo-1525351484163-7529414344d8'),
    emoji: '🍳',
    prepTimeMinutes: 15,
    baseServings: 2,
    difficulty: 'Kolay',
    ingredients: [
      { id: 'mn1', name: 'Yumurta', amount: 3, unit: 'adet' },
      { id: 'mn2', name: 'Domates', amount: 3, unit: 'adet' },
      { id: 'mn3', name: 'Yeşil Biber', amount: 2, unit: 'adet' },
      { id: 'mn4', name: 'Tereyağı', amount: 1, unit: 'yemek kaşığı' },
      { id: 'mn5', name: 'Tuz', amount: 1, unit: 'çay kaşığı' },
      { id: 'mn6', name: 'Pul Biber', amount: 0.5, unit: 'çay kaşığı', optional: true },
    ],
    steps: [
      { instruction: 'Biberleri ince ince doğrayın ve tereyağında yumuşayana kadar kavurun.', timerSeconds: 180 },
      { instruction: 'Kabuklarını soyup doğradığınız domatesleri ekleyin, suyunu çekene kadar pişirin.', timerSeconds: 360 },
      { instruction: 'Tuzu ekleyip yumurtaları kırın, hafifçe karıştırarak pişirin.', timerSeconds: 120 },
    ],
  },
  {
    id: 'kremali-tavuklu-makarna',
    title: 'Kremalı Tavuklu Makarna',
    image: img('photo-1645112411341-6c4fd023714a'),
    emoji: '🍝',
    prepTimeMinutes: 25,
    baseServings: 2,
    difficulty: 'Orta',
    ingredients: [
      { id: 'km1', name: 'Makarna', amount: 250, unit: 'gram' },
      { id: 'km2', name: 'Tavuk Göğsü', amount: 300, unit: 'gram' },
      { id: 'km3', name: 'Krema', amount: 200, unit: 'ml' },
      { id: 'km4', name: 'Sarımsak', amount: 2, unit: 'diş' },
      { id: 'km5', name: 'Zeytinyağı', amount: 2, unit: 'yemek kaşığı' },
      { id: 'km6', name: 'Karabiber', amount: 1, unit: 'çay kaşığı' },
      { id: 'km7', name: 'Tuz', amount: 1, unit: 'çay kaşığı' },
    ],
    steps: [
      { instruction: 'Makarnayı bol tuzlu kaynar suda al dente olacak şekilde haşlayın.', timerSeconds: 540 },
      { instruction: 'Küp doğranmış tavukları zeytinyağı ve sarımsakla yüksek ateşte soteleyin.', timerSeconds: 420 },
      { instruction: 'Kremayı ve karabiberi ekleyip sos hafifçe koyulaşana kadar kaynatın.', timerSeconds: 180 },
      { instruction: 'Haşlanan makarnayı sosla harmanlayıp sıcak servis edin.' },
    ],
  },
  {
    id: 'mercimek-corbasi',
    title: 'Süzme Mercimek Çorbası',
    image: img('photo-1547592166-23ac45744acd'),
    emoji: '🥣',
    prepTimeMinutes: 30,
    baseServings: 4,
    difficulty: 'Kolay',
    ingredients: [
      { id: 'mc1', name: 'Kırmızı Mercimek', amount: 1, unit: 'su bardağı' },
      { id: 'mc2', name: 'Soğan', amount: 1, unit: 'adet' },
      { id: 'mc3', name: 'Salça', amount: 1, unit: 'yemek kaşığı' },
      { id: 'mc4', name: 'Tereyağı', amount: 1, unit: 'yemek kaşığı' },
      { id: 'mc5', name: 'Nane', amount: 1, unit: 'çay kaşığı' },
      { id: 'mc6', name: 'Tuz', amount: 1, unit: 'çay kaşığı' },
      { id: 'mc7', name: 'Limon', amount: 0.5, unit: 'adet', optional: true },
    ],
    steps: [
      { instruction: 'Doğranmış soğanı tereyağında pembeleşene kadar kavurun.', timerSeconds: 240 },
      { instruction: 'Salçayı ve yıkanmış mercimeği ekleyip 5 su bardağı sıcak su ilave edin.' },
      { instruction: 'Mercimekler tamamen yumuşayana kadar orta ateşte pişirin.', timerSeconds: 1200 },
      { instruction: 'Blenderdan geçirip tuz ve nane ekleyin. Dilerseniz limonla servis edin.' },
    ],
  },
  {
    id: 'kasarli-omlet',
    title: 'Kaşarlı Pratik Omlet',
    image: img('photo-1510693206972-df098062cb71'),
    emoji: '🧀',
    prepTimeMinutes: 10,
    baseServings: 1,
    difficulty: 'Kolay',
    ingredients: [
      { id: 'ko1', name: 'Yumurta', amount: 2, unit: 'adet' },
      { id: 'ko2', name: 'Kaşar Peyniri', amount: 50, unit: 'gram' },
      { id: 'ko3', name: 'Tereyağı', amount: 1, unit: 'tatlı kaşığı' },
      { id: 'ko4', name: 'Tuz', amount: 0.5, unit: 'çay kaşığı' },
    ],
    steps: [
      { instruction: 'Yumurtaları tuzla birlikte bir kasede iyice çırpın.' },
      { instruction: 'Tereyağını tavada eritin ve yumurtayı döküp kısık ateşte pişirin.', timerSeconds: 120 },
      { instruction: 'Rendelenmiş kaşarı ekleyip omleti ikiye katlayın, peynir eriyene kadar bekleyin.', timerSeconds: 60 },
    ],
  },
  {
    id: 'sucuklu-yumurta',
    title: 'Sucuklu Yumurta',
    emoji: '🍳',
    prepTimeMinutes: 10,
    baseServings: 2,
    difficulty: 'Kolay',
    ingredients: [
      { id: 'sy1', name: 'Sucuk', amount: 100, unit: 'gram' },
      { id: 'sy2', name: 'Yumurta', amount: 4, unit: 'adet' },
      { id: 'sy3', name: 'Tereyağı', amount: 1, unit: 'tatlı kaşığı', optional: true },
    ],
    steps: [
      { instruction: 'Sucukları halka halka doğrayıp tavada kendi yağında hafifçe çevirin.', timerSeconds: 120 },
      { instruction: 'Yumurtaları sarılarını dağıtmadan kırın, kapağını kapatıp beyazı pişene kadar bekleyin.', timerSeconds: 180 },
    ],
  },
  {
    id: 'yumurtali-patates',
    title: 'Yumurtalı Patates',
    emoji: '🥔',
    prepTimeMinutes: 20,
    baseServings: 2,
    difficulty: 'Kolay',
    ingredients: [
      { id: 'yp1', name: 'Patates', amount: 3, unit: 'adet' },
      { id: 'yp2', name: 'Yumurta', amount: 3, unit: 'adet' },
      { id: 'yp3', name: 'Soğan', amount: 1, unit: 'adet', optional: true },
      { id: 'yp4', name: 'Zeytinyağı', amount: 3, unit: 'yemek kaşığı' },
      { id: 'yp5', name: 'Tuz', amount: 1, unit: 'çay kaşığı' },
    ],
    steps: [
      { instruction: 'Patatesleri küp doğrayın, zeytinyağında kapağı kapalı şekilde yumuşayana kadar pişirin.', timerSeconds: 600 },
      { instruction: 'Varsa doğranmış soğanı ekleyip birkaç dakika daha çevirin.', timerSeconds: 180 },
      { instruction: 'Tuzu ve yumurtaları ekleyip karıştırarak pişirin.', timerSeconds: 120 },
    ],
  },
  {
    id: 'tavuk-sote',
    title: 'Sebzeli Tavuk Sote',
    emoji: '🍗',
    prepTimeMinutes: 25,
    baseServings: 3,
    difficulty: 'Kolay',
    ingredients: [
      { id: 'ts1', name: 'Tavuk Göğsü', amount: 400, unit: 'gram' },
      { id: 'ts2', name: 'Yeşil Biber', amount: 2, unit: 'adet' },
      { id: 'ts3', name: 'Domates', amount: 2, unit: 'adet' },
      { id: 'ts4', name: 'Soğan', amount: 1, unit: 'adet' },
      { id: 'ts5', name: 'Sarımsak', amount: 2, unit: 'diş', optional: true },
      { id: 'ts6', name: 'Zeytinyağı', amount: 2, unit: 'yemek kaşığı' },
      { id: 'ts7', name: 'Tuz', amount: 1, unit: 'çay kaşığı' },
      { id: 'ts8', name: 'Karabiber', amount: 0.5, unit: 'çay kaşığı' },
    ],
    steps: [
      { instruction: 'Kuşbaşı doğranmış tavukları zeytinyağında suyunu salıp çekene kadar soteleyin.', timerSeconds: 480 },
      { instruction: 'Soğan, biber ve sarımsağı ekleyip sebzeler yumuşayana kadar kavurun.', timerSeconds: 300 },
      { instruction: 'Doğranmış domatesleri, tuz ve karabiberi ekleyip kısık ateşte pişirin.', timerSeconds: 420 },
    ],
  },
  {
    id: 'tereyagli-pilav',
    title: 'Tereyağlı Pirinç Pilavı',
    emoji: '🍚',
    prepTimeMinutes: 30,
    baseServings: 4,
    difficulty: 'Kolay',
    ingredients: [
      { id: 'pl1', name: 'Pirinç', amount: 2, unit: 'su bardağı' },
      { id: 'pl2', name: 'Tereyağı', amount: 2, unit: 'yemek kaşığı' },
      { id: 'pl3', name: 'Tuz', amount: 1, unit: 'çay kaşığı' },
      { id: 'pl4', name: 'Su', amount: 3, unit: 'su bardağı' },
    ],
    steps: [
      { instruction: 'Pirinci ılık tuzlu suda bekletip suyu berraklaşana kadar yıkayın.', timerSeconds: 900 },
      { instruction: 'Tereyağında pirinci şeffaflaşana kadar kavurun.', timerSeconds: 180 },
      { instruction: 'Sıcak suyu ve tuzu ekleyin, kaynayınca kısık ateşte suyunu çekene kadar pişirin.', timerSeconds: 900 },
      { instruction: 'Ocaktan alıp kapağın altına kağıt havlu koyarak demlenmeye bırakın.', timerSeconds: 600 },
    ],
  },
  {
    id: 'yayla-corbasi',
    title: 'Yayla Çorbası',
    emoji: '🥣',
    prepTimeMinutes: 35,
    baseServings: 4,
    difficulty: 'Orta',
    ingredients: [
      { id: 'yc1', name: 'Yoğurt', amount: 1.5, unit: 'su bardağı' },
      { id: 'yc2', name: 'Pirinç', amount: 0.5, unit: 'su bardağı' },
      { id: 'yc3', name: 'Yumurta', amount: 1, unit: 'adet' },
      { id: 'yc4', name: 'Un', amount: 2, unit: 'yemek kaşığı' },
      { id: 'yc5', name: 'Tereyağı', amount: 1, unit: 'yemek kaşığı' },
      { id: 'yc6', name: 'Nane', amount: 1, unit: 'tatlı kaşığı' },
      { id: 'yc7', name: 'Tuz', amount: 1, unit: 'çay kaşığı' },
    ],
    steps: [
      { instruction: 'Pirinci 5 su bardağı suda yumuşayana kadar haşlayın.', timerSeconds: 900 },
      { instruction: 'Yoğurt, yumurta ve unu ayrı bir kapta pürüzsüz olana kadar çırpın.' },
      { instruction: 'Haşlama suyundan azar azar ekleyerek karışımı ılıştırın, sonra tencereye alın.' },
      { instruction: 'Sürekli karıştırarak kaynayana kadar pişirin, tuzunu ekleyin.', timerSeconds: 300 },
      { instruction: 'Tereyağında naneyi kızdırıp çorbanın üzerine gezdirin.' },
    ],
  },
  {
    id: 'cacik',
    title: 'Cacık',
    emoji: '🥒',
    prepTimeMinutes: 10,
    baseServings: 4,
    difficulty: 'Kolay',
    ingredients: [
      { id: 'cc1', name: 'Yoğurt', amount: 2, unit: 'su bardağı' },
      { id: 'cc2', name: 'Salatalık', amount: 2, unit: 'adet' },
      { id: 'cc3', name: 'Sarımsak', amount: 1, unit: 'diş' },
      { id: 'cc4', name: 'Nane', amount: 1, unit: 'tatlı kaşığı' },
      { id: 'cc5', name: 'Zeytinyağı', amount: 1, unit: 'yemek kaşığı', optional: true },
      { id: 'cc6', name: 'Tuz', amount: 0.5, unit: 'çay kaşığı' },
    ],
    steps: [
      { instruction: 'Salatalıkları rendeleyin veya küçük küp doğrayın.' },
      { instruction: 'Yoğurdu bir miktar soğuk suyla açın, ezilmiş sarımsak ve tuzu ekleyin.' },
      { instruction: 'Salatalıkları ekleyip karıştırın; üzerine nane ve zeytinyağı gezdirin.' },
    ],
  },
  {
    id: 'kasarli-makarna',
    title: 'Tereyağlı Kaşarlı Makarna',
    emoji: '🧈',
    prepTimeMinutes: 15,
    baseServings: 2,
    difficulty: 'Kolay',
    ingredients: [
      { id: 'kk1', name: 'Makarna', amount: 250, unit: 'gram' },
      { id: 'kk2', name: 'Tereyağı', amount: 2, unit: 'yemek kaşığı' },
      { id: 'kk3', name: 'Kaşar Peyniri', amount: 80, unit: 'gram' },
      { id: 'kk4', name: 'Tuz', amount: 1, unit: 'çay kaşığı' },
      { id: 'kk5', name: 'Pul Biber', amount: 0.5, unit: 'çay kaşığı', optional: true },
    ],
    steps: [
      { instruction: 'Makarnayı tuzlu kaynar suda haşlayıp süzün.', timerSeconds: 540 },
      { instruction: 'Sıcak makarnayı tereyağıyla harmanlayın, üzerine rendelenmiş kaşar ekleyip servis edin.' },
    ],
  },
  {
    id: 'kiymali-makarna',
    title: 'Kıymalı Domates Soslu Makarna',
    emoji: '🍝',
    prepTimeMinutes: 30,
    baseServings: 3,
    difficulty: 'Orta',
    ingredients: [
      { id: 'kd1', name: 'Makarna', amount: 300, unit: 'gram' },
      { id: 'kd2', name: 'Kıyma', amount: 250, unit: 'gram' },
      { id: 'kd3', name: 'Soğan', amount: 1, unit: 'adet' },
      { id: 'kd4', name: 'Domates', amount: 2, unit: 'adet' },
      { id: 'kd5', name: 'Salça', amount: 1, unit: 'yemek kaşığı' },
      { id: 'kd6', name: 'Zeytinyağı', amount: 2, unit: 'yemek kaşığı' },
      { id: 'kd7', name: 'Tuz', amount: 1, unit: 'çay kaşığı' },
      { id: 'kd8', name: 'Karabiber', amount: 0.5, unit: 'çay kaşığı' },
    ],
    steps: [
      { instruction: 'Doğranmış soğanı zeytinyağında kavurup kıymayı ekleyin, suyunu çekene kadar pişirin.', timerSeconds: 480 },
      { instruction: 'Salçayı ve rendelenmiş domatesleri ekleyip sosu kısık ateşte pişirin.', timerSeconds: 600 },
      { instruction: 'Bu sırada makarnayı tuzlu suda haşlayın.', timerSeconds: 540 },
      { instruction: 'Süzülen makarnayı sosla karıştırıp karabiber serpin.' },
    ],
  },
  {
    id: 'mercimek-koftesi',
    title: 'Mercimek Köftesi',
    emoji: '🥙',
    prepTimeMinutes: 50,
    baseServings: 6,
    difficulty: 'Orta',
    ingredients: [
      { id: 'mk1', name: 'Kırmızı Mercimek', amount: 1, unit: 'su bardağı' },
      { id: 'mk2', name: 'İnce Bulgur', amount: 1.5, unit: 'su bardağı' },
      { id: 'mk3', name: 'Soğan', amount: 1, unit: 'adet' },
      { id: 'mk4', name: 'Salça', amount: 1, unit: 'yemek kaşığı' },
      { id: 'mk5', name: 'Zeytinyağı', amount: 3, unit: 'yemek kaşığı' },
      { id: 'mk6', name: 'Maydanoz', amount: 0.5, unit: 'demet' },
      { id: 'mk7', name: 'Kimyon', amount: 1, unit: 'çay kaşığı', optional: true },
      { id: 'mk8', name: 'Tuz', amount: 1, unit: 'tatlı kaşığı' },
    ],
    steps: [
      { instruction: 'Mercimeği 3,5 su bardağı suyla dağılana kadar haşlayın.', timerSeconds: 900 },
      { instruction: 'Ocaktan alıp bulguru ekleyin, kapağını kapatıp demlenmeye bırakın.', timerSeconds: 900 },
      { instruction: 'Soğanı zeytinyağında kavurup salçayı ekleyin, karışıma ilave edin.' },
      { instruction: 'Tuz, kimyon ve kıyılmış maydanozu ekleyip yoğurun ve şekil verin.' },
    ],
  },
];

export const RECIPES: Recipe[] = [...BASE_RECIPES, ...EXTRA_RECIPES, ...MORE_RECIPES, ...SALAD_RECIPES].map((r) => ({
  ...r,
  category: r.category ?? CATEGORY_OVERRIDES[r.id] ?? 'Yemek',
  tips: r.tips ?? TIPS[r.id],
}));
