import type { PantryMeta, Recipe, ShoppingItem } from './types';
import { convert } from './units';
import { capitalize, normalize, uid } from './utils';

/* ---------------- Tarihler ---------------- */

const pad = (n: number) => String(n).padStart(2, '0');
export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const todayISO = () => toISO(new Date());
export const fromISO = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (iso: string, n: number) => {
  const d = fromISO(iso);
  d.setDate(d.getDate() + n);
  return toISO(d);
};
/** Haftanın pazartesisi */
export const weekStart = (iso: string) => {
  const d = fromISO(iso);
  const dow = (d.getDay() + 6) % 7; // Pzt = 0
  d.setDate(d.getDate() - dow);
  return toISO(d);
};
export const daysBetween = (fromIso: string, toIso: string) =>
  Math.round((fromISO(toIso).getTime() - fromISO(fromIso).getTime()) / 86_400_000);

const DAY_NAMES = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const DAY_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

export const dayName = (iso: string) => DAY_NAMES[fromISO(iso).getDay()];
export const dayShort = (iso: string) => DAY_SHORT[fromISO(iso).getDay()];
export const dayLabel = (iso: string) => {
  const d = fromISO(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};
export const relativeDay = (iso: string) => {
  const diff = daysBetween(todayISO(), iso);
  if (diff === 0) return 'Bugün';
  if (diff === 1) return 'Yarın';
  if (diff === -1) return 'Dün';
  return dayName(iso);
};

/* ---------------- Son kullanma ---------------- */

export interface Expiring {
  name: string;
  days: number;
}

/** Son kullanma tarihine `within` gün ya da daha az kalan (veya geçmiş) dolap malzemeleri. */
export function expiringItems(pantry: string[], meta: Record<string, PantryMeta>, within = 3): Expiring[] {
  const today = todayISO();
  return pantry
    .map((name) => ({ name, exp: meta[normalize(name)]?.expires }))
    .filter((x): x is { name: string; exp: string } => !!x.exp)
    .map((x) => ({ name: x.name, days: daysBetween(today, x.exp) }))
    .filter((x) => x.days <= within)
    .sort((a, b) => a.days - b.days);
}

export const expiryText = (days: number) =>
  days < 0 ? 'Süresi geçti' : days === 0 ? 'Bugün bitiyor' : days === 1 ? 'Yarın bitiyor' : `${days} gün kaldı`;

/* ---------------- Miktarlar ---------------- */

/** Dolaptaki miktarı istenen birime çevirir; miktar bilinmiyorsa ya da çevrilemiyorsa null. */
export function haveAmount(meta: PantryMeta | undefined, unit: string): number | null {
  if (!meta || meta.qty === undefined || !meta.unit) return null;
  return convert(meta.qty, meta.unit, unit);
}

export interface Need {
  name: string;
  qty?: number;
  unit?: string;
}

/**
 * Bir tarif için alınması gerekenler: dolapta hiç olmayanlar tam miktarıyla,
 * miktarı bilinip yetmeyenler eksik kalan kadarıyla.
 */
export function shortages(
  recipe: Recipe,
  servings: number,
  have: Set<string>,
  meta: Record<string, PantryMeta>,
  includeOptional = false,
): Need[] {
  const scale = servings / recipe.baseServings;
  const out: Need[] = [];
  for (const ing of recipe.ingredients) {
    if (ing.optional && !includeOptional) continue;
    const key = normalize(ing.name);
    const need = ing.amount * scale;
    if (!have.has(key)) {
      out.push({ name: ing.name, qty: need, unit: ing.unit });
      continue;
    }
    const got = haveAmount(meta[key], ing.unit);
    if (got !== null && got < need) out.push({ name: ing.name, qty: need - got, unit: ing.unit });
  }
  return out;
}

/** Aynı malzemeleri (birimleri çevrilebiliyorsa) toplayarak birleştirir. */
export function mergeNeeds(list: Need[]): Need[] {
  const out: Need[] = [];
  for (const n of list) {
    const key = normalize(n.name);
    const existing = out.find((o) => normalize(o.name) === key && (o.qty === undefined || n.qty === undefined || convert(n.qty, n.unit!, o.unit!) !== null));
    if (!existing) {
      out.push({ ...n });
    } else if (existing.qty !== undefined && n.qty !== undefined) {
      existing.qty += convert(n.qty, n.unit!, existing.unit!)!;
    } else {
      existing.qty = undefined;
      existing.unit = undefined;
    }
  }
  return out;
}

/** İhtiyaçları alışveriş listesine ekler; listede zaten olanların miktarını artırır. */
export function mergeIntoShopping(list: ShoppingItem[], needs: Need[]): { list: ShoppingItem[]; added: number; updated: number } {
  const next = list.map((i) => ({ ...i }));
  let added = 0;
  let updated = 0;
  for (const n of needs) {
    const name = capitalize(n.name);
    if (!name) continue;
    const key = normalize(name);
    const open = next.find((i) => !i.checked && normalize(i.name) === key);
    if (!open) {
      next.push({ id: uid(), name, checked: false, ...(n.qty !== undefined ? { qty: roundQty(n.qty), unit: n.unit } : {}) });
      added++;
      continue;
    }
    if (open.qty !== undefined && n.qty !== undefined && open.unit) {
      const c = convert(n.qty, n.unit!, open.unit);
      if (c !== null) {
        open.qty = roundQty(open.qty + c);
        updated++;
      }
    }
  }
  return { list: next, added, updated };
}

export const roundQty = (q: number) => Math.round(q * 100) / 100;

export interface Consumption {
  name: string;
  /** Pişirdikten sonra kalan (meta biriminde); miktar bilinmiyorsa null */
  remaining: number | null;
  unit?: string;
}

/** Pişirince dolaptaki temel olmayan malzemelerden ne kalacağını hesaplar. */
export function consumption(
  recipe: Recipe,
  servings: number,
  pantrySet: Set<string>,
  meta: Record<string, PantryMeta>,
  staples: Set<string>,
): Consumption[] {
  const scale = servings / recipe.baseServings;
  return recipe.ingredients
    .filter((i) => pantrySet.has(normalize(i.name)) && !staples.has(normalize(i.name)))
    .map((i) => {
      const m = meta[normalize(i.name)];
      if (!m || m.qty === undefined || !m.unit) return { name: i.name, remaining: null };
      const used = convert(i.amount * scale, i.unit, m.unit);
      if (used === null) return { name: i.name, remaining: null };
      return { name: i.name, remaining: roundQty(m.qty - used), unit: m.unit };
    });
}
