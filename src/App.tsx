import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { CalendarDays, ChefHat, Heart, ShoppingBasket } from 'lucide-react';
import { PANTRY_CATEGORIES, RECIPES, STAPLES } from './data/recipes';
import { recipeArt } from './data/pantry';
import type { MealPlan, PantryMeta, Recipe, RecipeNote, ShoppingItem, Tab, ToastData, ViewState } from './types';
import { capitalize, matchRecipe, normalize, shareText, uid } from './utils';
import { isBoolean, isNumberRecord, isStringArray, useLocalStorage } from './hooks/useLocalStorage';
import {
  consumption, expiringItems, mergeIntoShopping, mergeNeeds, relativeDay, roundQty, todayISO,
} from './stock';
import type { Need } from './stock';
import { convert } from './units';
import { renderRecipeCard, shareOrDownload } from './shareCard';
import { HomeTab } from './components/HomeTab';
import { PantryWizard } from './components/PantryWizard';
import { KitchenTab } from './components/KitchenTab';
import type { KitchenView } from './components/KitchenTab';
import { RecipeCard } from './components/RecipeCard';
import { RecipeDetail } from './components/RecipeDetail';
import { Toast } from './components/Toast';
import { Doodle } from './components/Doodle';
import { RecipeEditor } from './components/RecipeEditor';
import { PlanTab, DayPickerSheet } from './components/PlanTab';
import { SuggestSheet } from './components/SuggestSheet';
import { PantryItemSheet } from './components/PantryItemSheet';
import { SettingsPage } from './components/SettingsPage';
import { Sheet } from './components/Sheet';
import './App.css';
import './wizard.css';
import './features.css';

// Pişirme modu ilk ekranda gerekmiyor: ayrı parça olarak yüklensin.
const CookingMode = lazy(() => import('./components/CookingMode').then((m) => ({ default: m.CookingMode })));

const ROOT_VIEW: ViewState = { recipeId: null, cooking: false, wizardStep: null, editorId: null, settings: false };
const STAPLE_SET = new Set(STAPLES.map(normalize));
const KNOWN_NAMES = new Map(PANTRY_CATEGORIES.flatMap((c) => c.items).map((i) => [normalize(i), i]));

/** history.state'i güvenle ViewState'e çevirir (eski sürümden kalan kayıtlar dahil). */
const toView = (v: unknown): ViewState | null => {
  if (typeof v !== 'object' || v === null || !('recipeId' in v) || !('cooking' in v)) return null;
  const s = v as Partial<ViewState>;
  return {
    recipeId: typeof s.recipeId === 'string' ? s.recipeId : null,
    cooking: s.cooking === true,
    wizardStep: typeof s.wizardStep === 'number' ? s.wizardStep : null,
    editorId: typeof s.editorId === 'string' ? s.editorId : null,
    settings: s.settings === true,
  };
};

const isShoppingList = (v: unknown): v is ShoppingItem[] =>
  Array.isArray(v) &&
  v.every((x) => x && typeof x.id === 'string' && typeof x.name === 'string' && typeof x.checked === 'boolean');

const isRecipeList = (v: unknown): v is Recipe[] =>
  Array.isArray(v) &&
  v.every(
    (r) =>
      r && typeof r.id === 'string' && typeof r.title === 'string' &&
      Array.isArray(r.ingredients) && Array.isArray(r.steps) && typeof r.baseServings === 'number',
  );

const isObject = <T,>(v: unknown): v is T => typeof v === 'object' && v !== null && !Array.isArray(v);
const isStringRecord = (v: unknown): v is Record<string, string> =>
  isObject<Record<string, unknown>>(v) && Object.values(v).every((x) => typeof x === 'string');

const toggleIn = (list: string[], item: string) => {
  const key = normalize(item);
  return list.some((i) => normalize(i) === key) ? list.filter((i) => normalize(i) !== key) : [...list, item];
};

type SheetState =
  | { type: 'suggest' }
  | { type: 'plan-day'; recipeId: string; servings: number }
  | { type: 'pantry-item'; name: string }
  | { type: 'share'; recipeId: string }
  | null;

