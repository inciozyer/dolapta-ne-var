import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarPlus, Check, ChefHat, Clock, Flame, Heart, Lightbulb, Minus, NotebookPen, Pencil, Play, Plus, Share2, ShoppingCart, Star, Timer, Trash2 } from 'lucide-react';
import { nutritionPerServing } from '../data/nutrition';
import { haveAmount, shortages } from '../stock';
import type { Need } from '../stock';
import { formatQty } from '../units';
import { itemIcon, recipeArt } from '../data/pantry';
import type { PantryMeta, Recipe, RecipeNote } from '../types';
import { formatAmount, normalize } from '../utils';
import { Doodle } from './Doodle';

interface Props {
  recipe: Recipe;
  servings: number;
  pantrySet: Set<string>;
  pantryMeta: Record<string, PantryMeta>;
  note?: RecipeNote;
  isFavorite: boolean;
  cookCount: number;
  onServingsChange: (n: number) => void;
  onBack: () => void;
  onToggleFavorite: () => void;
  onTogglePantry: (name: string) => void;
  onAddMissing: (needs: Need[]) => void;
  onNoteChange: (note: RecipeNote) => void;
  onAddToPlan: () => void;
  onStartCooking: () => void;
  onShare: () => void;
  /** Yalnızca kullanıcının kendi tariflerinde verilir. */
  onEdit?: () => void;
  onDelete?: () => void;
}

