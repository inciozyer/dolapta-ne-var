import type { Recipe } from '../types';
import { massG, volumeMl } from '../units';
import { normalize } from '../utils';

/**
 * Yaklaşık besin değerleri (100 g için) ve birim ağırlıkları.
 * Kaynak: genel besin tablolarındaki ortalama değerler; tarif tahmini içindir, kesin değildir.
 * k: kcal / 100 g, p: protein g / 100 g, d: yoğunluk g/ml (hacim ölçüleri için),
 * u: sayım birimi başına gram (adet, diş, dilim…)
 */
interface Info {
  k: number;
  p: number;
  d?: number;
  u?: Record<string, number>;
}

const SPICE = { d: 0.5 };

const TABLE: Record<string, Info> = {
  Domates: { k: 18, p: 0.9, u: { adet: 120 } },
  'Yeşil Biber': { k: 20, p: 0.9, u: { adet: 30 } },
  Soğan: { k: 40, p: 1.1, u: { adet: 110 } },
  Sarımsak: { k: 149, p: 6.4, u: { diş: 5, adet: 40 } },
  Patates: { k: 77, p: 2, u: { adet: 170 } },
  Havuç: { k: 41, p: 0.9, u: { adet: 70 } },
  Patlıcan: { k: 25, p: 1, u: { adet: 250 } },
  Kabak: { k: 17, p: 1.2, u: { adet: 200 } },
  Ispanak: { k: 23, p: 2.9, u: { demet: 250 } },
  Mantar: { k: 22, p: 3.1, u: { adet: 20 } },
  Salatalık: { k: 15, p: 0.7, u: { adet: 150 } },
  Maydanoz: { k: 36, p: 3, u: { demet: 50 } },
  Limon: { k: 29, p: 1.1, u: { adet: 100 } },
  Muz: { k: 89, p: 1.1, u: { adet: 120 } },
  Yumurta: { k: 143, p: 12.6, u: { adet: 55 } },
  Tereyağı: { k: 717, p: 0.9, d: 0.91 },
  'Kaşar Peyniri': { k: 380, p: 26 },
  'Beyaz Peynir': { k: 264, p: 14 },
  Yoğurt: { k: 61, p: 3.5, d: 1.03 },
  Krema: { k: 340, p: 2, d: 1 },
  Süt: { k: 61, p: 3.2, d: 1.03 },
  'Tavuk Göğsü': { k: 120, p: 22.5 },
  Kıyma: { k: 250, p: 17 },
  'Kuşbaşı Et': { k: 200, p: 20 },
  Sucuk: { k: 450, p: 20 },
  Makarna: { k: 371, p: 13 },
  Şehriye: { k: 371, p: 13, d: 0.5 },
  Pirinç: { k: 360, p: 7, d: 0.85 },
  'Pilavlık Bulgur': { k: 342, p: 12, d: 0.75 },
  'İnce Bulgur': { k: 342, p: 12, d: 0.7 },
  'Kırmızı Mercimek': { k: 358, p: 24, d: 0.85 },
  'Kuru Fasulye': { k: 333, p: 23, d: 0.8 },
  Nohut: { k: 364, p: 19, d: 0.8 },
  Un: { k: 364, p: 10, d: 0.55 },
  İrmik: { k: 360, p: 12.7, d: 0.7 },
  Nişasta: { k: 381, p: 0.3, d: 0.6 },
  Ekmek: { k: 265, p: 9, u: { dilim: 30, adet: 300 } },
  Yufka: { k: 300, p: 9, u: { adet: 150 } },
  'Asma Yaprağı': { k: 93, p: 5.6, u: { adet: 3 } },
  Zeytinyağı: { k: 884, p: 0, d: 0.92 },
  'Sıvı Yağ': { k: 884, p: 0, d: 0.92 },
  Salça: { k: 82, p: 4.3, d: 1.1 },
  Tuz: { k: 0, p: 0, d: 1.2 },
  Su: { k: 0, p: 0, d: 1 },
  Buz: { k: 0, p: 0, d: 0.9, u: { adet: 25 } },
  Karabiber: { k: 251, p: 10, ...SPICE },
  'Pul Biber': { k: 282, p: 12, ...SPICE },
  Nane: { k: 285, p: 20, ...SPICE },
  Kimyon: { k: 375, p: 18, ...SPICE },
  Tarçın: { k: 247, p: 4, ...SPICE, u: { çubuk: 3 } },
  Şeker: { k: 387, p: 0, d: 0.85 },
  Bal: { k: 304, p: 0.3, d: 1.4 },
  Kakao: { k: 228, p: 20, d: 0.45 },
  Vanilya: { k: 288, p: 0, u: { paket: 5 } },
  'Kabartma Tozu': { k: 53, p: 0, u: { paket: 10 } },
  Maya: { k: 325, p: 40, d: 0.6, u: { paket: 10 } },
  Ceviz: { k: 654, p: 15, d: 0.5, u: { adet: 5 } },
  // Kahve ve çayın telvesi/yaprağı içilmez; demlenmiş halinin kalorisi önemsiz.
  'Türk Kahvesi': { k: 0, p: 0, d: 0.4 },
  'Filtre Kahve': { k: 0, p: 0, d: 0.4 },
  'Granül Kahve': { k: 0, p: 0, d: 0.4 },
  'Siyah Çay': { k: 0, p: 0, d: 0.4 },
  Salep: { k: 400, p: 0, d: 0.6 },
  'Kırmızı Biber': { k: 31, p: 1, u: { adet: 120 } },
  'Taze Soğan': { k: 32, p: 1.8, u: { adet: 15, demet: 100 } },
  Brokoli: { k: 34, p: 2.8, u: { adet: 400 } },
  Lahana: { k: 25, p: 1.3, u: { adet: 1000 } },
  Bezelye: { k: 81, p: 5.4, d: 0.6 },
  Mısır: { k: 86, p: 3.3, d: 0.7, u: { adet: 150 } },
  Marul: { k: 15, p: 1.4, u: { adet: 300, yaprak: 10 } },
  Roka: { k: 25, p: 2.6, u: { demet: 60 } },
  Dereotu: { k: 43, p: 3.5, u: { demet: 40 } },
  Portakal: { k: 47, p: 0.9, u: { adet: 180 } },
  Elma: { k: 52, p: 0.3, u: { adet: 180 } },
  Çilek: { k: 32, p: 0.7, u: { adet: 12 }, d: 0.6 },
  Nar: { k: 83, p: 1.7, d: 0.75, u: { adet: 280 } },
  Avokado: { k: 160, p: 2, u: { adet: 170 } },
  Zeytin: { k: 145, p: 1, u: { adet: 4 }, d: 0.6 },
  'Ton Balığı': { k: 130, p: 26, u: { adet: 120, kutu: 120 } },
  Sumak: { k: 280, p: 4, ...SPICE },
  'Nar Ekşisi': { k: 270, p: 0, d: 1.35 },
  'Soya Sosu': { k: 53, p: 8, d: 1.15 },
  Sirke: { k: 18, p: 0, d: 1 },
  'Balsamik Sirke': { k: 88, p: 0.5, d: 1.06 },
  'Biber Salçası': { k: 80, p: 3, d: 1.1 },
  Hardal: { k: 66, p: 4, d: 1.05 },
  Mayonez: { k: 680, p: 1, d: 0.95 },
  Ketçap: { k: 101, p: 1, d: 1.15 },
  'Acı Sos': { k: 12, p: 0.5, d: 1 },
  Tahin: { k: 595, p: 17, d: 1.05 },
  Pekmez: { k: 290, p: 0, d: 1.4 },
};

