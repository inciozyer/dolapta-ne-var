import { useDeferredValue, useMemo, useState } from 'react';
import { ArrowRight, Dices, Plus, Search, Settings, SlidersHorizontal } from 'lucide-react';
import { itemIcon } from '../data/pantry';
import type { Difficulty, RecipeCategory, RecipeMatch, RecipeNote } from '../types';
import { SEASON_META, SEASONAL, seasonOf } from '../data/seasons';
import { expiryText } from '../stock';
import type { Expiring } from '../stock';
import { normalize } from '../utils';
import { Doodle } from './Doodle';
import { RecipeCard } from './RecipeCard';

interface Props {
  pantry: string[];
  matches: RecipeMatch[];
  favorites: string[];
  cookCounts: Record<string, number>;
  notes: Record<string, RecipeNote>;
  expiring: Expiring[];
  onSuggest: () => void;
  onOpenSettings: () => void;
  onOpenWizard: () => void;
  onAddRecipe: () => void;
  onClearPantry: () => void;
  onOpenRecipe: (id: string) => void;
}

type TimeFilter = 'all' | 15 | 30;
const STACK_COUNT = 5;
const CATEGORIES: { key: RecipeCategory; label: string; icon: string }[] = [
  { key: 'Yemek', label: 'Yemekler', icon: 'pot' },
  { key: 'Salata', label: 'Salatalar', icon: 'greenSalad' },
  { key: 'Tatlı', label: 'Tatlılar', icon: 'cake' },
  { key: 'İçecek', label: 'İçecekler', icon: 'mug' },
];
const DIFFICULTIES: Difficulty[] = ['Kolay', 'Orta', 'Zor'];

