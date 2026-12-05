import type { Ingredient, Recipe, RecipeMatch } from './types';

/** Türkçe'ye duyarlı küçük harf + boşluk temizliği ("IŞIK" → "ışık", "İnce" → "ince"). */
export const normalize = (s: string) => s.trim().toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ');

/** "domates" → "Domates" (Türkçe kurallarıyla). */
export const capitalize = (s: string) => {
  const t = s.trim().replace(/\s+/g, ' ');
  return t.charAt(0).toLocaleUpperCase('tr-TR') + t.slice(1);
};

export const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

const FRACTIONS: Record<string, string> = { '0.25': '¼', '0.5': '½', '0.75': '¾' };

/** 0.5 → "½", 1.5 → "1½", 2.333 → "2,3" */
export const formatAmount = (amount: number) => {
  const rounded = Math.round(amount * 100) / 100;
  const whole = Math.floor(rounded);
  const frac = String(Math.round((rounded - whole) * 100) / 100);
  if (frac === '0') return String(whole);
  if (FRACTIONS[frac]) return `${whole > 0 ? whole : ''}${FRACTIONS[frac]}`;
  return rounded.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
};

export const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const matchRecipe = (recipe: Recipe, have: Set<string>): RecipeMatch => {
  const matched: Ingredient[] = [];
  const missing: Ingredient[] = [];
  for (const ing of recipe.ingredients) {
    if (have.has(normalize(ing.name))) matched.push(ing);
    else missing.push(ing);
  }
  const required = recipe.ingredients.filter((i) => !i.optional);
  const requiredHave = required.filter((i) => have.has(normalize(i.name))).length;
  const percentage = required.length ? Math.round((requiredHave / required.length) * 100) : 100;
  return { recipe, matched, missing, percentage };
};

/** Paylaşım menüsü varsa onu, yoksa panoya kopyalamayı kullanır. */
export async function shareText(title: string, text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (navigator.share) {
      await navigator.share({ title, text });
      return 'shared';
    }
    await navigator.clipboard.writeText(text);
    return 'copied';
  } catch (err) {
    // Kullanıcı paylaşım menüsünü kapattıysa hata sayma.
    if (err instanceof DOMException && err.name === 'AbortError') return 'shared';
    return 'failed';
  }
}