export default function App() {
  const [tab, setTab] = useState<Tab>('pantry');
  const [kitchenView, setKitchenView] = useState<KitchenView>('list');
  const [view, setView] = useState<ViewState>(() => toView(history.state) ?? ROOT_VIEW);
  const viewRef = useRef(view);
  viewRef.current = view;
  // null = tarifin kendi porsiyonu
  const [servingsOverride, setServings] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);
  const [sheet, setSheet] = useState<SheetState>(null);

  const [pantry, setPantry] = useLocalStorage<string[]>('dolap_pantry', ['Yumurta', 'Tereyağı', 'Tuz'], isStringArray);
  const [pantryMeta, setPantryMeta] = useLocalStorage<Record<string, PantryMeta>>('dolap_pantry_meta', {}, isObject);
  const [customItems, setCustomItems] = useLocalStorage<string[]>('dolap_custom', [], isStringArray);
  const [assumeStaples, setAssumeStaples] = useLocalStorage<boolean>('dolap_staples', true, isBoolean);
  const [favorites, setFavorites] = useLocalStorage<string[]>('dolap_favorites', [], isStringArray);
  const [shopping, setShopping] = useLocalStorage<ShoppingItem[]>('dolap_shopping', [], isShoppingList);
  const [cookCounts, setCookCounts] = useLocalStorage<Record<string, number>>('dolap_cooked', {}, isNumberRecord);
  const [lastCooked, setLastCooked] = useLocalStorage<Record<string, string>>('dolap_last_cooked', {}, isStringRecord);
  const [userRecipes, setUserRecipes] = useLocalStorage<Recipe[]>('dolap_user_recipes', [], isRecipeList);
  const [plan, setPlan] = useLocalStorage<MealPlan>('dolap_plan', {}, isObject);
  const [notes, setNotes] = useLocalStorage<Record<string, RecipeNote>>('dolap_notes', {}, isObject);

  const allRecipes = useMemo(() => [...userRecipes, ...RECIPES], [userRecipes]);
  const recipeById = useMemo(() => new Map(allRecipes.map((r) => [r.id, r])), [allRecipes]);

  // --- Gezinme: telefonun geri tuşu uygulamadan çıkmak yerine bir önceki ekrana dönsün ---
  useEffect(() => {
    if (!toView(history.state)) history.replaceState(ROOT_VIEW, '');
    const onPop = (e: PopStateEvent) => {
      setSheet(null);
      setView(toView(e.state) ?? ROOT_VIEW);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((next: ViewState) => {
    history.pushState(next, '');
    setSheet(null);
    setView(next);
    window.scrollTo(0, 0);
  }, []);
  const goBack = useCallback(() => history.back(), []);

  const openRecipe = useCallback(
    (id: string) => {
      setServings(null);
      // Sihirbazdan açıldıysa geri dönünce aynı adıma dönülsün diye wizardStep korunur.
      navigate({ ...viewRef.current, recipeId: id, cooking: false, settings: false });
    },
    [navigate],
  );

  const notify = useCallback((message: string, onAction?: () => void, actionLabel?: string) => {
    setToast({ id: Date.now(), message, onAction, actionLabel });
  }, []);
  const closeToast = useCallback(() => setToast(null), []);
  const closeSheet = useCallback(() => setSheet(null), []);

  // --- Malzeme sihirbazı ---
  const openWizard = useCallback(() => navigate({ ...ROOT_VIEW, wizardStep: 0 }), [navigate]);
  const setWizardStep = useCallback((step: number) => {
    // Adımlar arası geçiş geçmişe eklenmez: geri tuşu sihirbazı kapatır.
    const next = { ...viewRef.current, wizardStep: step };
    history.replaceState(next, '');
    setView(next);
  }, []);

  // --- Kendi tariflerin ---
  const openEditor = useCallback((id: string) => navigate({ ...viewRef.current, editorId: id }), [navigate]);

  const saveRecipe = useCallback(
    (recipe: Recipe) => {
      const isNew = !userRecipes.some((r) => r.id === recipe.id);
      setUserRecipes((list) => (isNew ? [recipe, ...list] : list.map((r) => (r.id === recipe.id ? recipe : r))));
      notify(isNew ? 'Tarifin eklendi' : 'Değişiklikler kaydedildi');
      if (isNew) {
        // Düzenleyici ekranının yerine yeni tarifin detayını koy: geri tuşu ana sayfaya döner.
        const next = { ...viewRef.current, editorId: null, recipeId: recipe.id, cooking: false };
        history.replaceState(next, '');
        setServings(null);
        setView(next);
        window.scrollTo(0, 0);
      } else {
        history.back();
      }
    },
    [userRecipes, setUserRecipes, notify],
  );

  const deleteRecipe = useCallback(
    (id: string) => {
      const index = userRecipes.findIndex((r) => r.id === id);
      if (index < 0) return;
      const removed = userRecipes[index];
      setUserRecipes((list) => list.filter((r) => r.id !== id));
      notify(`“${removed.title}” silindi`, () =>
        setUserRecipes((list) => [...list.slice(0, index), removed, ...list.slice(index)]),
      );
      history.back();
    },
    [userRecipes, setUserRecipes, notify],
  );

  // --- Türetilmiş veriler ---
  const pantrySet = useMemo(() => new Set(pantry.map(normalize)), [pantry]);
  const haveSet = useMemo(
    () => (assumeStaples ? new Set([...pantrySet, ...STAPLE_SET]) : pantrySet),
    [pantrySet, assumeStaples],
  );

  const matches = useMemo(
    () =>
      allRecipes.map((r) => matchRecipe(r, haveSet)).sort(
        (a, b) =>
          b.percentage - a.percentage ||
          a.missing.filter((m) => !m.optional).length - b.missing.filter((m) => !m.optional).length ||
          a.recipe.prepTimeMinutes - b.recipe.prepTimeMinutes,
      ),
    [haveSet, allRecipes],
  );

  const expiring = useMemo(() => expiringItems(pantry, pantryMeta), [pantry, pantryMeta]);
  const openShoppingCount = shopping.filter((i) => !i.checked).length;

  // --- Dolap ---
  const setMeta = useCallback(
    (name: string, meta: PantryMeta | null) =>
      setPantryMeta((all) => {
        const key = normalize(name);
        const next = { ...all };
        if (!meta || (meta.qty === undefined && !meta.expires)) delete next[key];
        else next[key] = meta;
        return next;
      }),
    [setPantryMeta],
  );

  const togglePantry = useCallback(
    (item: string) => {
      if (pantrySet.has(normalize(item))) setMeta(item, null);
      setPantry((p) => toggleIn(p, item));
    },
    [pantrySet, setPantry, setMeta],
  );

  const addCustom = useCallback(
    (item: string) => {
      const key = normalize(item);
      setCustomItems((c) => (c.some((i) => normalize(i) === key) ? c : [...c, item]));
      setPantry((p) => (p.some((i) => normalize(i) === key) ? p : [...p, item]));
      notify(`“${item}” dolaba eklendi`);
    },
    [setCustomItems, setPantry, notify],
  );

  const removeCustom = useCallback(
    (item: string) => {
      const key = normalize(item);
      setCustomItems((c) => c.filter((i) => normalize(i) !== key));
      setPantry((p) => p.filter((i) => normalize(i) !== key));
      setMeta(item, null);
    },
    [setCustomItems, setPantry, setMeta],
  );

  const setManyPantry = useCallback(
    (items: string[], selected: boolean) =>
      setPantry((p) => {
        const keys = new Set(items.map(normalize));
        const rest = p.filter((i) => !keys.has(normalize(i)));
        return selected ? [...rest, ...items] : rest;
      }),
    [setPantry],
  );

  const clearPantry = useCallback(() => {
    const previous = pantry;
    const previousMeta = pantryMeta;
    setPantry([]);
    setPantryMeta({});
    notify('Dolap temizlendi', () => {
      setPantry(previous);
      setPantryMeta(previousMeta);
    });
  }, [pantry, pantryMeta, setPantry, setPantryMeta, notify]);

  // --- Alışveriş ---
  const addNeedsToShopping = useCallback(
    (needs: Need[], message?: string) => {
      const { list, added, updated } = mergeIntoShopping(shopping, needs);
      setShopping(list);
      notify(
        message ??
          (added + updated === 0
            ? 'Bunlar zaten listede'
            : `${added} malzeme listeye eklendi${updated ? `, ${updated} malzemenin miktarı artırıldı` : ''}`),
      );
    },
    [shopping, setShopping, notify],
  );
  const addToShopping = useCallback(
    (names: string[], message?: string) => addNeedsToShopping(names.map((name) => ({ name })), message),
    [addNeedsToShopping],
  );

  // --- Dolabım paneli ---
  const addPantryItem = useCallback(
    (name: string) => {
      const key = normalize(name);
      if (pantrySet.has(key)) {
        notify(`“${name}” zaten dolabında`);
        return;
      }
      if (!KNOWN_NAMES.has(key)) setCustomItems((c) => (c.some((i) => normalize(i) === key) ? c : [...c, name]));
      setPantry((p) => [...p, name]);
      notify(`“${name}” dolaba eklendi`, () => setSheet({ type: 'pantry-item', name }), 'Miktar ekle');
    },
    [pantrySet, setPantry, setCustomItems, notify],
  );

  const removePantryItem = useCallback(
    (name: string) => {
      const key = normalize(name);
      const prevMeta = pantryMeta[key];
      setPantry((p) => p.filter((i) => normalize(i) !== key));
      setMeta(name, null);
      notify(`“${name}” dolaptan çıkarıldı`, () => {
        setPantry((p) => (p.some((i) => normalize(i) === key) ? p : [...p, name]));
        if (prevMeta) setMeta(name, prevMeta);
      });
    },
    [pantryMeta, setPantry, setMeta, notify],
  );

  const markUsedUp = useCallback(
    (name: string) => {
      const key = normalize(name);
      setPantry((p) => p.filter((i) => normalize(i) !== key));
      setMeta(name, null);
      addToShopping([name], `“${name}” bitti, alışveriş listesine eklendi`);
    },
    [setPantry, setMeta, addToShopping],
  );

  const deleteShopping = useCallback(
    (id: string) => {
      const index = shopping.findIndex((i) => i.id === id);
      if (index < 0) return;
      const removed = shopping[index];
      setShopping((l) => l.filter((i) => i.id !== id));
      notify(`“${removed.name}” silindi`, () =>
        setShopping((l) => [...l.slice(0, index), removed, ...l.slice(index)]),
      );
    },
    [shopping, setShopping, notify],
  );

  const moveCheckedToPantry = useCallback(() => {
    const bought = shopping.filter((i) => i.checked);
    const names = bought.map((b) => KNOWN_NAMES.get(normalize(b.name)) ?? b.name);
    setPantry((p) => {
      const have = new Set(p.map(normalize));
      return [...p, ...names.filter((n) => !have.has(normalize(n)) && (have.add(normalize(n)), true))];
    });
    // Miktarı bilinenleri dolaptaki miktara ekle
    setPantryMeta((all) => {
      const next = { ...all };
      for (const b of bought) {
        if (b.qty === undefined || !b.unit) continue;
        const key = normalize(b.name);
        const cur = next[key];
        if (cur?.qty !== undefined && cur.unit) {
          const c = convert(b.qty, b.unit, cur.unit);
          if (c !== null) next[key] = { ...cur, qty: roundQty(cur.qty + c) };
        } else if (pantrySet.has(key) && cur === undefined) {
          // Dolapta vardı ama miktarı bilinmiyordu: bilinmez kalsın
        } else {
          next[key] = { ...cur, qty: b.qty, unit: b.unit };
        }
      }
      return next;
    });
    // Listede tanımlı olmayan ürünler "Eklediklerim" altında görünsün.
    setCustomItems((c) => {
      const have = new Set(c.map(normalize));
      const extra = bought
        .map((b) => b.name)
        .filter((n) => !KNOWN_NAMES.has(normalize(n)) && !have.has(normalize(n)) && (have.add(normalize(n)), true));
      return [...c, ...extra];
    });
    setShopping((l) => l.filter((i) => !i.checked));
    notify(`${bought.length} ürün dolaba eklendi`);
  }, [shopping, pantrySet, setPantry, setPantryMeta, setCustomItems, setShopping, notify]);

  const shareShopping = useCallback(async () => {
    const open = shopping.filter((i) => !i.checked);
    const lines = (open.length ? open : shopping).map(
      (i) => `• ${i.name}${i.qty !== undefined && i.unit ? ` (${Math.round(i.qty * 10) / 10} ${i.unit})` : ''}`,
    );
    const r = await shareText('Alışveriş listesi', `🛒 Alışveriş listesi\n${lines.join('\n')}`);
    if (r === 'copied') notify('Liste panoya kopyalandı');
    if (r === 'failed') notify('Paylaşılamadı');
  }, [shopping, notify]);

  // --- Plan ---
  const addToPlan = useCallback(
    (date: string, recipeId: string, servings?: number) => {
      const r = recipeById.get(recipeId);
      if (!r) return;
      setPlan((p) => ({ ...p, [date]: [...(p[date] ?? []), { id: uid(), recipeId, servings: servings ?? r.baseServings }] }));
      notify(`${r.title} → ${relativeDay(date).toLocaleLowerCase('tr-TR')} planına eklendi`);
    },
    [recipeById, setPlan, notify],
  );

  const removeFromPlan = useCallback(
    (date: string, entryId: string) =>
      setPlan((p) => {
        const list = (p[date] ?? []).filter((e) => e.id !== entryId);
        const next = { ...p };
        if (list.length) next[date] = list;
        else delete next[date];
        return next;
      }),
    [setPlan],
  );

  const setPlanServings = useCallback(
    (date: string, entryId: string, servings: number) =>
      setPlan((p) => ({ ...p, [date]: (p[date] ?? []).map((e) => (e.id === entryId ? { ...e, servings } : e)) })),
    [setPlan],
  );

  const addPlanToShopping = useCallback(
    (dates: string[]) => {
      // Önce tüm öğünlerin ihtiyacını topla, sonra dolaptakini düş
      const required: Need[] = [];
      for (const d of dates)
        for (const e of plan[d] ?? []) {
          const r = recipeById.get(e.recipeId);
          if (!r) continue;
          const scale = e.servings / r.baseServings;
          for (const i of r.ingredients) if (!i.optional) required.push({ name: i.name, qty: i.amount * scale, unit: i.unit });
        }
      const total = mergeNeeds(required);
      const needs: Need[] = [];
      for (const n of total) {
        const key = normalize(n.name);
        if (!haveSet.has(key)) {
          needs.push(n);
          continue;
        }
        const m = pantryMeta[key];
        if (n.qty === undefined || !n.unit || m?.qty === undefined || !m.unit) continue; // var, miktar bilinmiyor → yeterli say
        const got = convert(m.qty, m.unit, n.unit);
        if (got !== null && got < n.qty) needs.push({ ...n, qty: n.qty - got });
      }
      if (!needs.length) {
        notify('Planın için gereken her şey dolabında var gibi görünüyor');
        return;
      }
      addNeedsToShopping(needs, `Plan için ${needs.length} malzeme listeye eklendi`);
    },
    [plan, recipeById, haveSet, pantryMeta, addNeedsToShopping, notify],
  );

  // --- Favoriler & notlar ---
  const toggleFavorite = useCallback(
    (id: string) => {
      const isFav = favorites.includes(id);
      setFavorites((f) => (isFav ? f.filter((x) => x !== id) : [...f, id]));
      notify(isFav ? 'Favorilerden çıkarıldı' : 'Favorilere eklendi');
    },
    [favorites, setFavorites, notify],
  );

  const saveNote = useCallback(
    (id: string, note: RecipeNote) =>
      setNotes((all) => {
        const next = { ...all };
        if (!note.rating && !note.note) delete next[id];
        else next[id] = note;
        return next;
      }),
    [setNotes],
  );

  // --- Pişirme bitti ---
  const finishCooking = useCallback(
    (recipe: Recipe, servings: number, usedUp: string[]) => {
      setCookCounts((c) => ({ ...c, [recipe.id]: (c[recipe.id] ?? 0) + 1 }));
      setLastCooked((l) => ({ ...l, [recipe.id]: todayISO() }));
      const gone = new Set(usedUp.map(normalize));
      // Miktarı bilinen ve bitmeyen malzemelerden kullanılan kadarını düş
      const used = consumption(recipe, servings, pantrySet, pantryMeta, STAPLE_SET);
      setPantryMeta((all) => {
        const next = { ...all };
        for (const c of used) {
          const key = normalize(c.name);
          if (gone.has(key)) delete next[key];
          else if (c.remaining !== null && next[key]) next[key] = { ...next[key], qty: Math.max(0, c.remaining) };
        }
        return next;
      });
      if (usedUp.length) {
        setPantry((p) => p.filter((i) => !gone.has(normalize(i))));
        addToShopping(usedUp, `Afiyet olsun! ${usedUp.length} biten malzeme listeye eklendi`);
      } else {
        notify('Afiyet olsun!');
      }
      goBack();
    },
    [pantrySet, pantryMeta, setCookCounts, setLastCooked, setPantryMeta, setPantry, addToShopping, notify, goBack],
  );

  // --- Paylaşma ---
  const shareRecipeText = useCallback(
    async (recipe: Recipe, servings: number) => {
      const scale = servings / recipe.baseServings;
      const text = [
        `${recipe.emoji ? `${recipe.emoji} ` : ''}${recipe.title} (${servings} kişilik, ${recipe.prepTimeMinutes} dk)`,
        '',
        'Malzemeler:',
        ...recipe.ingredients.map(
          (i) => `• ${Math.round(i.amount * scale * 10) / 10} ${i.unit} ${i.name}${i.optional ? ' (isteğe bağlı)' : ''}`,
        ),
        '',
        'Hazırlanışı:',
        ...recipe.steps.map((s, idx) => `${idx + 1}. ${s.instruction}`),
        ...(recipe.tips?.length ? ['', 'Püf noktaları:', ...recipe.tips.map((t) => `• ${t}`)] : []),
      ].join('\n');
      const r = await shareText(recipe.title, text);
      if (r === 'copied') notify('Tarif panoya kopyalandı');
      if (r === 'failed') notify('Paylaşılamadı');
    },
    [notify],
  );

  const shareRecipeImage = useCallback(
    async (recipe: Recipe, servings: number) => {
      const svg = document.querySelector('.hero-doodle')?.outerHTML ?? '';
      try {
        const blob = await renderRecipeCard(recipe, servings, svg, recipeArt(recipe).tint);
        const slug = normalize(recipe.title).replace(/[^a-z0-9çğıöşü]+/g, '-');
        const r = await shareOrDownload(blob, `${slug}.png`, recipe.title);
        if (r === 'downloaded') notify('Tarif kartı indirildi');
      } catch {
        notify('Görsel oluşturulamadı');
      }
    },
    [notify],
  );

  // ======================= Ekranlar =======================

  const sheets = (
    <>
      {sheet?.type === 'suggest' && (
        <SuggestSheet
          matches={matches}
          favorites={favorites}
          notes={notes}
          lastCooked={lastCooked}
          expiring={expiring}
          onOpen={(id) => openRecipe(id)}
          onAddToday={(id) => {
            addToPlan(todayISO(), id);
            closeSheet();
          }}
          onClose={closeSheet}
        />
      )}
      {sheet?.type === 'plan-day' && (
        <DayPickerSheet
          recipeTitle={recipeById.get(sheet.recipeId)?.title ?? ''}
          plan={plan}
          onPick={(d) => {
            addToPlan(d, sheet.recipeId, sheet.servings);
            closeSheet();
          }}
          onClose={closeSheet}
        />
      )}
      {sheet?.type === 'pantry-item' && (
        <PantryItemSheet
          key={sheet.name}
          name={sheet.name}
          meta={pantryMeta[normalize(sheet.name)]}
          onSave={(m) => {
            setMeta(sheet.name, m);
            closeSheet();
            notify('Kaydedildi');
          }}
          onUsedUp={() => {
            markUsedUp(sheet.name);
            closeSheet();
          }}
          onRemove={() => {
            removePantryItem(sheet.name);
            closeSheet();
          }}
          onClose={closeSheet}
        />
      )}
      {sheet?.type === 'share' && recipeById.get(sheet.recipeId) && (
        <Sheet title="Tarifi paylaş" onClose={closeSheet}>
          <div className="share-options">
            <button
              type="button"
              className="share-option"
              onClick={() => {
                const r = recipeById.get(sheet.recipeId)!;
                closeSheet();
                void shareRecipeImage(r, servingsOverride ?? r.baseServings);
              }}
            >
              <Doodle name="sparkle" size={44} />
              <span>
                <strong>Görsel kart</strong>
                <small>Çizimli, Instagram ve WhatsApp için hazır</small>
              </span>
            </button>
            <button
              type="button"
              className="share-option"
              onClick={() => {
                const r = recipeById.get(sheet.recipeId)!;
                closeSheet();
                void shareRecipeText(r, servingsOverride ?? r.baseServings);
              }}
            >
              <Doodle name="flour" size={44} />
              <span>
                <strong>Yazı olarak</strong>
                <small>Malzemeler, adımlar ve püf noktaları</small>
              </span>
            </button>
          </div>
        </Sheet>
      )}
    </>
  );

  const withOverlays = (screen: ReactNode) => (
    <>
      {screen}
      {sheets}
      <Toast toast={toast} onClose={closeToast} />
    </>
  );

  if (view.settings) {
    return withOverlays(
      <SettingsPage
        assumeStaples={assumeStaples}
        onToggleStaples={() => setAssumeStaples((v) => !v)}
        onBack={goBack}
        notify={notify}
      />,
    );
  }

  if (view.editorId !== null) {
    return withOverlays(
      <RecipeEditor
        key={view.editorId}
        initial={view.editorId === 'new' ? undefined : recipeById.get(view.editorId)}
        onCancel={goBack}
        onSave={saveRecipe}
      />,
    );
  }

  const recipe = view.recipeId ? recipeById.get(view.recipeId) : undefined;
  const servings = servingsOverride ?? recipe?.baseServings ?? 2;

  if (recipe && view.cooking) {
    return withOverlays(
      <Suspense fallback={<div className="app-shell cooking-bg" />}>
        <CookingMode
          recipe={recipe}
          servings={servings}
          pantrySet={pantrySet}
          pantryMeta={pantryMeta}
          staples={STAPLE_SET}
          onExit={goBack}
          onFinish={(usedUp) => finishCooking(recipe, servings, usedUp)}
        />
      </Suspense>,
    );
  }

  if (recipe) {
    return withOverlays(
      <RecipeDetail
        recipe={recipe}
        servings={servings}
        pantrySet={haveSet}
        pantryMeta={pantryMeta}
        note={notes[recipe.id]}
        isFavorite={favorites.includes(recipe.id)}
        cookCount={cookCounts[recipe.id] ?? 0}
        onServingsChange={setServings}
        onBack={goBack}
        onToggleFavorite={() => toggleFavorite(recipe.id)}
        onTogglePantry={togglePantry}
        onAddMissing={(needs) => addNeedsToShopping(needs)}
        onNoteChange={(n) => saveNote(recipe.id, n)}
        onAddToPlan={() => setSheet({ type: 'plan-day', recipeId: recipe.id, servings })}
        onStartCooking={() => navigate({ ...view, cooking: true })}
        onEdit={recipe.userCreated ? () => openEditor(recipe.id) : undefined}
        onDelete={recipe.userCreated ? () => deleteRecipe(recipe.id) : undefined}
        onShare={() => setSheet({ type: 'share', recipeId: recipe.id })}
      />,
    );
  }

  if (view.wizardStep !== null) {
    return withOverlays(
      <PantryWizard
        step={view.wizardStep}
        pantry={pantry}
        pantrySet={pantrySet}
        customItems={customItems}
        assumeStaples={assumeStaples}
        matches={matches}
        onStepChange={setWizardStep}
        onClose={goBack}
        onTogglePantry={togglePantry}
        onSetMany={setManyPantry}
        onAddCustom={addCustom}
        onRemoveCustom={removeCustom}
        onToggleStaples={() => setAssumeStaples((v) => !v)}
        onOpenRecipe={openRecipe}
      />,
    );
  }

  const favoriteMatches = matches
    .filter((m) => favorites.includes(m.recipe.id))
    .sort((a, b) => (notes[b.recipe.id]?.rating ?? 0) - (notes[a.recipe.id]?.rating ?? 0));

  const navItems: { key: Tab; label: string; icon: ReactNode }[] = [
    { key: 'pantry', label: 'Tarifler', icon: <ChefHat size={21} /> },
    { key: 'plan', label: 'Plan', icon: <CalendarDays size={21} /> },
    {
      key: 'shopping',
      label: 'Mutfağım',
      icon: (
        <span className="nav-icon">
          <ShoppingBasket size={21} />
          {openShoppingCount > 0 && <span className="nav-badge">{openShoppingCount}</span>}
        </span>
      ),
    },
    { key: 'favorites', label: 'Favoriler', icon: <Heart size={21} /> },
  ];

  return withOverlays(
    <div className="app-shell">
      <main className="main-content">
        {tab === 'pantry' && (
          <HomeTab
            pantry={pantry}
            matches={matches}
            favorites={favorites}
            cookCounts={cookCounts}
            notes={notes}
            expiring={expiring}
            onSuggest={() => setSheet({ type: 'suggest' })}
            onOpenSettings={() => navigate({ ...ROOT_VIEW, settings: true })}
            onOpenWizard={openWizard}
            onAddRecipe={() => openEditor('new')}
            onClearPantry={clearPantry}
            onOpenRecipe={openRecipe}
          />
        )}

        {tab === 'plan' && (
          <PlanTab
            plan={plan}
            recipeById={recipeById}
            matches={matches}
            onAdd={(d, id) => addToPlan(d, id)}
            onRemove={removeFromPlan}
            onServings={setPlanServings}
            onOpenRecipe={openRecipe}
            onAddWeekToShopping={addPlanToShopping}
          />
        )}

        {tab === 'shopping' && (
          <KitchenTab
            view={kitchenView}
            onViewChange={setKitchenView}
            pantryProps={{
              pantry,
              meta: pantryMeta,
              assumeStaples,
              onEdit: (name) => setSheet({ type: 'pantry-item', name }),
              onAdd: addPantryItem,
              onRemove: removePantryItem,
              onUsedUp: markUsedUp,
              onToggleStaples: () => setAssumeStaples((v) => !v),
              onOpenWizard: openWizard,
            }}
            shoppingProps={{
              items: shopping,
              onAdd: (name) => addToShopping([capitalize(name)]),
              onToggle: (id) => setShopping((l) => l.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))),
              onDelete: deleteShopping,
              onClearChecked: () => setShopping((l) => l.filter((i) => !i.checked)),
              onMoveCheckedToPantry: moveCheckedToPantry,
              onShare: shareShopping,
            }}
          />
        )}

        {tab === 'favorites' && (
          <>
            <header className="page-header">
              <div>
                <p className="page-kicker">{favoriteMatches.length} tarif</p>
                <h1>Favorilerin</h1>
              </div>
            </header>
            {favoriteMatches.length === 0 ? (
              <div className="empty-state">
                <Doodle name="heart" size={110} />
                <p className="empty-title">Henüz favorin yok</p>
                <p>Beğendiğin tariflerde kalbe dokun, hepsi burada toplansın.</p>
              </div>
            ) : (
              <div className="recipe-grid">
                {favoriteMatches.map((m) => (
                  <RecipeCard
                    key={m.recipe.id}
                    match={m}
                    isFavorite
                    cookCount={cookCounts[m.recipe.id] ?? 0}
                    rating={notes[m.recipe.id]?.rating}
                    onOpen={openRecipe}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <nav className="bottom-nav four" aria-label="Ana menü">
        {navItems.map((n) => (
          <button
            key={n.key}
            type="button"
            className={tab === n.key ? 'nav-active' : ''}
            aria-current={tab === n.key ? 'page' : undefined}
            onClick={() => setTab(n.key)}
          >
            {n.icon} <span>{n.label}</span>
          </button>
        ))}
      </nav>
    </div>,
  );
}