export function RecipeDetail(p: Props) {
  const { recipe, servings, pantrySet } = p;
  const art = recipeArt(recipe);
  const scale = servings / recipe.baseServings;
  // Eksik olanlar + dolapta miktarı yetmeyenler (isteğe bağlılar dahil, kullanıcı karar versin)
  const needs = shortages(recipe, servings, pantrySet, p.pantryMeta, true);
  const nutrition = nutritionPerServing(recipe);
  const [noteText, setNoteText] = useState(p.note?.note ?? '');
  useEffect(() => setNoteText(p.note?.note ?? ''), [recipe.id, p.note?.note]);
  const totalTimerMin = Math.round(recipe.steps.reduce((s, st) => s + (st.timerSeconds ?? 0), 0) / 60);

  return (
    <div className="app-shell detail">
      <div className="detail-hero" style={{ background: art.tint }}>
        <div className="hero-overlay">
          <button type="button" className="circle-btn" onClick={p.onBack} aria-label="Geri">
            <ArrowLeft size={20} />
          </button>
          <div className="hero-actions">
            {p.onEdit && (
              <button type="button" className="circle-btn" onClick={p.onEdit} aria-label="Tarifi düzenle">
                <Pencil size={18} />
              </button>
            )}
            <button type="button" className="circle-btn" onClick={p.onAddToPlan} aria-label="Plana ekle">
              <CalendarPlus size={18} />
            </button>
            <button type="button" className="circle-btn" onClick={p.onShare} aria-label="Tarifi paylaş">
              <Share2 size={18} />
            </button>
            <button
              type="button"
              className={`circle-btn ${p.isFavorite ? 'fav-on' : ''}`}
              onClick={p.onToggleFavorite}
              aria-label={p.isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
              aria-pressed={p.isFavorite}
            >
              <Heart size={20} fill={p.isFavorite ? 'currentColor' : 'none'} />
            </button>
          </div>
        </div>
        <Doodle name={art.icon} size={150} className="hero-doodle" />
      </div>

      <div className="detail-sheet">
        <div className="tag-row">
          <span className={`cat-tag cat-${recipe.category ?? 'Yemek'}`}>{recipe.category ?? 'Yemek'}</span>
          {recipe.userCreated && <span className="own-tag">Senin tarifin</span>}
        </div>
        <h1>{recipe.title}</h1>
        {p.cookCount > 0 && <p className="hint">Bu tarifi {p.cookCount} kez pişirdin</p>}

        <div className="stat-row">
          <div className="stat">
            <Clock size={18} />
            <strong>{recipe.prepTimeMinutes} dk</strong>
            <span>Süre</span>
          </div>
          <div className="stat">
            <ChefHat size={18} />
            <strong>{recipe.difficulty}</strong>
            <span>Zorluk</span>
          </div>
          {totalTimerMin > 0 && (
            <div className="stat">
              <Timer size={18} />
              <strong>{totalTimerMin} dk</strong>
              <span>Ocakta</span>
            </div>
          )}
          <div className="stat">
            <Flame size={18} />
            <strong>{nutrition.kcal < 5 ? '<5' : `≈${nutrition.kcal}`}</strong>
            <span>kcal / kişi</span>
          </div>
        </div>
        <p className="nutrition-note">
          Porsiyon başı yaklaşık {nutrition.kcal} kcal · {nutrition.protein} g protein
          {nutrition.unknown > 0 && ` (${nutrition.unknown} malzeme hesaba katılmadı)`}. Değerler tahminidir.
        </p>

        <div className="section-head">
          <h2 className="section-title">Malzemeler</h2>
          <div className="stepper" aria-label="Porsiyon">
            <button
              type="button"
              aria-label="Porsiyonu azalt"
              disabled={servings <= 1}
              onClick={() => p.onServingsChange(Math.max(1, servings - 1))}
            >
              <Minus size={16} />
            </button>
            <strong>{servings} kişilik</strong>
            <button
              type="button"
              aria-label="Porsiyonu artır"
              disabled={servings >= 20}
              onClick={() => p.onServingsChange(Math.min(20, servings + 1))}
            >
              <Plus size={16} />
            </button>
          </div>
        </div>
        <p className="hint small">Evde olanları işaretlemek için dokun.</p>

        <ul className="ingredient-list">
          {recipe.ingredients.map((ing) => {
            const hasIt = pantrySet.has(normalize(ing.name));
            const need = ing.amount * scale;
            const got = hasIt ? haveAmount(p.pantryMeta[normalize(ing.name)], ing.unit) : null;
            const low = got !== null && got < need;
            const meta = p.pantryMeta[normalize(ing.name)];
            return (
              <li key={ing.id}>
                <button
                  type="button"
                  className={`ing-row ${hasIt ? 'has' : ''}`}
                  aria-pressed={hasIt}
                  onClick={() => p.onTogglePantry(ing.name)}
                >
                  <span className="ing-icon">
                    <Doodle name={itemIcon(ing.name)} size={30} />
                  </span>
                  <span className="ing-name">
                    {ing.name}
                    {ing.optional && <em>isteğe bağlı</em>}
                    {low && meta?.qty !== undefined && meta.unit && (
                      <em className="low-stock">Evde {formatQty(meta.qty, meta.unit)} var, yetmeyebilir</em>
                    )}
                  </span>
                  <span className="ing-amount">
                    {formatAmount(ing.amount * scale)} {ing.unit}
                  </span>
                  <span className={`check-dot ${hasIt ? 'on' : ''}`}>{hasIt && <Check size={14} strokeWidth={3} />}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {needs.length > 0 && (
          <button
            type="button"
            className="btn-soft full-width"
            onClick={() => p.onAddMissing(needs)}
          >
            <ShoppingCart size={18} /> {needs.length} eksik malzemeyi listeye ekle
          </button>
        )}

        {recipe.tips && recipe.tips.length > 0 && (
          <section className="tips-card">
            <div className="tips-head">
              <span className="tips-icon">
                <Doodle name="sparkle" size={34} />
              </span>
              <h2 className="section-title">Püf noktaları</h2>
            </div>
            <ul>
              {recipe.tips.map((t, i) => (
                <li key={i}>
                  <Lightbulb size={16} />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <h2 className="section-title steps-title">Hazırlanışı</h2>
        <ol className="step-preview">
          {recipe.steps.map((s, i) => (
            <li key={i}>
              <span className="step-num">{i + 1}</span>
              <div>
                <p>{s.instruction}</p>
                {s.timerSeconds ? (
                  <span className="step-time">
                    <Timer size={12} /> {Math.round(s.timerSeconds / 60)} dk
                  </span>
                ) : null}
              </div>
            </li>
          ))}
        </ol>

        <section className="notes-card">
          <h2 className="section-title">
            <NotebookPen size={18} /> Notlarım
          </h2>
          <div className="stars" role="radiogroup" aria-label="Puan">
            {[1, 2, 3, 4, 5].map((n) => {
              const on = (p.note?.rating ?? 0) >= n;
              return (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={p.note?.rating === n}
                  aria-label={`${n} yıldız`}
                  className={on ? 'on' : ''}
                  onClick={() => p.onNoteChange({ ...p.note, rating: p.note?.rating === n ? undefined : n })}
                >
                  <Star size={28} fill={on ? 'currentColor' : 'none'} />
                </button>
              );
            })}
          </div>
          <textarea
            rows={3}
            placeholder="Örn. Tuzu az koy, babam çok sevdi…"
            aria-label="Tarif notu"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            onBlur={() => {
              if ((p.note?.note ?? '') !== noteText.trim()) p.onNoteChange({ ...p.note, note: noteText.trim() || undefined });
            }}
          />
        </section>

        {p.onDelete && (
          <button type="button" className="text-btn danger center-self" onClick={p.onDelete}>
            <Trash2 size={16} /> Bu tarifi sil
          </button>
        )}
      </div>

      <div className="sticky-cta">
        <button type="button" className="btn-primary full-width big" onClick={p.onStartCooking}>
          <Play size={18} fill="currentColor" /> Pişirmeye başla
        </button>
      </div>
    </div>
  );
}
