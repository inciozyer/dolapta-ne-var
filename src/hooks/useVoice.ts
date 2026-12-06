import { useCallback, useEffect, useRef, useState } from 'react';

/* Tarayıcının konuşma tanıma API'si standart tiplerde yok; ihtiyacımız kadarını tanımlıyoruz. */
interface RecognitionResultEvent {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: RecognitionResultEvent) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type RecognitionCtor = new () => Recognition;

const getRecognition = (): RecognitionCtor | undefined => {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
export const canListen = typeof window !== 'undefined' && !!getRecognition();

let trVoice: SpeechSynthesisVoice | null | undefined;
const pickVoice = () => {
  if (trVoice !== undefined && trVoice !== null) return trVoice;
  trVoice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('tr')) ?? null;
  return trVoice;
};

/** Metni Türkçe sesli okur (öncekini keser). */
export function speak(text: string) {
  if (!canSpeak) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'tr-TR';
  u.rate = 0.95;
  const v = pickVoice();
  if (v) u.voice = v;
  speechSynthesis.speak(u);
}

/**
 * Sesli komut dinleme. `active` iken mikrofonu açık tutar (tarayıcı sessizlikte
 * kapatırsa yeniden başlatır) ve her tamamlanmış cümleyi `onCommand`'a verir.
 */
export function useVoiceCommands(active: boolean, onCommand: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cbRef = useRef(onCommand);
  useEffect(() => {
    cbRef.current = onCommand;
  }, [onCommand]);

  useEffect(() => {
    const Ctor = getRecognition();
    if (!active || !Ctor) return;
    let stopped = false;
    const rec = new Ctor();
    rec.lang = 'tr-TR';
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) cbRef.current(r[0].transcript);
      }
    };
    rec.onerror = (e) => {
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        stopped = true;
        setError('Mikrofon izni verilmedi');
      }
    };
    rec.onend = () => {
      setListening(false);
      if (!stopped) {
        try {
          rec.start();
          setListening(true);
        } catch {
          /* zaten çalışıyor */
        }
      }
    };
    try {
      rec.start();
      setListening(true);
      setError(null);
    } catch {
      setError('Sesli komut başlatılamadı');
    }
    return () => {
      stopped = true;
      rec.onend = null;
      rec.abort();
      setListening(false);
    };
  }, [active]);

  const stopSpeaking = useCallback(() => canSpeak && speechSynthesis.cancel(), []);
  return { listening, error, stopSpeaking };
}