export function HomeTab(props: Props) {
  const { pantry, matches, favorites, cookCounts, notes, expiring, onOpenWizard, onAddRecipe, onClearPantry, onOpenRecipe } = props;
  const [query, setQuery] = useState('');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('all');
  const [onlyReady, setOnlyReady] = useState(false);
  const [category, setCategory] = useState<RecipeCategory>('Yemek');
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const deferredQuery = useDeferredValue(query);

  const filtering = onlyReady || timeFilter !== 'all' || difficulty !== null || deferredQuery.trim() !== '';
  const inCategory = useMemo(() => matches.filter((m) => (m.recipe.category ?? 'Yemek') === category), [matches, category]);

  const filtered = useMemo(() => {
    const q = normalize(deferredQuery);
    return inCategory.filter(({ recipe, percentage }) => {
      if (onlyReady && percentage < 100) return false;
      if (difficulty && recipe.difficulty !== difficulty) return false;
      if (timeFilter !== 'all' && recipe.prepTimeMinutes > timeFilter) return false;
      if (q) {
        const hay = normalize(`${recipe.title} ${recipe.ingredients.map((i) => i.name).join(' ')}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [inCategory, onlyReady, timeFilter, difficulty, deferredQuery]);

  const own = inCategory.filter((m) => m.recipe.userCreated);
  const builtIn = inCategory.filter((m) => !m.recipe.userCreated);
  const label = CATEGORIES.find((c) => c.key === category)!.label.toLocaleLowerCase('tr-TR');
  const ready = builtIn.filter((m) => m.percentage === 100);
  const rest = builtIn.filter((m) => m.percentage < 100);

  const season = seasonOf();
  const seasonMeta = SEASON_META[season];
  const seasonal = useMemo(() => {
    const ids = new Set(SEASONAL[season]);
    return inCategory.filter((m) => ids.has(m.recipe.id));
  }, [inCategory, season]);

  // Bozulmak üzere olan malzemelerle yapılabilecekler (tüm kategorilerden)
  const expiringKeys = useMemo(() => new Set(expiring.map((e) => normalize(e.name))), [expiring]);
  const rescue = useMemo(
    () => (expiringKeys.size ? matches.filter((m) => m.matched.some((i) => expiringKeys.has(normalize(i.name)))).slice(0, 8) : []),
    [matches, expiringKeys],
  );

  const card = (m: RecipeMatch) => (
    <RecipeCard
      key={m.recipe.id}
      match={m}
      isFavorite={favorites.includes(m.recipe.id)}
      cookCount={cookCounts[m.recipe.id] ?? 0}
      rating={notes[m.recipe.id]?.rating}
      onOpen={onOpenRecipe}
    />
  );

  return (
    <>
      <header className="page-header">
        <div>
          <p className="page-kicker">Merhaba!</p>
          <h1>Bugün ne pişirsek?</h1>
        </div>
        <button type="button" className="header-badge settings-badge" onClick={props.onOpenSettings} aria-label="Ayarlar ve yedekleme">
          <Doodle name="chefHat" size={40} />
          <span className="settings-dot">
            <Settings size={13} />
          </span>
        </button>
      </header>

      <button type="button" className="suggest-cta" onClick={props.onSuggest}>
        <span className="suggest-cta-art">
          <Doodle name="sparkle" size={44} />
        </span>
        <span className="suggest-cta-text">
          <strong>Bugün ne pişirsem?</strong>
          <small>Dolabına ve mevsime göre bir öneri al</small>
        </span>
        <Dices size={22} />
      </button>

      {expiring.length > 0 && (
        <section className="expiry-card">
          <div className="expiry-head">
            <Doodle name="egg" size={34} />
            <div>
              <strong>Bunlar bozulmadan kullan</strong>
              <div className="expiry-chips">
                {expiring.map((e) => (
                  <span key={e.name} className={e.days < 0 ? 'bad' : ''}>
                    {e.name} · {expiryText(e.days).toLocaleLowerCase('tr-TR')}
                  </span>
                ))}
              </div>
            </div>
          </div>
          {rescue.length > 0 && <div className="recipe-rail">{rescue.map(card)}</div>}
        </section>
      )}

      {/* Dolap özeti: malzeme seçimi ayrı, adım adım bir ekranda */}
      <section className="pantry-card">
        {pantry.length === 0 ? (
          <div className="pantry-card-empty">
            <Doodle name="basket" size={72} />
            <div>
              <p className="pantry-card-title">Dolabında neler var?</p>
              <p className="pantry-card-sub">Malzemelerini adım adım seç, sana uygun tarifleri bulalım.</p>
            </div>
          </div>
        ) : (
          <div className="pantry-card-row">
            <div>
              <p className="pantry-card-title">Dolabında {pantry.length} malzeme var</p>
              <div className="bubble-stack" aria-hidden="true">
                {pantry.slice(0, STACK_COUNT).map((item) => (
                  <span key={item} className="bubble">
                    <Doodle name={itemIcon(item)} size={28} />
                  </span>
                ))}
                {pantry.length > STACK_COUNT && <span className="bubble more">+{pantry.length - STACK_COUNT}</span>}
              </div>
            </div>
            <button type="button" className="text-btn" onClick={onClearPantry}>
              Temizle
            </button>
          </div>
        )}
        <button type="button" className="btn-primary full-width" onClick={onOpenWizard}>
          {pantry.length === 0 ? 'Malzemeleri seçmeye başla' : 'Malzemeleri düzenle'} <ArrowRight size={18} />
        </button>
      </section>

      <div className="cat-tabs" role="tablist" aria-label="Kategori">
        {CATEGORIES.map((c) => {
          const count = matches.filter((m) => (m.recipe.category ?? 'Yemek') === c.key).length;
          return (
            <button
              key={c.key}
              type="button"
              role="tab"
              aria-selected={category === c.key}
              className={`cat-tab ${category === c.key ? 'on' : ''}`}
              onClick={() => setCategory(c.key)}
            >
              <Doodle name={c.icon} size={34} />
              <span>{c.label}</span>
              <small>{count}</small>
            </button>
          );
        })}
      </div>

      <div className="search-box">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          placeholder={`${CATEGORIES.find((c) => c.key === category)!.label} içinde ara`}
          aria-label="Tarif ara"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <SlidersHorizontal size={18} aria-hidden="true" />
      </div>

      <div className="filter-row" role="group" aria-label="Filtreler">
        <button
          type="button"
          className={`filter-chip ${onlyReady ? 'filter-active' : ''}`}
          aria-pressed={onlyReady}
          onClick={() => setOnlyReady((v) => !v)}
        >
          Hemen yapılabilir
        </button>
        {([15, 30] as const).map((t) => (
          <button
            key={t}
            type="button"
            className={`filter-chip ${timeFilter === t ? 'filter-active' : ''}`}
            aria-pressed={timeFilter === t}
            onClick={() => setTimeFilter((cur) => (cur === t ? 'all' : t))}
          >
            {t} dk altı
          </button>
        ))}
        {DIFFICULTIES.map((d) => (
          <button
            key={d}
            type="button"
            className={`filter-chip ${difficulty === d ? 'filter-active' : ''}`}
            aria-pressed={difficulty === d}
            onClick={() => setDifficulty((cur) => (cur === d ? null : d))}
          >
            {d}
          </button>
        ))}
      </div>

      {!filtering && seasonal.length > 0 && (
        <section>
          <div className="season-head" style={{ background: seasonMeta.tint }}>
            <Doodle name={seasonMeta.icon} size={44} />
            <div>
              <strong>{seasonMeta.title}</strong>
              <small>{seasonMeta.subtitle}</small>
            </div>
          </div>
          <div className="recipe-rail">{seasonal.map(card)}</div>
        </section>
      )}

      {!filtering && (
        <section>
          <h2 className="section-title">
            Senin tariflerin {own.length > 0 && <span className="count-pill">{own.length}</span>}
          </h2>
          <div className="recipe-rail">
            <button type="button" className="add-recipe-card" onClick={onAddRecipe}>
              <span className="add-recipe-art">
                <Doodle name="chefHat" size={56} />
                <span className="add-recipe-plus">
                  <Plus size={16} strokeWidth={3} />
                </span>
              </span>
              <strong>Kendi tarifini ekle</strong>
              <small>{own.length === 0 ? 'Annenin tarifi, kendi buluşun…' : 'Bir tane daha?'}</small>
            </button>
            {own.map(card)}
          </div>
        </section>
      )}

      {filtering ? (
        <section>
          <h2 className="section-title">Sonuçlar ({filtered.length})</h2>
          {filtered.length === 0 ? (
            <div className="empty-state">
              <Doodle name="pot" size={88} />
              <p>Bu filtrelere uyan tarif yok. Filtreleri gevşetmeyi dene.</p>
            </div>
          ) : (
            <div className="recipe-grid">{filtered.map(card)}</div>
          )}
        </section>
      ) : (
        <>
          {ready.length > 0 && (
            <section>
              <h2 className="section-title">
                Hemen yapabileceklerin <span className="count-pill">{ready.length}</span>
              </h2>
              <div className="recipe-rail">{ready.map(card)}</div>
            </section>
          )}
          <section>
            <h2 className="section-title">{ready.length > 0 ? `Diğer ${label}` : `Tüm ${label}`}</h2>
            <div className="recipe-grid">{rest.map(card)}</div>
          </section>
        </>
      )}
    </>
  );
}
