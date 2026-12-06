import { useState } from 'react';
import { CalendarClock, ListPlus, Minus, Plus, Trash2 } from 'lucide-react';
import { itemIcon } from '../data/pantry';
import { addDays, daysBetween, expiryText, todayISO } from '../stock';
import type { PantryMeta } from '../types';
import { PANTRY_UNITS } from '../units';
import { Doodle } from './Doodle';
import { Sheet } from './Sheet';

interface Props {
  name: string;
  meta?: PantryMeta;
  onSave: (meta: PantryMeta) => void;
  onUsedUp: () => void;
  onRemove: () => void;
  onClose: () => void;
}

const QUICK_DAYS = [
  { label: '3 gün', days: 3 },
  { label: '1 hafta', days: 7 },
  { label: '2 hafta', days: 14 },
  { label: '1 ay', days: 30 },
];

/** Dolaptaki bir malzemenin miktarını ve son kullanma tarihini düzenle. */
export function PantryItemSheet({ name, meta, onSave, onUsedUp, onRemove, onClose }: Props) {
  const [qty, setQty] = useState(meta?.qty !== undefined ? String(meta.qty) : '');
  const [unit, setUnit] = useState(meta?.unit ?? 'adet');
  const [expires, setExpires] = useState(meta?.expires ?? '');

  const qtyNum = Number(qty.replace(',', '.'));
  const days = expires ? daysBetween(todayISO(), expires) : null;

  const step = (delta: number) => setQty(String(Math.max(0, (Number.isFinite(qtyNum) ? qtyNum : 0) + delta)));

  const save = () => {
    const m: PantryMeta = {};
    if (qty.trim() && qtyNum > 0) {
      m.qty = qtyNum;
      m.unit = unit;
    }
    if (expires) m.expires = expires;
    onSave(m);
  };

  return (
    <Sheet
      title={name}
      onClose={onClose}
      footer={
        <button type="button" className="btn-primary full-width" onClick={save}>
          Kaydet
        </button>
      }
    >
      <div className="item-sheet-hero">
        <Doodle name={itemIcon(name)} size={72} />
      </div>

      <div className="field">
        <span>Ne kadar var? (isteğe bağlı)</span>
        <div className="qty-row">
          <div className="stepper">
            <button type="button" aria-label="Azalt" onClick={() => step(-1)}>
              <Minus size={16} />
            </button>
            <input
              className="qty-input"
              type="text"
              inputMode="decimal"
              placeholder="—"
              aria-label="Miktar"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
            <button type="button" aria-label="Artır" onClick={() => step(1)}>
              <Plus size={16} />
            </button>
          </div>
          <select className="unit-select" aria-label="Birim" value={unit} onChange={(e) => setUnit(e.target.value)}>
            {PANTRY_UNITS.map((u) => (
              <option key={u}>{u}</option>
            ))}
          </select>
        </div>
        <p className="hint small">Miktar girersen pişirdikçe otomatik azalır, bitince haber veririz.</p>
      </div>

      <div className="field">
        <span>
          <CalendarClock size={14} /> Son kullanma tarihi (isteğe bağlı)
        </span>
        <input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} aria-label="Son kullanma tarihi" />
        <div className="chip-grid">
          {QUICK_DAYS.map((q) => (
            <button key={q.days} type="button" className="chip" onClick={() => setExpires(addDays(todayISO(), q.days))}>
              +{q.label}
            </button>
          ))}
          {expires && (
            <button type="button" className="chip" onClick={() => setExpires('')}>
              Tarihi kaldır
            </button>
          )}
        </div>
        {days !== null && (
          <p className={`expiry-note ${days <= 3 ? 'warn' : ''} ${days < 0 ? 'bad' : ''}`}>{expiryText(days)}</p>
        )}
      </div>

      <div className="item-sheet-actions">
        <button type="button" className="btn-soft" onClick={onUsedUp}>
          <ListPlus size={17} /> Bitti, listeye ekle
        </button>
        <button type="button" className="text-btn danger" onClick={onRemove}>
          <Trash2 size={16} /> Dolaptan çıkar
        </button>
      </div>
    </Sheet>
  );
}
