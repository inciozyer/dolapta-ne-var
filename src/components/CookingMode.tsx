import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, ListChecks, Pause, Play, RotateCcw } from 'lucide-react';
import type { Recipe, RecipeStep } from '../types';
import { formatAmount, formatTime, normalize } from '../utils';
import { useCountdown } from '../hooks/useCountdown';
import { useWakeLock } from '../hooks/useWakeLock';
import { primeAudio, requestNotificationPermission, timerFinishedAlert } from '../alerts';
import { itemIcon, recipeArt } from '../data/pantry';
import { Doodle } from './Doodle';

interface Props {
  recipe: Recipe;
  servings: number;
  pantrySet: Set<string>;
  staples: Set<string>;
  onExit: () => void;
  /** Pişirme bitti; tükenen malzemeler dolaptan düşülüp listeye eklenir. */
  onFinish: (usedUp: string[]) => void;
}

function StepTimer({ step, label }: { step: RecipeStep; label: string }) {
  const seconds = step.timerSeconds ?? 0;
  const [done, setDone] = useState(false);
  const onDone = useCallback(() => {
    setDone(true);
    timerFinishedAlert(label);
  }, [label]);
  const { remaining, running, start, pause, reset, addSeconds } = useCountdown(seconds, onDone);
  const progress = seconds ? 1 - remaining / seconds : 0;

  return (
    <div className={`timer-card ${done ? 'timer-done' : ''}`}>
      <div className="timer-ring" style={{ ['--p' as string]: `${Math.min(1, progress) * 360}deg` }}>
        <div className="timer-display" aria-live="off">
          {formatTime(remaining)}
        </div>
      </div>
      {done && <p className="timer-done-text">Süre doldu!</p>}
      <div className="timer-actions">
        <button
          type="button"
          className="btn-primary"
          disabled={remaining === 0}
          onClick={() => {
            if (running) return pause();
            primeAudio();
            requestNotificationPermission();
            setDone(false);
            start();
          }}
        >
          {running ? <Pause size={18} /> : <Play size={18} />}
          {running ? 'Duraklat' : 'Başlat'}
        </button>
        <button type="button" className="btn-secondary" onClick={() => addSeconds(60)}>
          +1 dk
        </button>
        <button
          type="button"
          className="btn-secondary"
          aria-label="Sıfırla"
          onClick={() => {
            setDone(false);
            reset(seconds);
          }}
        >
          <RotateCcw size={18} />
        </button>
      </div>
    </div>
  );
}

export function CookingMode({ recipe, servings, pantrySet, staples, onExit, onFinish }: Props) {
  const [index, setIndex] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);
  const [finished, setFinished] = useState(false);
  const [usedUp, setUsedUp] = useState<string[]>([]);
  const total = recipe.steps.length;
  const step = recipe.steps[index];
  const isLast = index === total - 1;
  const scale = servings / recipe.baseServings;

  useWakeLock(!finished);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished) return;
      if (e.key === 'ArrowRight' && index < total - 1) setIndex(index + 1);
      if (e.key === 'ArrowLeft' && index > 0) setIndex(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, total, finished]);

  // Dolaptaki, temel olmayan malzemeler: "bitti mi?" diye sorulacaklar.
  const consumable = recipe.ingredients.filter(
    (i) => pantrySet.has(normalize(i.name)) && !staples.has(normalize(i.name)),
  );

  if (finished) {
    return (
      <div className="app-shell cooking-bg">
        <div className="cooking-content finish">
          <div className="finish-art">
            <Doodle name={recipeArt(recipe).icon} size={120} />
            <Doodle name="sparkle" size={36} className="finish-sparkle" />
          </div>
          <h2>Afiyet olsun!</h2>
          <p className="cooking-title">{recipe.title} hazır.</p>
          {consumable.length > 0 && (
            <div className="usedup-box">
              <p>Biten malzeme var mı? İşaretlediklerin dolaptan çıkarılıp alışveriş listesine eklenir.</p>
              <ul>
                {consumable.map((i) => {
                  const on = usedUp.includes(i.name);
                  return (
                    <li key={i.id}>
                      <label>
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() =>
                            setUsedUp((u) => (on ? u.filter((x) => x !== i.name) : [...u, i.name]))
                          }
                        />
                        <Doodle name={itemIcon(i.name)} size={26} />
                        {i.name}
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
        <div className="cooking-footer">
          <button type="button" className="btn-success" onClick={() => onFinish(usedUp)}>
            <CheckCircle2 size={18} /> Tamam
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell cooking-bg">
      <div className="top-bar">
        <button type="button" className="icon-btn" onClick={onExit}>
          <ArrowLeft size={20} /> Çıkış
        </button>
        <button
          type="button"
          className="icon-btn"
          aria-expanded={showIngredients}
          onClick={() => setShowIngredients((v) => !v)}
        >
          <ListChecks size={18} /> Malzemeler
        </button>
        <span className="step-badge">
          {index + 1} / {total}
        </span>
      </div>
      <div className="progress" aria-hidden="true">
        <span style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>

      {showIngredients && (
        <ul className="cook-ingredients">
          {recipe.ingredients.map((i) => (
            <li key={i.id}>
              <span className="cook-ing-name">
                <Doodle name={itemIcon(i.name)} size={24} /> {i.name}
              </span>
              <strong>
                {formatAmount(i.amount * scale)} {i.unit}
              </strong>
            </li>
          ))}
        </ul>
      )}

      <div className="cooking-content">
        <h2 className="cooking-title">{recipe.title}</h2>
        <p className="cooking-instruction">{step.instruction}</p>
        {step.timerSeconds ? (
          <StepTimer key={index} step={step} label={`${recipe.title} – Adım ${index + 1}`} />
        ) : null}
        {!isLast && <p className="next-hint">Sıradaki: {recipe.steps[index + 1].instruction}</p>}
      </div>

      <div className="cooking-footer">
        <button type="button" className="btn-secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          <ChevronLeft size={18} /> Önceki
        </button>
        {isLast ? (
          <button type="button" className="btn-success" onClick={() => setFinished(true)}>
            <CheckCircle2 size={18} /> Bitir
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={() => setIndex(index + 1)}>
            Sonraki <ChevronRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