const BY_KEY = new Map(Object.entries(TABLE).map(([k, v]) => [normalize(k), v]));

/** Genel sayım birimlerinin varsayılan ağırlıkları. */
const COUNT_DEFAULT: Record<string, number> = { paket: 10, tutam: 0.5, demet: 50, çubuk: 3, dilim: 30, diş: 5 };

function grams(name: string, amount: number, unit: string): number | null {
  const info = BY_KEY.get(normalize(name));
  if (!info) return null;
  const g = massG(unit);
  if (g) return amount * g;
  const ml = volumeMl(unit);
  if (ml) return amount * ml * (info.d ?? 1);
  const per = info.u?.[unit] ?? COUNT_DEFAULT[unit];
  return per ? amount * per : null;
}

export interface Nutrition {
  kcal: number;
  protein: number;
  /** Hesaba katılamayan (tabloda olmayan) malzeme sayısı */
  unknown: number;
}

/** Bir porsiyon için yaklaşık kalori ve protein. İsteğe bağlı malzemeler dahil edilmez. */
export function nutritionPerServing(recipe: Recipe): Nutrition {
  let kcal = 0;
  let protein = 0;
  let unknown = 0;
  const fried = recipe.steps.some((s) => normalize(s.instruction).includes('kızart'));
  for (const ing of recipe.ingredients) {
    if (ing.optional) continue;
    const g = grams(ing.name, ing.amount, ing.unit);
    const info = BY_KEY.get(normalize(ing.name));
    if (g === null || !info) {
      unknown++;
      continue;
    }
    // Kızartma yağının çoğu tavada kalır: yalnızca ~%15'ini say.
    const absorbed = fried && normalize(ing.name) === normalize('Sıvı Yağ') && g > 150 ? 0.15 : 1;
    kcal += (g * info.k * absorbed) / 100;
    protein += (g * info.p) / 100;
  }
  const n = Math.max(1, recipe.baseServings);
  return { kcal: Math.round(kcal / n / 5) * 5, protein: Math.round(protein / n), unknown };
}
