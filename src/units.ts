import { formatAmount } from './utils';

/** Hacim birimleri → ml */
const VOLUME: Record<string, number> = {
  ml: 1,
  litre: 1000,
  'su bardağı': 200,
  'kahve fincanı': 70,
  kupa: 250,
  'yemek kaşığı': 15,
  'tatlı kaşığı': 10,
  'çay kaşığı': 5,
};
/** Ağırlık birimleri → gram */
const MASS: Record<string, number> = { gram: 1, kilogram: 1000 };

export const PANTRY_UNITS = ['adet', 'gram', 'kilogram', 'ml', 'litre', 'su bardağı', 'paket', 'demet', 'dilim', 'diş'];

export const volumeMl = (unit: string) => VOLUME[unit];
export const massG = (unit: string) => MASS[unit];

/** Aynı türden (ağırlık↔ağırlık, hacim↔hacim, aynı sayım birimi) çevrilebiliyorsa çevirir. */
export function convert(amount: number, from: string, to: string): number | null {
  if (from === to) return amount;
  if (MASS[from] && MASS[to]) return (amount * MASS[from]) / MASS[to];
  if (VOLUME[from] && VOLUME[to]) return (amount * VOLUME[from]) / VOLUME[to];
  return null;
}

/** "1500 gram" yerine "1,5 kilogram" gibi okunaklı gösterim. */
export function formatQty(qty: number, unit: string) {
  if (unit === 'gram' && qty >= 1000) return `${formatAmount(qty / 1000)} kilogram`;
  if (unit === 'ml' && qty >= 1000) return `${formatAmount(qty / 1000)} litre`;
  return `${formatAmount(qty)} ${unit}`;
}
