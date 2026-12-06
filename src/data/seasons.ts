export type Season = 'kış' | 'ilkbahar' | 'yaz' | 'sonbahar';

export function seasonOf(date = new Date()): Season {
  const m = date.getMonth(); // 0 = Ocak
  if (m === 11 || m <= 1) return 'kış';
  if (m <= 4) return 'ilkbahar';
  if (m <= 7) return 'yaz';
  return 'sonbahar';
}

export const SEASON_META: Record<Season, { title: string; subtitle: string; icon: string; tint: string }> = {
  kış: { title: 'Kış lezzetleri', subtitle: 'İçini ısıtacak çorbalar, salep ve tatlılar', icon: 'mug', tint: 'var(--tint-sky)' },
  ilkbahar: { title: 'Bahar sofrası', subtitle: 'Taze yeşillikler ve hafif tabaklar', icon: 'spinach', tint: 'var(--tint-mint)' },
  yaz: { title: 'Yaz serinliği', subtitle: 'Soğuk içecekler, zeytinyağlılar ve salatalar', icon: 'lemonade', tint: 'var(--tint-butter)' },
  sonbahar: { title: 'Sonbahar keyfi', subtitle: 'Bakliyatlar, mantar ve fırın yemekleri', icon: 'mushroom', tint: 'var(--tint-peach)' },
};

/** Mevsimine en çok yakışan tarifler (her kategoriden). */
export const SEASONAL: Record<Season, string[]> = {
  kış: [
    'mercimek-corbasi', 'ezogelin', 'yayla-corbasi', 'domates-corbasi', 'sehriyeli-tavuk-corbasi', 'kuru-fasulye',
    'nohut-yemegi', 'tas-kebabi', 'hunkar-begendi', 'ispanak-yemegi', 'firin-makarna', 'kiymali-patates', 'manti',
    'salep', 'sicak-cikolata', 'bal-limon-cayi', 'sutlu-turk-kahvesi', 'demlik-cay', 'mocha',
    'sutlac', 'irmik-helvasi', 'un-helvasi', 'kazandibi',
    'lahana-salatasi', 'piyaz', 'brokoli-salatasi', 'kisir', 'tahin-pekmez', 'meyve-salatasi',
  ],
  ilkbahar: [
    'ispanak-yemegi', 'mucver', 'coban-salata', 'cacik', 'havuc-tarator', 'yaprak-sarma', 'tavuk-sis', 'menemen',
    'sigara-boregi', 'lahmacun', 'latte', 'muzlu-sut', 'limonata', 'muhallebi', 'revani', 'islak-kek',
    'mevsim-salatasi', 'patates-salatasi', 'roka-salatasi', 'avokado-salatasi', 'sezar-salata',
  ],
  yaz: [
    'imam-bayildi', 'karniyarik', 'ali-nazik', 'patlican-musakka', 'mucver', 'cacik', 'coban-salata', 'havuc-tarator',
    'menemen', 'tavuk-sis', 'ayran', 'limonata', 'buzlu-latte', 'dalgona', 'muzlu-smoothie', 'muhallebi', 'supangle',
    'gavurdagi', 'acili-ezme', 'kozlenmis-biber', 'ton-balikli-salata', 'avokado-salatasi', 'meyve-salatasi', 'patates-salatasi',
  ],
  sonbahar: [
    'kuru-fasulye', 'nohut-yemegi', 'mantar-sote', 'mantarli-tavuk', 'ezogelin', 'firinda-tavuk-sebze', 'izmir-kofte',
    'icli-kofte', 'kiymali-pide', 'bulgur-pilavi', 'filtre-kahve', 'mocha', 'demlik-cay', 'lokma', 'islak-kek', 'irmik-helvasi',
    'gavurdagi', 'kisir', 'nohut-salatasi', 'roka-salatasi', 'soya-soslu-tavuk', 'balli-hardalli-tavuk',
  ],
};
