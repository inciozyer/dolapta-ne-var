import { recipeArt } from '../data/pantry';
import type { Recipe } from '../types';
import { Doodle } from './Doodle';

interface Props {
  recipe: Recipe;
  size?: number;
  className?: string;
}

/** Tarifin pastel arka planlı doodle çizimi (fotoğraf yerine). */
export function RecipeArt({ recipe, size = 72, className = '' }: Props) {
  const art = recipeArt(recipe);
  return (
    <div className={`recipe-art ${className}`} style={{ background: art.tint }}>
      <Doodle name={art.icon} size={size} title={recipe.title} />
    </div>
  );
}
