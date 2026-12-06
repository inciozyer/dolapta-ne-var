import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft, CheckCircle2, ChevronLeft, ChevronRight, ListChecks, Mic, Pause, Play, Plus, RotateCcw, Timer as TimerIcon, Volume2, VolumeX, X,
} from 'lucide-react';
import type { PantryMeta, Recipe } from '../types';
import { formatAmount, formatTime, normalize, uid } from '../utils';
import { useWakeLock } from '../hooks/useWakeLock';
import { useTimers } from '../hooks/useTimers';
import type { Timer } from '../hooks/useTimers';
import { canListen, canSpeak, speak, useVoiceCommands } from '../hooks/useVoice';
import { primeAudio, requestNotificationPermission, timerFinishedAlert } from '../alerts';
import { itemIcon, recipeArt } from '../data/pantry';
import { consumption } from '../stock';
import { formatQty } from '../units';
import { Doodle } from './Doodle';

interface Props {
  recipe: Recipe;
  servings: number;
  pantrySet: Set<string>;
  pantryMeta: Record<string, PantryMeta>;
  staples: Set<string>;
  onExit: () => void;
  /** Pişirme bitti; tükenen malzemeler dolaptan düşülüp listeye eklenir. */
  onFinish: (usedUp: string[]) => void;
}

const QUICK_MIN = [1, 3, 5, 10, 15, 30];

