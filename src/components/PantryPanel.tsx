import { useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { ListPlus, Plus, Wand2, X } from 'lucide-react';
import { PANTRY_CATEGORIES } from '../data/recipes';
import { CATEGORY_META, itemIcon } from '../data/pantry';
import { capitalize, normalize } from '../utils';
import { daysBetween, expiryText, todayISO } from '../stock';
import { formatQty } from '../units';
import type { PantryMeta } from '../types';
import { useNudge } from '../hooks/useNudge';
import { Doodle } from './Doodle';

interface Props {
  pantry: string[];
  meta: Record<string, PantryMeta>;
  assumeStaples: boolean;
  onEdit: (name: string) => void;
  onAdd: (name: string) => void;
  onRemove: (name: string) => void;
  onUsedUp: (name: string) => void;
  onToggleStaples: () => void;
  onOpenWizard: () => void;
}

const KNOWN = PANTRY_CATEGORIES.flatMap((c) => c.items);
const KNOWN_BY_KEY = new Map(KNOWN.map((i) => [normalize(i), i]));
const CATEGORY_OF = new Map(PANTRY_CATEGORIES.flatMap((c) => c.items.map((i) => [normalize(i), c.title] as const)));

/** Evdeki malzemeler: kategorilere göre listele, ekle, sil, "bitti" de. */
export function PantryPanel({ pantry, meta, assumeStaples, onEdit, onAdd, onRemove, onUsedUp, onToggleStaples, onOpenWizard }: Props) {
  const [input, setInput] = useState('');
  const { inputRef, nudging, nudge, clear } = useNudge();

  const groups = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const item of pantry) {
      const cat = CATEGORY_OF.get(normalize(item)) ?? 'Eklediklerim';
      map.set(cat, [...(map.get(cat) ?? []), item]);
    }
    const order = [...PANTRY_CATEGORIES.map((c) => c.title), 'Eklediklerim'];
    return order
      .filter((t) => map.has(t))
      .map((t) => ({ title: t, items: map.get(t)!.sort((a, b) => a.localeCompare(b, 'tr')) }));
  }, [pantry]);

  const today = todayISO();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const raw = input.trim();
    if (!raw) return nudge();
    onAdd(KNOWN_BY_KEY.get(normalize(raw)) ?? capitalize(raw));
    setInput('');
  };

  return (
    <>
      <form className={`search-box add ${nudging ? 'nudge' : ''}`} onSubmit={submit}>
        <datalist id="pantry-known">
          {KNOWN.filter((k) => !pantry.some((p) => normalize(p) === normalize(k))).map((k) => (
            <option key={k} value={k} />
          ))}
        </datalist>
        <input
          ref={inputRef}
          type="text"
          list="pantry-known"
          enterKeyHint="done"
          placeholder="Malzeme ekle (ör. Domates)"
          aria-label="Dolaba malzeme ekle"
          value={input}
          onChange={(e) => {
            setInput(e.target.value);
            clear();
          }}
        />
        <button type="submit" className="add-btn" aria-label="Ekle">
          <Plus size={20} />
        </button>
      </form>
      {nudging && <p className="nudge-hint">Önce eklemek istediğin malzemenin adını yaz.</p>}

      {pantry.length === 0 ? (
        <div className="empty-state">
          <Doodle name="basket" size={110} />
          <p className="empty-title">Dolabın boş görünüyor</p>
          <p>Yukarıdan tek tek ekleyebilir ya da adım adım seçebilirsin.</p>
          <button type="button" className="btn-primary" onClick={onOpenWizard}>
            <Wand2 size={18} /> Malzemeleri adım adım seç
          </button>
        </div>
      ) : (
        <>
          {groups.map((g) => {
            const catMeta = CATEGORY_META[g.title];
            return (
              <section key={g.title} className="pantry-group">
                <h3 className="pantry-group-title">
                  <span className="pantry-group-icon" style={{ background: catMeta?.tint ?? 'var(--tint-peach)' }}>
                    <Doodle name={catMeta?.icon ?? 'basket'} size={24} />
                  </span>
                  {g.title}
                  <small>{g.items.length}</small>
                </h3>
                <ul className="pantry-items">
                  {g.items.map((item) => {
                    const m = meta[normalize(item)];
                    const days = m?.expires ? daysBetween(today, m.expires) : null;
                    return (
                    <li key={item} className={days !== null && days <= 3 ? (days < 0 ? 'expired' : 'expiring') : ''}>
                      <button type="button" className="pantry-item-main" onClick={() => onEdit(item)} aria-label={`${item} ayrıntılarını düzenle`}>
                        <Doodle name={itemIcon(item)} size={32} />
                        <span className="pantry-item-text">
                          <span className="pantry-item-name">{item}</span>
                          <span className="pantry-item-sub">
                            {m?.qty !== undefined && m.unit ? formatQty(m.qty, m.unit) : 'Miktar ekle'}
                            {days !== null && (
                              <span className={`exp-badge ${days <= 3 ? 'warn' : ''} ${days < 0 ? 'bad' : ''}`}>{expiryText(days)}</span>
                            )}
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        className="used-btn"
                        onClick={() => onUsedUp(item)}
                        aria-label={`${item} bitti, alışveriş listesine ekle`}
                      >
                        <ListPlus size={15} /> Bitti
                      </button>
                      <button type="button" className="del-btn" onClick={() => onRemove(item)} aria-label={`${item} dolaptan çıkar`}>
                        <X size={17} />
                      </button>
                    </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}

          <button type="button" className="btn-soft full-width" onClick={onOpenWizard}>
            <Wand2 size={18} /> Adım adım düzenle
          </button>
        </>
      )}

      <label className="switch-row">
        <input type="checkbox" checked={assumeStaples} onChange={onToggleStaples} />
        <span>Tuz, karabiber, su gibi temel malzemeler hep evde olsun</span>
      </label>
    </>
  );
}
