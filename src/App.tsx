import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChefHat, Heart, ShoppingBasket } from 'lucide-react';
import { PANTRY_CATEGORIES, RECIPES, STAPLES } from './data/recipes';
import type { Recipe, ShoppingItem, Tab, ToastData, ViewState } from './types';
import { capitalize, matchRecipe, normalize, shareText, uid } from './utils';
import { isBoolean, isNumberRecord, isStringArray, useLocalStorage } from './hooks/useLocalStorage';
import { HomeTab } from './components/HomeTab';
import { PantryWizard } from './components/PantryWizard';
import { KitchenTab } from './components/KitchenTab';
import type { KitchenView } from './components/KitchenTab';
import { RecipeCard } from './components/RecipeCard';
import { RecipeDetail } from './components/RecipeDetail';
import { Toast } from './components/Toast';
import { Doodle } from './components/Doodle';
import { RecipeEditor } from './components/RecipeEditor';
import './App.css';
import './wizard.css';

// Pişirme modu ilk ekranda gerekmiyor: ayrı parça olarak yüklensin.
const CookingMode = lazy(() => import('./components/CookingMode').then((m) => ({ default: m.CookingMode })));

const ROOT_VIEW: ViewState = { recipeId: null, cooking: false, wizardStep: null, editorId: null };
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

const toggleIn = (list: string[], item: string) => {
  const key = normalize(item);
  return list.some((i) => normalize(i) === key) ? list.filter((i) => normalize(i) !== key) : [...list, item];
};

