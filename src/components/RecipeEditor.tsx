import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowDown, ArrowUp, Minus, Plus, Timer, Trash2, X } from 'lucide-react';
import { PANTRY_CATEGORIES } from '../data/recipes';
import { ART_ICON_CHOICES, ART_TINT_CHOICES, itemIcon } from '../data/pantry';
import type { Difficulty, Recipe, RecipeCategory } from '../types';
import { capitalize, normalize, uid } from '../utils';
import { Doodle } from './Doodle';

interface Props {
  /** Düzenlenecek tarif; yeni tarif için undefined. */
  initial?: Recipe;
  onCancel: () => void;
  onSave: (recipe: Recipe) => void;
}

const UNITS = ['adet', 'gram', 'kilogram', 'ml', 'su bardağı', 'yemek kaşığı', 'tatlı kaşığı', 'çay kaşığı', 'diş', 'dilim', 'demet', 'tutam', 'paket', 'kutu'];
const DIFFICULTIES: Difficulty[] = ['Kolay', 'Orta', 'Zor'];
const CATEGORIES: RecipeCategory[] = ['Yemek', 'Salata', 'Tatlı', 'İçecek'];
const KNOWN = PANTRY_CATEGORIES.flatMap((c) => c.items);
const KNOWN_BY_KEY = new Map(KNOWN.map((i) => [normalize(i), i]));

interface IngRow {
  key: string;
  name: string;
  amount: string;
  unit: string;
  optional: boolean;
}
interface StepRow {
  key: string;
  instruction: string;
  minutes: string;
}

const emptyIng = (): IngRow => ({ key: uid(), name: '', amount: '1', unit: 'adet', optional: false });
const emptyStep = (): StepRow => ({ key: uid(), instruction: '', minutes: '' });

