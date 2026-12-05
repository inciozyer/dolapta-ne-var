import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Check, Plus, X } from 'lucide-react';
import { PANTRY_CATEGORIES } from '../data/recipes';
import { CATEGORY_META, itemIcon } from '../data/pantry';
import type { RecipeMatch } from '../types';
import { capitalize, normalize } from '../utils';
import { Doodle } from './Doodle';
import { RecipeArt } from './RecipeArt';

interface Props {
  step: number;
  pantry: string[];
  pantrySet: Set<string>;
  customItems: string[];
  assumeStaples: boolean;
  matches: RecipeMatch[];
  onStepChange: (step: number) => void;
  onClose: () => void;
  onTogglePantry: (item: string) => void;
  onSetMany: (items: string[], selected: boolean) => void;
  onAddCustom: (item: string) => void;
  onRemoveCustom: (item: string) => void;
  onToggleStaples: () => void;
  onOpenRecipe: (id: string) => void;
}

/** Adımlar: 0..4 kategoriler, 5 "başka bir şey var mı?", 6 tarif seçimi. */
const EXTRAS_STEP = PANTRY_CATEGORIES.length;
export const RECIPE_STEP = EXTRAS_STEP + 1;
const INGREDIENT_STEPS = RECIPE_STEP; // malzeme alt adımı sayısı

const requiredMissing = (m: RecipeMatch) => m.missing.filter((i) => !i.optional);

function MatchRow({ match, onOpen }: { match: RecipeMatch; onOpen: (id: string) => void }) {
  const missing = requiredMissing(match);
  return (
    <button type="button" className="match-row" onClick={() => onOpen(match.recipe.id)}>
      <RecipeArt recipe={match.recipe} size={40} className="match-thumb" />
      <span className="match-row-body">
        <strong>{match.recipe.title}</strong>
        <small>
          {missing.length === 0
            ? `${match.recipe.category ?? 'Yemek'} · ${match.recipe.prepTimeMinutes} dk · ${match.recipe.difficulty}`
            : `Eksik: ${missing.map((m) => m.name).join(', ')}`}
        </small>
      </span>
      <span className={`match-badge ${match.percentage === 100 ? 'match-full' : ''}`}>%{match.percentage}</span>
    </button>
  );
}

