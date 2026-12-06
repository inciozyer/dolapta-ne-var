import { useCallback, useEffect, useRef, useState } from 'react';

export interface Timer {
  id: string;
  label: string;
  total: number;
  remaining: number;
  /** Çalışıyorsa bitiş zamanı (ms); duraklatılmışsa null */
  endAt: number | null;
  done: boolean;
  /** Bir tarif adımına bağlıysa o adımın sırası */
  stepIndex?: number;
}

/**
 * Aynı anda birden çok zamanlayıcı. Zaman damgası tabanlı olduğu için
 * ekran kilitlense ya da sekme arka planda kalsa bile kaymaz.
 */
export function useTimers(onDone: (t: Timer) => void) {
  const [timers, setTimers] = useState<Timer[]>([]);
  const onDoneRef = useRef(onDone);
  useEffect(() => {
    onDoneRef.current = onDone;
  }, [onDone]);

  const anyRunning = timers.some((t) => t.endAt !== null);

  // Biten zamanlayıcıları React güncellemesinden bağımsız ve bir kez bildirmek için son durumu ref'te tut
  const timersRef = useRef(timers);
  useEffect(() => {
    timersRef.current = timers;
  }, [timers]);

  useEffect(() => {
    if (!anyRunning) return;
    const tick = () => {
      const now = Date.now();
      const finished = timersRef.current.filter((t) => t.endAt !== null && t.endAt <= now);
      setTimers((list) =>
        list.map((t) => {
          if (t.endAt === null) return t;
          const left = Math.max(0, Math.ceil((t.endAt - now) / 1000));
          if (left === 0) return { ...t, remaining: 0, endAt: null, done: true };
          return left === t.remaining ? t : { ...t, remaining: left };
        }),
      );
      if (finished.length) {
        // Aynı zamanlayıcı bir sonraki tıkta tekrar bildirilmesin
        timersRef.current = timersRef.current.map((t) => (finished.some((f) => f.id === t.id) ? { ...t, endAt: null } : t));
        finished.forEach((t) => onDoneRef.current({ ...t, remaining: 0, done: true, endAt: null }));
      }
    };
    tick();
    const id = window.setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [anyRunning]);

  /** Zamanlayıcıyı (yoksa oluşturup) başlatır. */
  const start = useCallback((id: string, label: string, total: number, stepIndex?: number) => {
    setTimers((list) => {
      const t = list.find((x) => x.id === id);
      if (!t) return [...list, { id, label, total, remaining: total, endAt: Date.now() + total * 1000, done: false, stepIndex }];
      const remaining = t.done || t.remaining === 0 ? t.total : t.remaining;
      return list.map((x) => (x.id === id ? { ...x, remaining, done: false, endAt: Date.now() + remaining * 1000 } : x));
    });
  }, []);

  const pause = useCallback((id: string) => {
    setTimers((list) => list.map((t) => (t.id === id && t.endAt !== null ? { ...t, endAt: null } : t)));
  }, []);

  const reset = useCallback((id: string) => {
    setTimers((list) => list.map((t) => (t.id === id ? { ...t, remaining: t.total, endAt: null, done: false } : t)));
  }, []);

  const addSeconds = useCallback((id: string, delta: number) => {
    setTimers((list) =>
      list.map((t) =>
        t.id === id
          ? {
              ...t,
              total: Math.max(t.total, t.remaining + delta),
              remaining: Math.max(0, t.remaining + delta),
              endAt: t.endAt === null ? null : t.endAt + delta * 1000,
              done: false,
            }
          : t,
      ),
    );
  }, []);

  const remove = useCallback((id: string) => setTimers((list) => list.filter((t) => t.id !== id)), []);

  return { timers, start, pause, reset, addSeconds, remove };
}
