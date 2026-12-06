import { useMemo, useState } from 'react';
import { ArrowRight, CalendarPlus, Shuffle } from 'lucide-react';
import { SEASONAL, seasonOf } from '../data/seasons';
import { daysBetween, todayISO } from '../stock';
import type { Expiring } from '../stock';
import type { RecipeCategory, RecipeMatch, RecipeNote } from '../types';
import { normalize } from '../utils';
import { RecipeArt } from './RecipeArt';
import { Sheet } from './Sheet';

interface Props {
  matches: RecipeMatch[];
  favorites: string[];
  notes: Record<string, RecipeNote>;
  lastCooked: Record<string, string>;
  expiring: Expiring[];
  onOpen: (id: string) => void;
  onAddToday: (id: string) => void;
  onClose: () => void;
}

interface Scored {
  match: RecipeMatch;
  score: number;
  reasons: string[];
}

const CATS: { key: RecipeCategory; label: string }[] = [
  { key: 'Yemek', label: 'Yemek' },
  { key: 'Salata', label: 'Salata' },
  { key: 'Tatlı', label: 'Tatlı' },
  { key: 'İçecek', label: 'İçecek' },
];

/** "Bugün ne pişirsem?": dolaba, mevsime, favorilere ve son pişirilenlere göre öneri. */
export function SuggestSheet({ matches, favorites, notes, lastCooked, expiring, onOpen, onAddToday, onClose }: Props) {
  const [cat, setCat] = useState<RecipeCategory>('Yemek');
  const [seen, setSeen] = useState<string[]>([]);
  const [seed, setSeed] = useState(() => Math.random());

  const scored = useMemo(() => {
    const today = todayISO();
    const seasonal = new Set(SEASONAL[seasonOf()]);
    const expiringKeys = new Map(expiring.map((e) => [normalize(e.name), e.name]));
    // Basit, tekrarlanabilir rastgelelik (aynı "seed" ile aynı sıra)
    let s = Math.floor(seed * 2 ** 31);
    const rand = () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);

    return matches
      .filter((m) => (m.recipe.category ?? 'Yemek') === cat)
      .map<Scored>((m) => {
        const reasons: string[] = [];
        let score = (m.percentage / 100) * 3;
        if (m.percentage === 100) reasons.push('Tüm malzemeler evde');
        else if (m.percentage >= 75) reasons.push('Neredeyse her şey evde');
        if (seasonal.has(m.recipe.id)) {
          score += 1;
          reasons.push('Mevsimine uygun');
        }
        const usesExpiring = m.matched.find((i) => expiringKeys.has(normalize(i.name)));
        if (usesExpiring) {
          score += 1.5;
          reasons.push(`${usesExpiring.name} bitmek üzere`);
        }
        if (favorites.includes(m.recipe.id)) {
          score += 0.6;
          reasons.push('Favorin');
        }
        const rating = notes[m.recipe.id]?.rating;
        if (rating) score += (rating - 3) * 0.3;
        const last = lastCooked[m.recipe.id];
        if (last && daysBetween(last, today) < 4) score -= 2;
        score += rand() * 1.5;
        return { match: m, score, reasons };
      })
      .sort((a, b) => b.score - a.score);
  }, [matches, cat, favorites, notes, lastCooked, expiring, seed]);

  const pick = scored.find((x) => !seen.includes(x.match.recipe.id)) ?? scored[0];

  const next = () => {
    if (!pick) return;
    const all = [...seen, pick.match.recipe.id];
    // Hepsi gösterildiyse baştan başla
    setSeen(all.length >= scored.length ? [] : all);
    if (all.length >= scored.length) setSeed(Math.random());
  };

  return (
    <Sheet title="Bugün ne pişirsem?" onClose={onClose}>
      <div className="segmented">
        {CATS.map((c) => (
          <button
            key={c.key}
            type="button"
            className={cat === c.key ? 'on' : ''}
            onClick={() => {
              setCat(c.key);
              setSeen([]);
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      {pick ? (
        <div className="suggest-card" key={pick.match.recipe.id}>
          <RecipeArt recipe={pick.match.recipe} size={120} className="suggest-art" />
          <h3>{pick.match.recipe.title}</h3>
          <p className="hint">
            {pick.match.recipe.prepTimeMinutes} dk · {pick.match.recipe.difficulty} · %{pick.match.percentage} uyum
          </p>
          {pick.reasons.length > 0 && (
            <div className="reason-chips">
              {pick.reasons.map((r) => (
                <span key={r}>{r}</span>
              ))}
            </div>
          )}
          <div className="suggest-actions">
            <button type="button" className="btn-secondary" onClick={next}>
              <Shuffle size={17} /> Başka öner
            </button>
            <button type="button" className="btn-primary" onClick={() => onOpen(pick.match.recipe.id)}>
              Tarife git <ArrowRight size={17} />
            </button>
          </div>
          <button type="button" className="text-btn" onClick={() => onAddToday(pick.match.recipe.id)}>
            <CalendarPlus size={16} /> Bugünün planına ekle
          </button>
        </div>
      ) : (
        <p className="hint">Bu kategoride tarif yok.</p>
      )}
    </Sheet>
  );
}
