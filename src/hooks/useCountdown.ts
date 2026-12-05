import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Zaman damgası tabanlı geri sayım: sekme arka plana alınsa ya da
 * telefon ekranı kilitlense bile süre kaymaz.
 */
export function useCountdown(initialSeconds: number, onDone?: () => void) {
  const [remaining, setRemaining] = useState(initialSeconds);
  const [endAt, setEndAt] = useState<number | null>(null);
  const onDoneRef = useRef(onDone);

  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  useEffect(() => {
    if (endAt === null) return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setEndAt(null);
        onDoneRef.current?.();
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [endAt]);

  const start = useCallback(() => {
    if (remaining > 0) setEndAt(Date.now() + remaining * 1000);
  }, [remaining]);

  const pause = useCallback(() => setEndAt(null), []);

  const reset = useCallback((seconds: number) => {
    setEndAt(null);
    setRemaining(seconds);
  }, []);

  const addSeconds = useCallback((delta: number) => {
    setRemaining((r) => Math.max(0, r + delta));
    setEndAt((e) => (e === null ? null : e + delta * 1000));
  }, []);

  return { remaining, running: endAt !== null, start, pause, reset, addSeconds };
}