export default function App() {
  const [tab, setTab] = useState<Tab>('pantry');
  const [kitchenView, setKitchenView] = useState<KitchenView>('list');
  const [view, setView] = useState<ViewState>(() => toView(history.state) ?? ROOT_VIEW);
  const viewRef = useRef(view);
  viewRef.current = view;
  // null = tarifin kendi porsiyonu
  const [servingsOverride, setServings] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastData | null>(null);

  const [pantry, setPantry] = useLocalStorage<string[]>('dolap_pantry', ['Yumurta', 'Tereyağı', 'Tuz'], isStringArray);
  const [customItems, setCustomItems] = useLocalStorage<string[]>('dolap_custom', [], isStringArray);
  const [assumeStaples, setAssumeStaples] = useLocalStorage<boolean>('dolap_staples', true, isBoolean);
  const [favorites, setFavorites] = useLocalStorage<string[]>('dolap_favorites', [], isStringArray);
  const [shopping, setShopping] = useLocalStorage<ShoppingItem[]>('dolap_shopping', [], isShoppingList);
  const [cookCounts, setCookCounts] = useLocalStorage<Record<string, number>>('dolap_cooked', {}, isNumberRecord);
  const [userRecipes, setUserRecipes] = useLocalStorage<Recipe[]>('dolap_user_recipes', [], isRecipeList);

  const allRecipes = useMemo(() => [...userRecipes, ...RECIPES], [userRecipes]);
  const recipeById = useMemo(() => new Map(allRecipes.map((r) => [r.id, r])), [allRecipes]);

  // --- Gezinme: telefonun geri tuşu uygulamadan çıkmak yerine bir önceki ekrana dönsün ---
  useEffect(() => {
    if (!toView(history.state)) history.replaceState(ROOT_VIEW, '');
    const onPop = (e: PopStateEvent) => setView(toView(e.state) ?? ROOT_VIEW);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((next: ViewState) => {
    history.pushState(next, '');
    setView(next);
    window.scrollTo(0, 0);
  }, []);
  const goBack = useCallback(() => history.back(), []);

  const openRecipe = useCallback(
    (id: string) => {
      setServings(null);
      // Sihirbazdan açıldıysa geri dönünce aynı adıma dönülsün diye wizardStep korunur.
      navigate({ ...viewRef.current, recipeId: id, cooking: false });
    },
    [navigate],
  );

  // --- Malzeme sihirbazı ---
  const openWizard = useCallback(() => navigate({ ...ROOT_VIEW, wizardStep: 0 }), [navigate]);
  const setWizardStep = useCallback((step: number) => {
    // Adımlar arası geçiş geçmişe eklenmez: geri tuşu sihirbazı kapatır.
    const next = { ...viewRef.current, wizardStep: step };
    history.replaceState(next, '');
    setView(next);
  }, []);

  // --- Kendi tariflerin ---
  const openEditor = useCallback(
    (id: string) => navigate({ ...viewRef.current, editorId: id }),
    [navigate],
  );

  const saveRecipe = useCallback(
    (recipe: Recipe) => {
      const isNew = !userRecipes.some((r) => r.id === recipe.id);
      setUserRecipes((list) => (isNew ? [recipe, ...list] : list.map((r) => (r.id === recipe.id ? recipe : r))));
      setToast({ id: Date.now(), message: isNew ? 'Tarifin eklendi' : 'Değişiklikler kaydedildi' });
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
    [userRecipes, setUserRecipes],
  );

  const deleteRecipe = useCallback(
    (id: string) => {
      const index = userRecipes.findIndex((r) => r.id === id);
      if (index < 0) return;
      const removed = userRecipes[index];
      setUserRecipes((list) => list.filter((r) => r.id !== id));
      setToast({
        id: Date.now(),
        message: `“${removed.title}” silindi`,
        onAction: () => setUserRecipes((list) => [...list.slice(0, index), removed, ...list.slice(index)]),
      });
      history.back();
    },
    [userRecipes, setUserRecipes],
  );

  const notify = useCallback((message: string, onAction?: () => void, actionLabel?: string) => {
    setToast({ id: Date.now(), message, onAction, actionLabel });
  }, []);
  const closeToast = useCallback(() => setToast(null), []);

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

  const openShoppingCount = shopping.filter((i) => !i.checked).length;

  // --- Dolap ---
  const togglePantry = useCallback((item: string) => setPantry((p) => toggleIn(p, item)), [setPantry]);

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
    },
    [setCustomItems, setPantry],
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
    setPantry([]);
    notify('Dolap temizlendi', () => setPantry(previous));
  }, [pantry, setPantry, notify]);

  // --- Alışveriş ---
  const addToShopping = useCallback(
    (names: string[], message?: string) => {
      const open = new Set(shopping.filter((i) => !i.checked).map((i) => normalize(i.name)));
      const toAdd: ShoppingItem[] = [];
      for (const raw of names) {
        const name = capitalize(raw);
        if (!name || open.has(normalize(name))) continue;
        open.add(normalize(name));
        toAdd.push({ id: uid(), name, checked: false });
      }
      if (toAdd.length) setShopping((l) => [...l, ...toAdd]);
      notify(message ?? (toAdd.length ? `${toAdd.length} malzeme alışveriş listesine eklendi` : 'Bu malzemeler zaten listede'));
    },
    [shopping, setShopping, notify],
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
      notify(`“${name}” dolaba eklendi`);
    },
    [pantrySet, setPantry, setCustomItems, notify],
  );

  const removePantryItem = useCallback(
    (name: string) => {
      const key = normalize(name);
      setPantry((p) => p.filter((i) => normalize(i) !== key));
      notify(`“${name}” dolaptan çıkarıldı`, () => setPantry((p) => (p.some((i) => normalize(i) === key) ? p : [...p, name])));
    },
    [setPantry, notify],
  );

  const markUsedUp = useCallback(
    (name: string) => {
      const key = normalize(name);
      setPantry((p) => p.filter((i) => normalize(i) !== key));
      addToShopping([name], `“${name}” bitti, alışveriş listesine eklendi`);
    },
    [setPantry, addToShopping],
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
    setPantry((p) => {
      const have = new Set(p.map(normalize));
      const add = bought
        .map((b) => KNOWN_NAMES.get(normalize(b.name)) ?? b.name)
        .filter((n) => !have.has(normalize(n)) && (have.add(normalize(n)), true));
      return [...p, ...add];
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
  }, [shopping, setPantry, setCustomItems, setShopping, notify]);

  const shareShopping = useCallback(async () => {
    const open = shopping.filter((i) => !i.checked);
    const text = `🛒 Alışveriş listesi\n${(open.length ? open : shopping).map((i) => `• ${i.name}`).join('\n')}`;
    const r = await shareText('Alışveriş listesi', text);
    if (r === 'copied') notify('Liste panoya kopyalandı');
    if (r === 'failed') notify('Paylaşılamadı');
  }, [shopping, notify]);

  // --- Favoriler ---
  const toggleFavorite = useCallback(
    (id: string) => {
      const isFav = favorites.includes(id);
      setFavorites((f) => (isFav ? f.filter((x) => x !== id) : [...f, id]));
      notify(isFav ? 'Favorilerden çıkarıldı' : 'Favorilere eklendi');
    },
    [favorites, setFavorites, notify],
  );

  // --- Ekranlar ---
  if (view.editorId !== null) {
    return (
      <>
        <RecipeEditor
          key={view.editorId}
          initial={view.editorId === 'new' ? undefined : recipeById.get(view.editorId)}
          onCancel={goBack}
          onSave={saveRecipe}
        />
        <Toast toast={toast} onClose={closeToast} />
      </>
    );
  }

  const recipe = view.recipeId ? recipeById.get(view.recipeId) : undefined;
  const servings = servingsOverride ?? recipe?.baseServings ?? 2;

  if (recipe && view.cooking) {
    return (
      <>
        <Suspense fallback={<div className="app-shell cooking-bg" />}>
          <CookingMode
            recipe={recipe}
            servings={servings}
            pantrySet={pantrySet}
            staples={STAPLE_SET}
            onExit={goBack}
            onFinish={(usedUp) => {
              setCookCounts((c) => ({ ...c, [recipe.id]: (c[recipe.id] ?? 0) + 1 }));
              if (usedUp.length) {
                const gone = new Set(usedUp.map(normalize));
                setPantry((p) => p.filter((i) => !gone.has(normalize(i))));
                addToShopping(usedUp);
              } else {
                notify('Afiyet olsun!');
              }
              goBack();
            }}
          />
        </Suspense>
        <Toast toast={toast} onClose={closeToast} />
      </>
    );
  }

  if (recipe) {
    return (
      <>
        <RecipeDetail
          recipe={recipe}
          servings={servings}
          pantrySet={haveSet}
          isFavorite={favorites.includes(recipe.id)}
          cookCount={cookCounts[recipe.id] ?? 0}
          onServingsChange={setServings}
          onBack={goBack}
          onToggleFavorite={() => toggleFavorite(recipe.id)}
          onTogglePantry={togglePantry}
          onAddMissing={addToShopping}
          onStartCooking={() => navigate({ ...view, cooking: true })}
          onEdit={recipe.userCreated ? () => openEditor(recipe.id) : undefined}
          onDelete={recipe.userCreated ? () => deleteRecipe(recipe.id) : undefined}
          onShare={async () => {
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
            ].join('\n');
            const r = await shareText(recipe.title, text);
            if (r === 'copied') notify('Tarif panoya kopyalandı');
            if (r === 'failed') notify('Paylaşılamadı');
          }}
        />
        <Toast toast={toast} onClose={closeToast} />
      </>
    );
  }

  if (view.wizardStep !== null) {
    return (
      <>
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
        />
        <Toast toast={toast} onClose={closeToast} />
      </>
    );
  }

  const favoriteMatches = matches.filter((m) => favorites.includes(m.recipe.id));

  return (
    <div className="app-shell">

      <main className="main-content">
        {tab === 'pantry' && (
          <HomeTab
            pantry={pantry}
            matches={matches}
            favorites={favorites}
            cookCounts={cookCounts}
            onOpenWizard={openWizard}
            onAddRecipe={() => openEditor('new')}
            onClearPantry={clearPantry}
            onOpenRecipe={openRecipe}
          />
        )}

        {tab === 'shopping' && (
          <KitchenTab
            view={kitchenView}
            onViewChange={setKitchenView}
            pantryProps={{
              pantry,
              assumeStaples,
              onAdd: addPantryItem,
              onRemove: removePantryItem,
              onUsedUp: markUsedUp,
              onToggleStaples: () => setAssumeStaples((v) => !v),
              onOpenWizard: openWizard,
            }}
            shoppingProps={{
              items: shopping,
              onAdd: (name) => addToShopping([name]),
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
                    onOpen={openRecipe}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <nav className="bottom-nav" aria-label="Ana menü">
        <button
          type="button"
          className={tab === 'pantry' ? 'nav-active' : ''}
          aria-current={tab === 'pantry' ? 'page' : undefined}
          onClick={() => setTab('pantry')}
        >
          <ChefHat size={21} /> <span>Tarifler</span>
        </button>
        <button
          type="button"
          className={tab === 'shopping' ? 'nav-active' : ''}
          aria-current={tab === 'shopping' ? 'page' : undefined}
          onClick={() => setTab('shopping')}
        >
          <span className="nav-icon">
            <ShoppingBasket size={21} />
            {openShoppingCount > 0 && <span className="nav-badge">{openShoppingCount}</span>}
          </span>
          <span>Mutfağım</span>
        </button>
        <button
          type="button"
          className={tab === 'favorites' ? 'nav-active' : ''}
          aria-current={tab === 'favorites' ? 'page' : undefined}
          onClick={() => setTab('favorites')}
        >
          <Heart size={21} /> <span>Favoriler</span>
        </button>
      </nav>

      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