export function PantryWizard(p: Props) {
  const { step, pantrySet, matches } = p;
  const [customInput, setCustomInput] = useState('');
  const [showOthers, setShowOthers] = useState(false);

  const isRecipeStep = step >= RECIPE_STEP;
  const ready = matches.filter((m) => m.percentage === 100);
  const almost = matches.filter((m) => m.percentage < 100 && requiredMissing(m).length <= 2);
  const others = matches.filter((m) => m.percentage < 100 && requiredMissing(m).length > 2);

  const go = (n: number) => {
    p.onStepChange(Math.max(0, Math.min(RECIPE_STEP, n)));
    window.scrollTo(0, 0);
  };

  const submitCustom = (e: FormEvent) => {
    e.preventDefault();
    const name = capitalize(customInput);
    if (!name) return;
    const known = PANTRY_CATEGORIES.flatMap((c) => c.items).find((i) => normalize(i) === normalize(name));
    if (known) {
      if (!pantrySet.has(normalize(known))) p.onTogglePantry(known);
    } else {
      p.onAddCustom(name);
    }
    setCustomInput('');
  };

  // --- Adım içerikleri ---
  let body;
  if (step < EXTRAS_STEP) {
    const cat = PANTRY_CATEGORIES[step];
    const meta = CATEGORY_META[cat.title] ?? { icon: 'basket', tint: 'var(--tint-peach)', question: cat.title };
    const allSelected = cat.items.every((i) => pantrySet.has(normalize(i)));
    body = (
      <>
        <div className="wizard-question">
          <span className="wizard-icon" style={{ background: meta.tint }}>
            <Doodle name={meta.icon} size={44} />
          </span>
          <div>
            <p className="wizard-kicker">{cat.title}</p>
            <h2>{meta.question}</h2>
          </div>
        </div>
        <div className="tile-grid">
          {cat.items.map((item) => {
            const on = pantrySet.has(normalize(item));
            return (
              <button
                key={item}
                type="button"
                className={`tile ${on ? 'tile-on' : ''}`}
                aria-pressed={on}
                onClick={() => p.onTogglePantry(item)}
              >
                {on && (
                  <span className="tile-check">
                    <Check size={12} strokeWidth={3} />
                  </span>
                )}
                <Doodle name={itemIcon(item)} size={46} />
                <span className="tile-name">{item}</span>
              </button>
            );
          })}
        </div>
        <button type="button" className="text-btn center" onClick={() => p.onSetMany(cat.items, !allSelected)}>
          {allSelected ? 'Hiçbiri' : 'Hepsini seç'}
        </button>
      </>
    );
  } else if (step === EXTRAS_STEP) {
    body = (
      <>
        <div className="wizard-question">
          <span className="wizard-icon" style={{ background: 'var(--tint-butter)' }}>
            <Doodle name="sparkle" size={44} />
          </span>
          <div>
            <p className="wizard-kicker">Son kontrol</p>
            <h2>Listede olmayan bir şey var mı?</h2>
          </div>
        </div>
        <form className="add-form" onSubmit={submitCustom}>
          <input
            type="text"
            enterKeyHint="done"
            placeholder="Örn. Mantar, Ispanak…"
            aria-label="Malzeme ekle"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
          />
          <button type="submit" className="btn-primary" aria-label="Ekle">
            <Plus size={18} />
          </button>
        </form>
        {p.customItems.length > 0 && (
          <div className="chip-grid">
            {p.customItems.map((item) => {
              const on = pantrySet.has(normalize(item));
              return (
                <span key={item} className="chip-wrap">
                  <button
                    type="button"
                    className={`chip ${on ? 'chip-active' : ''}`}
                    aria-pressed={on}
                    onClick={() => p.onTogglePantry(item)}
                  >
                    {on && <Check size={14} />} {item}
                  </button>
                  <button
                    type="button"
                    className="chip-remove"
                    aria-label={`${item} malzemesini sil`}
                    onClick={() => p.onRemoveCustom(item)}
                  >
                    <X size={12} />
                  </button>
                </span>
              );
            })}
          </div>
        )}
        <label className="switch-row">
          <input type="checkbox" checked={p.assumeStaples} onChange={p.onToggleStaples} />
          <span>Tuz, karabiber, su gibi temel malzemeler hep evde olsun</span>
        </label>

        <p className="wizard-kicker">Seçtiklerin ({p.pantry.length})</p>
        {p.pantry.length === 0 ? (
          <p className="hint">Henüz malzeme seçmedin. Geri dönüp seçebilirsin.</p>
        ) : (
          <div className="chip-grid">
            {p.pantry.map((item) => (
              <button key={item} type="button" className="chip chip-active" onClick={() => p.onTogglePantry(item)}>
                <Doodle name={itemIcon(item)} size={20} /> {item} <X size={12} />
              </button>
            ))}
          </div>
        )}
      </>
    );
  } else {
    body = (
      <>
        <div className="wizard-question">
          <span className="wizard-icon" style={{ background: 'var(--tint-mint)' }}>
            <Doodle name="chefHat" size={44} />
          </span>
          <div>
            <p className="wizard-kicker">{p.pantry.length} malzemeyle</p>
            <h2>Ne pişirmek istersin?</h2>
          </div>
        </div>

        {ready.length > 0 && (
          <section className="match-group">
            <h3 className="group-title"><span className="dot-badge ok" /> Hemen yapabileceklerin ({ready.length})</h3>
            {ready.map((m) => (
              <MatchRow key={m.recipe.id} match={m} onOpen={p.onOpenRecipe} />
            ))}
          </section>
        )}

        {almost.length > 0 && (
          <section className="match-group">
            <h3 className="group-title"><span className="dot-badge warn" /> 1–2 eksikle yapabileceklerin ({almost.length})</h3>
            {almost.map((m) => (
              <MatchRow key={m.recipe.id} match={m} onOpen={p.onOpenRecipe} />
            ))}
          </section>
        )}

        {ready.length === 0 && almost.length === 0 && (
          <div className="empty-state">
            <Doodle name="pot" size={88} />
            <p>Bu malzemelerle uygun tarif bulamadık. Geri dönüp birkaç malzeme daha eklemeyi dene.</p>
          </div>
        )}

        {others.length > 0 && (
          <section className="match-group">
            <button type="button" className="text-btn" onClick={() => setShowOthers((v) => !v)}>
              {showOthers ? 'Diğer tarifleri gizle' : `Diğer tarifleri göster (${others.length})`}
            </button>
            {showOthers && others.map((m) => <MatchRow key={m.recipe.id} match={m} onOpen={p.onOpenRecipe} />)}
          </section>
        )}
      </>
    );
  }

  return (
    <div className="app-shell wizard">
      <header className="wizard-header">
        <button type="button" className="circle-btn flat" onClick={p.onClose} aria-label="Kapat">
          <X size={20} />
        </button>
        <ol className="wizard-steps" aria-label="Adımlar">
          <li className={!isRecipeStep ? 'active' : 'done'}>
            <button type="button" onClick={() => go(isRecipeStep ? 0 : step)}>
              <span>{isRecipeStep ? <Check size={12} strokeWidth={3} /> : 1}</span> Malzemeler
            </button>
          </li>
          <li className={isRecipeStep ? 'active' : ''}>
            <button type="button" onClick={() => go(RECIPE_STEP)}>
              <span>2</span> Tarifler
            </button>
          </li>
        </ol>
        <span className="wizard-spacer" />
      </header>

      {!isRecipeStep && (
        <div className="wizard-dots" aria-label={`Malzeme adımı ${step + 1} / ${INGREDIENT_STEPS}`}>
          {Array.from({ length: INGREDIENT_STEPS }, (_, i) => (
            <button
              key={i}
              type="button"
              className={i === step ? 'dot active' : i < step ? 'dot done' : 'dot'}
              aria-label={`Adım ${i + 1}`}
              onClick={() => go(i)}
            />
          ))}
        </div>
      )}

      <main className="wizard-body" key={step}>
        {body}
      </main>

      <footer className="wizard-footer">
        {!isRecipeStep && (
          <p className="wizard-status">
            {p.pantry.length} malzeme seçildi · <strong>{ready.length} tarif hazır</strong>
          </p>
        )}
        <div className="wizard-actions">
          <button type="button" className="btn-secondary" disabled={step === 0} onClick={() => go(step - 1)}>
            <ArrowLeft size={18} /> Geri
          </button>
          {isRecipeStep ? (
            <button type="button" className="btn-success" onClick={p.onClose}>
              <Check size={18} /> Bitti
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={() => go(step + 1)}>
              {step === EXTRAS_STEP ? 'Tarifleri gör' : 'İleri'} <ArrowRight size={18} />
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
