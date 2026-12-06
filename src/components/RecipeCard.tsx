import { memo } from 'react';
import { Clock, Heart, Star } from 'lucide-react';
import type { RecipeMatch } from '../types';
import { RecipeArt } from './RecipeArt';

interface Props {
  match: RecipeMatch;
  isFavorite: boolean;
  cookCount: number;
  rating?: number;
  onOpen: (id: string) => void;
}

export const RecipeCard = memo(function RecipeCard({ match, isFavorite, cookCount, rating, onOpen }: Props) {
  const { recipe, percentage } = match;
  const missing = match.missing.filter((m) => !m.optional).length;

  return (
    <button type="button" className="recipe-card" onClick={() => onOpen(recipe.id)}>
      <div className="recipe-card-art">
        <RecipeArt recipe={recipe} size={76} />
        {isFavorite && (
          <span className="fav-dot" aria-label="Favori">
            <Heart size={13} fill="currentColor" />
          </span>
        )}
        {recipe.userCreated && <span className="own-pill">Senin</span>}
        <span className={`match-pill ${percentage === 100 ? 'ready' : ''}`}>
          {percentage === 100 ? 'Hazır' : `${missing} eksik`}
        </span>
      </div>
      <div className="recipe-card-body">
        <h4>{recipe.title}</h4>
        <p className="card-meta">
          <Clock size={13} /> {recipe.prepTimeMinutes} dk · {recipe.difficulty}
          {cookCount > 0 && <> · {cookCount}×</>}
          {rating ? (
            <span className="card-rating">
              <Star size={12} fill="currentColor" /> {rating}
            </span>
          ) : null}
        </p>
        <div className="match-bar" aria-label={`%${percentage} uyum`}>
          <span style={{ width: `${percentage}%` }} />
        </div>
      </div>
    </button>
  );
});