export function RecipeEditor({ initial, onCancel, onSave }: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [icon, setIcon] = useState(initial?.icon ?? 'pot');
  const [tint, setTint] = useState(initial?.tint ?? ART_TINT_CHOICES[0]);
  const [minutes, setMinutes] = useState(String(initial?.prepTimeMinutes ?? 30));
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.difficulty ?? 'Kolay');
  const [servings, setServings] = useState(initial?.baseServings ?? 2);
  const [category, setCategory] = useState<RecipeCategory>(initial?.category ?? 'Yemek');
  const [tips, setTips] = useState<{ key: string; text: string }[]>(() =>
    (initial?.tips ?? []).map((text) => ({ key: uid(), text })),
  );
  const [ings, setIngs] = useState<IngRow[]>(() =>
    initial?.ingredients.length
      ? initial.ingredients.map((i) => ({
          key: uid(),
          name: i.name,
          amount: String(i.amount),
          unit: i.unit,
          optional: !!i.optional,
        }))
      : [emptyIng(), emptyIng()],
  );
  const [steps, setSteps] = useState<StepRow[]>(() =>
    initial?.steps.length
      ? initial.steps.map((s) => ({
          key: uid(),
          instruction: s.instruction,
          minutes: s.timerSeconds ? String(Math.round(s.timerSeconds / 60)) : '',
        }))
      : [emptyStep()],
  );
  const [showErrors, setShowErrors] = useState(false);

  const errors = useMemo(() => {
    const e: string[] = [];
    if (!title.trim()) e.push('Tarife bir ad ver.');
    if (!ings.some((i) => i.name.trim())) e.push('En az bir malzeme ekle.');
    if (!steps.some((s) => s.instruction.trim())) e.push('En az bir adım yaz.');
    return e;
  }, [title, ings, steps]);

  const updateIng = (key: string, patch: Partial<IngRow>) =>
    setIngs((list) => list.map((i) => (i.key === key ? { ...i, ...patch } : i)));
  const updateStep = (key: string, patch: Partial<StepRow>) =>
    setSteps((list) => list.map((s) => (s.key === key ? { ...s, ...patch } : s)));
  const moveStep = (index: number, dir: -1 | 1) =>
    setSteps((list) => {
      const next = [...list];
      const target = index + dir;
      if (target < 0 || target >= next.length) return list;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (errors.length) {
      setShowErrors(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const id = initial?.id ?? `kullanici-${uid()}`;
    const recipe: Recipe = {
      id,
      title: capitalize(title),
      icon,
      tint,
      userCreated: true,
      prepTimeMinutes: Math.max(1, Math.round(Number(minutes.replace(',', '.')) || 1)),
      baseServings: servings,
      difficulty,
      category,
      ...(tips.some((t) => t.text.trim()) ? { tips: tips.map((t) => t.text.trim()).filter(Boolean) } : {}),
      ingredients: ings
        .filter((i) => i.name.trim())
        .map((i, idx) => {
          // Bilinen malzemelerle aynı yazılsın ki dolapla eşleşsin.
          const name = KNOWN_BY_KEY.get(normalize(i.name)) ?? capitalize(i.name);
          const amount = Number(i.amount.replace(',', '.'));
          return {
            id: `${id}-i${idx}`,
            name,
            amount: amount > 0 ? amount : 1,
            unit: i.unit,
            ...(i.optional ? { optional: true } : {}),
          };
        }),
      steps: steps
        .filter((s) => s.instruction.trim())
        .map((s) => {
          const min = Number(s.minutes.replace(',', '.'));
          return {
            instruction: s.instruction.trim(),
            ...(min > 0 ? { timerSeconds: Math.round(min * 60) } : {}),
          };
        }),
    };
    onSave(recipe);
  };

  return (
    <form className="app-shell editor" onSubmit={submit} noValidate>
      <header className="editor-header">
        <button type="button" className="circle-btn" onClick={onCancel} aria-label="Vazgeç">
          <X size={20} />
        </button>
        <h1>{initial ? 'Tarifi düzenle' : 'Yeni tarif'}</h1>
        <span className="wizard-spacer" />
      </header>

      <main className="editor-body">
        {showErrors && errors.length > 0 && (
          <div className="form-errors" role="alert">
            {errors.map((er) => (
              <p key={er}>{er}</p>
            ))}
          </div>
        )}

        {/* Görünüm */}
        <section className="editor-card art-picker">
          <div className="art-preview" style={{ background: tint }}>
            <Doodle name={icon} size={96} />
          </div>
          <div className="icon-choices" role="radiogroup" aria-label="Çizim">
            {ART_ICON_CHOICES.map((name) => (
              <button
                key={name}
                type="button"
                role="radio"
                aria-checked={icon === name}
                aria-label={name}
                className={`icon-choice ${icon === name ? 'on' : ''}`}
                onClick={() => setIcon(name)}
              >
                <Doodle name={name} size={34} />
              </button>
            ))}
          </div>
          <div className="tint-choices" role="radiogroup" aria-label="Renk">
            {ART_TINT_CHOICES.map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={tint === t}
                aria-label="Renk seç"
                className={`tint-choice ${tint === t ? 'on' : ''}`}
                style={{ background: t }}
                onClick={() => setTint(t)}
              />
            ))}
          </div>
        </section>

        {/* Temel bilgiler */}
        <section className="editor-card">
          <label className="field">
            <span>Tarif adı</span>
            <input
              type="text"
              value={title}
              placeholder="Örn. Annemin mercimek köftesi"
              onChange={(e) => setTitle(e.target.value)}
              aria-invalid={showErrors && !title.trim()}
            />
          </label>
          <div className="field-row">
            <label className="field">
              <span>Süre (dk)</span>
              <input type="number" inputMode="numeric" min={1} value={minutes} onChange={(e) => setMinutes(e.target.value)} />
            </label>
            <div className="field">
              <span>Porsiyon</span>
              <div className="stepper">
                <button type="button" aria-label="Azalt" disabled={servings <= 1} onClick={() => setServings((s) => Math.max(1, s - 1))}>
                  <Minus size={16} />
                </button>
                <strong>{servings} kişilik</strong>
                <button type="button" aria-label="Artır" disabled={servings >= 20} onClick={() => setServings((s) => Math.min(20, s + 1))}>
                  <Plus size={16} />
                </button>
              </div>
            </div>
          </div>
          <div className="field">
            <span>Kategori</span>
            <div className="segmented" role="radiogroup" aria-label="Kategori">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={category === c}
                  className={category === c ? 'on' : ''}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <span>Zorluk</span>
            <div className="segmented" role="radiogroup" aria-label="Zorluk">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d}
                  type="button"
                  role="radio"
                  aria-checked={difficulty === d}
                  className={difficulty === d ? 'on' : ''}
                  onClick={() => setDifficulty(d)}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Malzemeler */}
        <section className="editor-card">
          <h2 className="section-title">Malzemeler</h2>
          <datalist id="known-ingredients">
            {KNOWN.map((k) => (
              <option key={k} value={k} />
            ))}
          </datalist>
          <ul className="edit-list">
            {ings.map((row) => (
              <li key={row.key} className="ing-edit">
                <span className="ing-icon small">
                  <Doodle name={itemIcon(KNOWN_BY_KEY.get(normalize(row.name)) ?? '')} size={26} />
                </span>
                <div className="ing-edit-fields">
                  <input
                    type="text"
                    list="known-ingredients"
                    placeholder="Malzeme"
                    aria-label="Malzeme adı"
                    value={row.name}
                    onChange={(e) => updateIng(row.key, { name: e.target.value })}
                  />
                  <div className="ing-edit-amount">
                    <input
                      type="text"
                      inputMode="decimal"
                      aria-label="Miktar"
                      value={row.amount}
                      onChange={(e) => updateIng(row.key, { amount: e.target.value })}
                    />
                    <select aria-label="Birim" value={row.unit} onChange={(e) => updateIng(row.key, { unit: e.target.value })}>
                      {UNITS.map((u) => (
                        <option key={u}>{u}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className={`opt-toggle ${row.optional ? 'on' : ''}`}
                      aria-pressed={row.optional}
                      onClick={() => updateIng(row.key, { optional: !row.optional })}
                    >
                      isteğe bağlı
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  className="del-btn"
                  aria-label="Malzemeyi sil"
                  disabled={ings.length <= 1}
                  onClick={() => setIngs((l) => l.filter((i) => i.key !== row.key))}
                >
                  <Trash2 size={17} />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="btn-soft full-width" onClick={() => setIngs((l) => [...l, emptyIng()])}>
            <Plus size={18} /> Malzeme ekle
          </button>
        </section>

        {/* Adımlar */}
        <section className="editor-card">
          <h2 className="section-title">Hazırlanışı</h2>
          <ol className="edit-list">
            {steps.map((row, i) => (
              <li key={row.key} className="step-edit">
                <span className="step-num">{i + 1}</span>
                <div className="step-edit-fields">
                  <textarea
                    rows={2}
                    placeholder="Bu adımda ne yapılıyor?"
                    aria-label={`Adım ${i + 1}`}
                    value={row.instruction}
                    onChange={(e) => updateStep(row.key, { instruction: e.target.value })}
                  />
                  <div className="step-edit-tools">
                    <label className="timer-input">
                      <Timer size={14} />
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        placeholder="0"
                        aria-label="Zamanlayıcı (dakika)"
                        value={row.minutes}
                        onChange={(e) => updateStep(row.key, { minutes: e.target.value })}
                      />
                      dk
                    </label>
                    <span className="grow" />
                    <button type="button" className="mini-icon" aria-label="Yukarı taşı" disabled={i === 0} onClick={() => moveStep(i, -1)}>
                      <ArrowUp size={16} />
                    </button>
                    <button type="button" className="mini-icon" aria-label="Aşağı taşı" disabled={i === steps.length - 1} onClick={() => moveStep(i, 1)}>
                      <ArrowDown size={16} />
                    </button>
                    <button
                      type="button"
                      className="mini-icon danger"
                      aria-label="Adımı sil"
                      disabled={steps.length <= 1}
                      onClick={() => setSteps((l) => l.filter((s) => s.key !== row.key))}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <button type="button" className="btn-soft full-width" onClick={() => setSteps((l) => [...l, emptyStep()])}>
            <Plus size={18} /> Adım ekle
          </button>
        </section>
        {/* Püf noktaları */}
        <section className="editor-card">
          <h2 className="section-title">Püf noktaları</h2>
          <p className="hint small">İsteğe bağlı: bu tarifte dikkat edilmesi gerekenler.</p>
          {tips.length > 0 && (
            <ul className="edit-list">
              {tips.map((t, i) => (
                <li key={t.key} className="step-edit">
                  <span className="step-num tip-num">!</span>
                  <div className="step-edit-fields">
                    <textarea
                      rows={2}
                      placeholder="Örn. Pirinci ılık tuzlu suda bekletin."
                      aria-label={`Püf noktası ${i + 1}`}
                      value={t.text}
                      onChange={(e) => setTips((l) => l.map((x) => (x.key === t.key ? { ...x, text: e.target.value } : x)))}
                    />
                  </div>
                  <button
                    type="button"
                    className="mini-icon danger"
                    aria-label="Püf noktasını sil"
                    onClick={() => setTips((l) => l.filter((x) => x.key !== t.key))}
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button type="button" className="btn-soft full-width" onClick={() => setTips((l) => [...l, { key: uid(), text: '' }])}>
            <Plus size={18} /> Püf noktası ekle
          </button>
        </section>
      </main>

      <footer className="wizard-footer">
        <div className="wizard-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Vazgeç
          </button>
          <button type="submit" className="btn-primary">
            {initial ? 'Değişiklikleri kaydet' : 'Tarifi kaydet'}
          </button>
        </div>
      </footer>
    </form>
  );
}
