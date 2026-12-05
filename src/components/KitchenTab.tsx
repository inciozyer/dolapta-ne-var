import type { ComponentProps } from 'react';
import { Doodle } from './Doodle';
import { PantryPanel } from './PantryPanel';
import { ShoppingTab } from './ShoppingTab';

export type KitchenView = 'pantry' | 'list';

interface Props {
  view: KitchenView;
  onViewChange: (v: KitchenView) => void;
  pantryProps: ComponentProps<typeof PantryPanel>;
  shoppingProps: ComponentProps<typeof ShoppingTab>;
}

/** Mutfağım: bir yanda evdeki malzemeler, bir yanda alışveriş listesi. */
export function KitchenTab({ view, onViewChange, pantryProps, shoppingProps }: Props) {
  const toBuy = shoppingProps.items.filter((i) => !i.checked).length;
  return (
    <>
      <header className="page-header">
        <div>
          <p className="page-kicker">Evde ne var, ne lazım?</p>
          <h1>Mutfağım</h1>
        </div>
        <span className="header-badge" style={{ background: 'var(--tint-butter)' }}>
          <Doodle name="basket" size={40} />
        </span>
      </header>

      <div className="segmented big" role="tablist" aria-label="Mutfak görünümü">
        <button
          type="button"
          role="tab"
          aria-selected={view === 'pantry'}
          className={view === 'pantry' ? 'on' : ''}
          onClick={() => onViewChange('pantry')}
        >
          Dolabım <span className="seg-count">{pantryProps.pantry.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === 'list'}
          className={view === 'list' ? 'on' : ''}
          onClick={() => onViewChange('list')}
        >
          Alışveriş listesi {toBuy > 0 && <span className="seg-count alert">{toBuy}</span>}
        </button>
      </div>

      {view === 'pantry' ? <PantryPanel {...pantryProps} /> : <ShoppingTab {...shoppingProps} />}
    </>
  );
}