export function CookingMode({ recipe, servings, pantrySet, pantryMeta, staples, onExit, onFinish }: Props) {
  const [index, setIndex] = useState(0);
  const [showIngredients, setShowIngredients] = useState(false);
  const [showAddTimer, setShowAddTimer] = useState(false);
  const [finished, setFinished] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const total = recipe.steps.length;
  const step = recipe.steps[index];
  const isLast = index === total - 1;
  const scale = servings / recipe.baseServings;

  useWakeLock(!finished);

  const onTimerDone = useCallback(
    (t: Timer) => {
      timerFinishedAlert(t.label);
      if (voiceOn) setTimeout(() => speak(`${t.label} süresi doldu`), 1300);
    },
    [voiceOn],
  );
  const { timers, start, pause, reset, addSeconds, remove } = useTimers(onTimerDone);

  const stepTimerId = `step-${index}`;
  const stepTimer = timers.find((t) => t.id === stepTimerId);
  const stepSeconds = step.timerSeconds ?? 0;
  const otherTimers = timers.filter((t) => t.id !== stepTimerId && (t.endAt !== null || t.done || t.remaining < t.total));

  const startStepTimer = useCallback(() => {
    if (!stepSeconds) return;
    primeAudio();
    requestNotificationPermission();
    start(stepTimerId, `Adım ${index + 1}`, stepSeconds, index);
  }, [stepSeconds, start, stepTimerId, index]);

  const go = useCallback((i: number) => setIndex(Math.max(0, Math.min(total - 1, i))), [total]);

  // --- Sesli mod ---
  useEffect(() => {
    if (voiceOn && !finished) speak(`Adım ${index + 1}. ${step.instruction}`);
  }, [voiceOn, index, step.instruction, finished]);

  const onCommand = useCallback(
    (raw: string) => {
      const t = normalize(raw);
      if (/sonraki|ileri|devam|geç/.test(t)) {
        if (isLast) speak('Bu son adım. Bitirmek için bitir de.');
        else go(index + 1);
      } else if (/önceki|geri/.test(t)) go(index - 1);
      else if (/tekrar|oku|anlamadım/.test(t)) speak(`Adım ${index + 1}. ${step.instruction}`);
      else if (/başlat|zamanlayıcı|süre/.test(t)) {
        if (stepSeconds) {
          startStepTimer();
          speak(`${Math.round(stepSeconds / 60)} dakikalık zamanlayıcı başladı`);
        } else speak('Bu adımda zamanlayıcı yok');
      } else if (/dur|duraklat|bekle/.test(t)) pause(stepTimerId);
      else if (/malzeme/.test(t)) setShowIngredients((v) => !v);
      else if (/bitir|bitti/.test(t) && isLast) setFinished(true);
    },
    [go, index, isLast, step.instruction, stepSeconds, startStepTimer, pause, stepTimerId],
  );
  const { listening, error: voiceError, stopSpeaking } = useVoiceCommands(voiceOn && canListen && !finished, onCommand);

  const toggleVoice = () => {
    if (voiceOn) stopSpeaking();
    else primeAudio();
    setVoiceOn((v) => !v);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (finished || (e.target as HTMLElement)?.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') go(index + 1);
      if (e.key === 'ArrowLeft') go(index - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, go, finished]);

  // --- Bitiş ekranı ---
  const consumed = useMemo(
    () => consumption(recipe, servings, pantrySet, pantryMeta, staples),
    [recipe, servings, pantrySet, pantryMeta, staples],
  );
  const [usedUp, setUsedUp] = useState<string[] | null>(null);
  const usedUpList = usedUp ?? consumed.filter((c) => c.remaining !== null && c.remaining <= 0).map((c) => c.name);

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
          {consumed.length > 0 && (
            <div className="usedup-box">
              <p>Biten malzeme var mı? İşaretlediklerin dolaptan çıkarılıp alışveriş listesine eklenir; diğerlerinin miktarı kullandığın kadar azalır.</p>
              <ul>
                {consumed.map((c) => {
                  const on = usedUpList.includes(c.name);
                  return (
                    <li key={c.name}>
                      <label>
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => setUsedUp(on ? usedUpList.filter((x) => x !== c.name) : [...usedUpList, c.name])}
                        />
                        <Doodle name={itemIcon(c.name)} size={26} />
                        <span className="usedup-name">{c.name}</span>
                        {c.remaining !== null && c.unit && (
                          <small className={c.remaining <= 0 ? 'none-left' : ''}>
                            {c.remaining <= 0 ? 'bitti' : `kalan ${formatQty(c.remaining, c.unit)}`}
                          </small>
                        )}
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
        <div className="cooking-footer">
          <button type="button" className="btn-success" onClick={() => onFinish(usedUpList)}>
            <CheckCircle2 size={18} /> Tamam
          </button>
        </div>
      </div>
    );
  }

  const timerView = stepTimer ?? (stepSeconds ? { remaining: stepSeconds, total: stepSeconds, endAt: null, done: false } : null);
  const progress = timerView ? 1 - timerView.remaining / timerView.total : 0;

  return (
    <div className="app-shell cooking-bg">
      <div className="top-bar">
        <button type="button" className="icon-btn" onClick={onExit} aria-label="Pişirme modundan çık">
          <ArrowLeft size={20} />
        </button>
        <button type="button" className="icon-btn" aria-expanded={showIngredients} onClick={() => setShowIngredients((v) => !v)}>
          <ListChecks size={18} /> Malzemeler
        </button>
        {canSpeak && (
          <button type="button" className={`icon-btn ${voiceOn ? 'on' : ''}`} aria-pressed={voiceOn} onClick={toggleVoice}>
            {voiceOn ? <Volume2 size={18} /> : <VolumeX size={18} />} Sesli
          </button>
        )}
        <span className="step-badge">
          {index + 1} / {total}
        </span>
      </div>
      <div className="progress" aria-hidden="true">
        <span style={{ width: `${((index + 1) / total) * 100}%` }} />
      </div>

      {voiceOn && (
        <p className={`voice-status ${listening ? 'live' : ''}`}>
          {voiceError ? (
            voiceError
          ) : canListen ? (
            <>
              <Mic size={14} /> {listening ? 'Dinliyorum' : 'Hazırlanıyor'} — "sonraki", "önceki", "tekrar", "başlat" diyebilirsin
            </>
          ) : (
            'Adımlar sesli okunuyor (bu tarayıcı sesli komutu desteklemiyor)'
          )}
        </p>
      )}

      {/* Diğer adımların / özel zamanlayıcıların şeridi */}
      {(otherTimers.length > 0 || showAddTimer) && (
        <div className="timer-strip">
          {otherTimers.map((t) => (
            <span key={t.id} className={`timer-chip ${t.done ? 'done' : ''} ${t.endAt !== null ? 'running' : ''}`}>
              <button
                type="button"
                className="timer-chip-main"
                onClick={() => (t.stepIndex !== undefined ? go(t.stepIndex) : t.endAt !== null ? pause(t.id) : start(t.id, t.label, t.total))}
              >
                <TimerIcon size={14} /> {t.label} · {t.done ? 'bitti!' : formatTime(t.remaining)}
              </button>
              <button type="button" className="timer-chip-x" aria-label={`${t.label} zamanlayıcısını kaldır`} onClick={() => remove(t.id)}>
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      )}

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

        {timerView && (
          <div className={`timer-card ${stepTimer?.done ? 'timer-done' : ''}`}>
            <div className="timer-ring" style={{ ['--p' as string]: `${Math.min(1, progress) * 360}deg` }}>
              <div className="timer-display">{formatTime(timerView.remaining)}</div>
            </div>
            {stepTimer?.done && <p className="timer-done-text">Süre doldu!</p>}
            <div className="timer-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => (stepTimer?.endAt != null ? pause(stepTimerId) : startStepTimer())}
              >
                {stepTimer?.endAt != null ? <Pause size={18} /> : <Play size={18} />}
                {stepTimer?.endAt != null ? 'Duraklat' : stepTimer?.done ? 'Yeniden' : 'Başlat'}
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => (stepTimer ? addSeconds(stepTimerId, 60) : (start(stepTimerId, `Adım ${index + 1}`, stepSeconds + 60, index), pause(stepTimerId)))}
              >
                +1 dk
              </button>
              <button type="button" className="btn-secondary" aria-label="Sıfırla" onClick={() => reset(stepTimerId)} disabled={!stepTimer}>
                <RotateCcw size={18} />
              </button>
            </div>
            {stepTimer?.endAt != null && !isLast && (
              <p className="timer-hint">Sonraki adıma geçebilirsin, bu zamanlayıcı arka planda saymaya devam eder.</p>
            )}
          </div>
        )}

        {showAddTimer ? (
          <div className="add-timer">
            <p>Ek zamanlayıcı:</p>
            <div className="chip-grid">
              {QUICK_MIN.map((m) => (
                <button
                  key={m}
                  type="button"
                  className="chip dark"
                  onClick={() => {
                    primeAudio();
                    requestNotificationPermission();
                    const n = timers.filter((t) => t.stepIndex === undefined).length + 1;
                    start(`custom-${uid()}`, `Zamanlayıcı ${n}`, m * 60);
                    setShowAddTimer(false);
                  }}
                >
                  {m} dk
                </button>
              ))}
              <button type="button" className="chip dark" onClick={() => setShowAddTimer(false)}>
                Vazgeç
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="text-btn light" onClick={() => setShowAddTimer(true)}>
            <Plus size={16} /> Ek zamanlayıcı kur
          </button>
        )}

        {!isLast && <p className="next-hint">Sıradaki: {recipe.steps[index + 1].instruction}</p>}
      </div>

      <div className="cooking-footer">
        <button type="button" className="btn-secondary" disabled={index === 0} onClick={() => go(index - 1)}>
          <ChevronLeft size={18} /> Önceki
        </button>
        {isLast ? (
          <button type="button" className="btn-success" onClick={() => setFinished(true)}>
            <CheckCircle2 size={18} /> Bitir
          </button>
        ) : (
          <button type="button" className="btn-primary" onClick={() => go(index + 1)}>
            Sonraki <ChevronRight size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
