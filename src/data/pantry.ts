import type { Recipe } from '../types';

/** Malzeme seçim sihirbazındaki her kategori adımının ikonu, rengi ve sorusu. */
export const CATEGORY_META: Record<string, { icon: string; tint: string; question: string }> = {
  'Sebze & Meyve': { icon: 'tomato', tint: 'var(--tint-peach)', question: 'Hangi sebze ve meyveler var?' },
  'Süt Ürünleri & Yumurta': { icon: 'milk', tint: 'var(--tint-sky)', question: 'Buzdolabında bunlardan hangileri var?' },
  'Et & Şarküteri': { icon: 'chicken', tint: 'var(--tint-rose)', question: 'Et ya da şarküteri ürünü var mı?' },
  'Bakliyat & Kuru Gıda': { icon: 'rice', tint: 'var(--tint-butter)', question: 'Kilerde neler var?' },
  'Baharat & Sos': { icon: 'salt', tint: 'var(--tint-mint)', question: 'Yağ, sos ve baharatlardan hangileri var?' },
  'Tatlı Malzemeleri': { icon: 'honey', tint: 'var(--tint-lilac)', question: 'Tatlı yapmak için neler var?' },
  'Kahve & Çay': { icon: 'cezve', tint: 'var(--tint-peach)', question: 'Kahve ve çaydan neler var?' },
};

const ITEM_ICON: Record<string, string> = {
  Domates: 'tomato',
  'Yeşil Biber': 'pepper',
  Soğan: 'onion',
  Sarımsak: 'garlic',
  Patates: 'potato',
  Salatalık: 'cucumber',
  Maydanoz: 'parsley',
  Limon: 'lemon',
  Yumurta: 'egg',
  Tereyağı: 'butter',
  'Kaşar Peyniri': 'cheese',
  'Beyaz Peynir': 'feta',
  Yoğurt: 'yogurt',
  Krema: 'cream',
  Süt: 'milk',
  'Tavuk Göğsü': 'chicken',
  Kıyma: 'mince',
  Sucuk: 'sausage',
  Makarna: 'pasta',
  Pirinç: 'rice',
  'İnce Bulgur': 'bulgur',
  'Kırmızı Mercimek': 'lentil',
  Un: 'flour',
  Zeytinyağı: 'oliveOil',
  Salça: 'paste',
  Tuz: 'salt',
  Karabiber: 'blackPepper',
  'Pul Biber': 'chili',
  Nane: 'mint',
  Kimyon: 'cumin',
  Su: 'water',
  Patlıcan: 'eggplant',
  Kabak: 'zucchini',
  Havuç: 'carrot',
  Ispanak: 'spinach',
  Mantar: 'mushroom',
  'Kuru Fasulye': 'beans',
  Nohut: 'chickpea',
  Yufka: 'yufka',
  Ekmek: 'bread',
  Şehriye: 'vermicelli',
  Şeker: 'sugar',
  'Sıvı Yağ': 'oil',
  'Pilavlık Bulgur': 'bulgur',
  Muz: 'banana',
  'Kuşbaşı Et': 'steak',
  İrmik: 'bulgur',
  Nişasta: 'flour',
  'Asma Yaprağı': 'grapeLeaf',
  Tarçın: 'cinnamon',
  Bal: 'honey',
  Kakao: 'cocoa',
  Vanilya: 'packet',
  'Kabartma Tozu': 'packet',
  Maya: 'packet',
  Ceviz: 'walnut',
  'Türk Kahvesi': 'coffeeBeans',
  'Filtre Kahve': 'coffeeBeans',
  'Granül Kahve': 'coffeeJar',
  'Siyah Çay': 'teaGlass',
  Salep: 'mug',
  Buz: 'ice',
};

/** Malzemenin doodle ikonu; tanınmayan (kullanıcının eklediği) malzemeler için sepet. */
export const itemIcon = (name: string) => ITEM_ICON[name] ?? 'basket';

/** Tarif düzenleyicide seçilebilecek çizimler ve renkler. */
export const ART_ICON_CHOICES = [
  'pan', 'pot', 'soup', 'pastaPlate', 'rice', 'kofte', 'saladBowl', 'borek', 'manti', 'lahmacun', 'pide', 'sarma',
  'pudding', 'pancake', 'cake', 'helva', 'lokma', 'bread', 'chicken', 'steak', 'egg', 'eggplant', 'mushroom', 'heart',
  'mug', 'cezve', 'teaGlass', 'icedCoffee', 'ayranGlass', 'lemonade', 'smoothie', 'banana', 'honey', 'sparkle',
];
export const ART_TINT_CHOICES = [
  'var(--tint-peach)', 'var(--tint-butter)', 'var(--tint-mint)', 'var(--tint-sky)', 'var(--tint-lilac)', 'var(--tint-rose)',
];

/** Tarif kartlarındaki çizim ve arka plan rengi (yerleşik ilk tarifler için). */
export const RECIPE_ART: Record<string, { icon: string; tint: string }> = {
  menemen: { icon: 'pan', tint: 'var(--tint-peach)' },
  'kremali-tavuklu-makarna': { icon: 'pastaPlate', tint: 'var(--tint-butter)' },
  'mercimek-corbasi': { icon: 'soup', tint: 'var(--tint-peach)' },
  'kasarli-omlet': { icon: 'cheese', tint: 'var(--tint-butter)' },
  'sucuklu-yumurta': { icon: 'pan', tint: 'var(--tint-rose)' },
  'yumurtali-patates': { icon: 'potato', tint: 'var(--tint-lilac)' },
  'tavuk-sote': { icon: 'pot', tint: 'var(--tint-rose)' },
  'tereyagli-pilav': { icon: 'rice', tint: 'var(--tint-sky)' },
  'yayla-corbasi': { icon: 'soup', tint: 'var(--tint-mint)' },
  cacik: { icon: 'saladBowl', tint: 'var(--tint-mint)' },
  'kasarli-makarna': { icon: 'pastaPlate', tint: 'var(--tint-lilac)' },
  'kiymali-makarna': { icon: 'pastaPlate', tint: 'var(--tint-peach)' },
  'mercimek-koftesi': { icon: 'kofte', tint: 'var(--tint-butter)' },
};

/** Tarifin kendi çizim bilgisi varsa onu, yoksa tablodakini kullanır. */
export const recipeArt = (recipe: Recipe) =>
  recipe.icon
    ? { icon: recipe.icon, tint: recipe.tint ?? 'var(--tint-peach)' }
    : (RECIPE_ART[recipe.id] ?? { icon: 'pot', tint: 'var(--tint-peach)' });
