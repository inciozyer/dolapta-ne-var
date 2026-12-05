import { useRef, useState } from 'react';

/** Boş form gönderilince kutuyu salla, imleci içine koy ve kısa bir ipucu göster. */
export function useNudge() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [nudging, setNudging] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const nudge = () => {
    inputRef.current?.focus();
    setNudging(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNudging(false), 1800);
  };

  return { inputRef, nudging, nudge, clear: () => setNudging(false) };
}
