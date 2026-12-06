import { useDeferredValue, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Minus, Plus, Search, ShoppingCart, X } from 'lucide-react';
import { addDays, dayLabel, dayName, dayShort, relativeDay, todayISO, weekStart } from '../stock';
import type { MealPlan, Recipe, RecipeCategory, RecipeMatch } from '../types';
import { normalize } from '../utils';
import { Doodle } from './Doodle';
import { RecipeArt } from './RecipeArt';
import { Sheet } from './Sheet';

interface PlanProps {
  plan: MealPlan;
  recipeById: Map<string, Recipe>;
  matches: RecipeMatch[];
  onAdd: (date: string, recipeId: string) => void;
  onRemove: (date: string, entryId: string) => void;
  onServings: (date: string, entryId: string, servings: number) => void;
  onOpenRecipe: (id: string) => void;
  onAddWeekToShopping: (dates: string[]) => void;
}

export function PlanTab({ plan, recipeById, matches, onAdd, onRemove, onServings, onOpenRecipe, onAddWeekToShopping }: PlanProps) {
  const [weekOffset, setWeekOffset] = useState(0);
  const [pickFor, setPickFor] = useState<string | null>(null);

  const today = todayISO();
  const start = addDays(weekStart(today), weekOffset * 7);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const planned = days.reduce((n, d) => n + (plan[d]?.length ?? 0), 0);
  // Geçmiş günlerin eksikleri artık alınmaz.
  const upcoming = days.filter((d) => d >= today);
  const upcomingCount = upcoming.reduce((n, d) => n + (plan[d]?.length ?? 0), 0);

  return (
    <>
      <header className="page-header">
        <div>
          <p className="page-kicker">{planned > 0 ? `${planned} öğün planlandı` : 'Haftanı planla'}</p>
          <h1>Yemek planı</h1>
        </div>
        <span className="header-badge" style={{ background: 'var(--tint-lilac)' }}>
          <Doodle name="pot" size={40} />
        </span>
      </header>

      <div className="week-nav">
        <button type="button" className="circle-btn" aria-label="Önceki hafta" onClick={() => setWeekOffset((w) => w - 1)}>
          <ChevronLeft size={20} />
        </button>
        <div className="week-label">
          <strong>{weekOffset === 0 ? 'Bu hafta' : weekOffset === 1 ? 'Gelecek hafta' : weekOffset === -1 ? 'Geçen hafta' : `${dayLabel(start)} haftası`}</strong>
          <span>
            {dayLabel(start)} – {dayLabel(addDays(start, 6))}
          </span>
        </div>
        <button type="button" className="circle-btn" aria-label="Sonraki hafta" onClick={() => setWeekOffset((w) => w + 1)}>
          <ChevronRight size={20} />
        </button>
      </div>

      {upcomingCount > 0 && (
        <button type="button" className="btn-primary full-width" onClick={() => onAddWeekToShopping(upcoming)}>
          <ShoppingCart size={18} /> Planın eksiklerini listeye ekle
        </button>
      )}

      <div className="plan-days">
        {days.map((d) => {
          const entries = plan[d] ?? [];
          const isToday = d === today;
          const past = d < today;
          return (
            <section key={d} className={`plan-day ${isToday ? 'today' : ''} ${past ? 'past' : ''}`}>
              <div className="plan-day-head">
                <span className="plan-date">
                  <strong>{dayShort(d)}</strong>
                  <small>{dayLabel(d).split(' ')[0]}</small>
                </span>
                <span className="plan-day-name">
                  {isToday ? 'Bugün' : dayName(d)}
                  <small>{dayLabel(d)}</small>
                </span>
                <button type="button" className="plan-add" onClick={() => setPickFor(d)} aria-label={`${dayName(d)} gününe tarif ekle`}>
                  <Plus size={18} />
                </button>
              </div>
              {entries.length > 0 && (
                <ul className="plan-entries">
                  {entries.map((e) => {
                    const r = recipeById.get(e.recipeId);
                    if (!r) return null;
                    return (
                      <li key={e.id}>
                        <button type="button" className="plan-entry-main" onClick={() => onOpenRecipe(r.id)}>
                          <RecipeArt recipe={r} size={32} className="plan-thumb" />
                          <span>
                            <strong>{r.title}</strong>
                            <small>
                              {r.category ?? 'Yemek'} · {r.prepTimeMinutes} dk
                            </small>
                          </span>
                        </button>
                        <div className="mini-stepper" aria-label="Porsiyon">
                          <button type="button" aria-label="Azalt" disabled={e.servings <= 1} onClick={() => onServings(d, e.id, e.servings - 1)}>
                            <Minus size={13} />
                          </button>
                          <span>{e.servings}</span>
                          <button type="button" aria-label="Artır" disabled={e.servings >= 20} onClick={() => onServings(d, e.id, e.servings + 1)}>
                            <Plus size={13} />
                          </button>
                        </div>
                        <button type="button" className="del-btn" aria-label="Plandan çıkar" onClick={() => onRemove(d, e.id)}>
                          <X size={16} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {pickFor && (
        <RecipePickerSheet
          title={`${relativeDay(pickFor)} ne pişirelim?`}
          matches={matches}
          onPick={(id) => {
            onAdd(pickFor, id);
            setPickFor(null);
          }}
          onClose={() => setPickFor(null)}
        />
      )}
    </>
  );
}

/* ---------------- Tarif seçici ---------------- */

const CATS: RecipeCategory[] = ['Yemek', 'Salata', 'Tatlı', 'İçecek'];
const CAT_LABEL: Record<RecipeCategory, string> = { Yemek: 'Yemekler', Salata: 'Salatalar', Tatlı: 'Tatlılar', İçecek: 'İçecekler' };

export function RecipePickerSheet({
  title,
  matches,
  onPick,
  onClose,
}: {
  title: string;
  matches: RecipeMatch[];
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState<RecipeCategory>('Yemek');
  const q = normalize(useDeferredValue(query));
  const list = useMemo(
    () =>
      matches.filter(
        (m) =>
          (q ? true : (m.recipe.category ?? 'Yemek') === cat) &&
          (!q || normalize(m.recipe.title).includes(q)),
      ),
    [matches, q, cat],
  );

  return (
    <Sheet title={title} onClose={onClose}>
      <div className="search-box">
        <Search size={18} aria-hidden="true" />
        <input type="search" placeholder="Tarif ara" aria-label="Tarif ara" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {!q && (
        <div className="segmented">
          {CATS.map((c) => (
            <button key={c} type="button" className={cat === c ? 'on' : ''} onClick={() => setCat(c)}>
              {CAT_LABEL[c]}
            </button>
          ))}
        </div>
      )}
      <ul className="picker-list">
        {list.map((m) => (
          <li key={m.recipe.id}>
            <button type="button" className="match-row" onClick={() => onPick(m.recipe.id)}>
              <RecipeArt recipe={m.recipe} size={40} className="match-thumb" />
              <span className="match-row-body">
                <strong>{m.recipe.title}</strong>
                <small>
                  {m.recipe.prepTimeMinutes} dk · {m.recipe.difficulty}
                </small>
              </span>
              <span className={`match-badge ${m.percentage === 100 ? 'match-full' : ''}`}>%{m.percentage}</span>
            </button>
          </li>
        ))}
        {list.length === 0 && <p className="hint">Eşleşen tarif yok.</p>}
      </ul>
    </Sheet>
  );
}

/* ---------------- Gün seçici (tariften plana ekle) ---------------- */

export function DayPickerSheet({
  recipeTitle,
  plan,
  onPick,
  onClose,
}: {
  recipeTitle: string;
  plan: MealPlan;
  onPick: (date: string) => void;
  onClose: () => void;
}) {
  const today = todayISO();
  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i));
  return (
    <Sheet title="Hangi güne ekleyelim?" onClose={onClose}>
      <p className="hint">{recipeTitle}</p>
      <div className="day-grid">
        {days.map((d) => (
          <button key={d} type="button" className="day-chip" onClick={() => onPick(d)}>
            <strong>{relativeDay(d)}</strong>
            <small>{dayLabel(d)}</small>
            {(plan[d]?.length ?? 0) > 0 && <span className="day-count">{plan[d].length}</span>}
          </button>
        ))}
      </div>
    </Sheet>
  );
}
