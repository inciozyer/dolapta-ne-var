import { useState } from 'react';
import type { FormEvent } from 'react';
import { Check, PackageCheck, Plus, Share2, Trash2 } from 'lucide-react';
import { itemIcon } from '../data/pantry';
import { useNudge } from '../hooks/useNudge';
import { formatQty } from '../units';
import type { ShoppingItem } from '../types';
import { Doodle } from './Doodle';

interface Props {
  items: ShoppingItem[];
  onAdd: (name: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onClearChecked: () => void;
  onMoveCheckedToPantry: () => void;
  onShare: () => void;
}

export function ShoppingTab({ items, onAdd, onToggle, onDelete, onClearChecked, onMoveCheckedToPantry, onShare }: Props) {
  const [input, setInput] = useState('');
  const { inputRef, nudging, nudge, clear } = useNudge();
  const checkedCount = items.filter((i) => i.checked).length;
  // Alınmamışlar üstte kalsın.
  const sorted = [...items].sort((a, b) => Number(a.checked) - Number(b.checked));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return nudge();
    onAdd(input);
    setInput('');
  };

  return (
    <>

      <form className={`search-box add ${nudging ? 'nudge' : ''}`} onSubmit={submit}>
        <input
          ref={inputRef}
          type="text"
          enterKeyHint="done"
          placeholder="Ürün ekle (ör. Süt)"
          aria-label="Alışveriş listesine ekle"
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
      {nudging && <p className="nudge-hint">Önce eklemek istediğin ürünün adını yaz.</p>}

      {items.length === 0 ? (
        <div className="empty-state">
          <Doodle name="basket" size={110} />
          <p className="empty-title">Listen bomboş</p>
          <p>Tariflerdeki eksik malzemeleri tek dokunuşla buraya ekleyebilirsin.</p>
        </div>
      ) : (
        <>
          <div className="list-head">
            <span>
              <strong>{items.length - checkedCount}</strong> ürün alınacak
              {checkedCount > 0 && <> · {checkedCount} alındı</>}
            </span>
            <button type="button" className="text-btn" onClick={onShare}>
              <Share2 size={15} /> Paylaş
            </button>
          </div>
          <ul className="shopping-list">
            {sorted.map((item) => (
              <li key={item.id} className={item.checked ? 'checked' : ''}>
                <button
                  type="button"
                  className="shop-row"
                  aria-pressed={item.checked}
                  onClick={() => onToggle(item.id)}
                >
                  <span className={`check-dot ${item.checked ? 'on' : ''}`}>
                    {item.checked && <Check size={14} strokeWidth={3} />}
                  </span>
                  <Doodle name={itemIcon(item.name)} size={30} />
                  <span className="shop-text">
                    <span className="shop-name">{item.name}</span>
                    {item.qty !== undefined && item.unit && <span className="shop-qty">{formatQty(item.qty, item.unit)}</span>}
                  </span>
                </button>
                <button
                  type="button"
                  className="del-btn"
                  aria-label={`${item.name} sil`}
                  onClick={() => onDelete(item.id)}
                >
                  <Trash2 size={17} />
                </button>
              </li>
            ))}
          </ul>

          {checkedCount > 0 && (
            <div className="shopping-actions">
              <button type="button" className="btn-success full-width" onClick={onMoveCheckedToPantry}>
                <PackageCheck size={18} /> Alınan {checkedCount} ürünü dolaba ekle
              </button>
              <button type="button" className="text-btn danger" onClick={onClearChecked}>
                Alınanları sadece sil
              </button>
            </div>
          )}
        </>
      )}
    </>
  );
}
