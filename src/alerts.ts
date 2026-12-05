let audioCtx: AudioContext | null = null;

/** Kullanıcı bir butona bastığında çağrılmalı; tarayıcılar sesi ancak böyle açar. */
export function primeAudio() {
  try {
    audioCtx ??= new AudioContext();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
  } catch {
    /* ses desteklenmiyor */
  }
}

/** Zamanlayıcı bitince: üç kısa bip + titreşim + (izin varsa) bildirim. */
export function timerFinishedAlert(body: string) {
  if (audioCtx) {
    const now = audioCtx.currentTime;
    for (let i = 0; i < 3; i++) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, now + i * 0.4);
      gain.gain.exponentialRampToValueAtTime(0.3, now + i * 0.4 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.4 + 0.3);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now + i * 0.4);
      osc.stop(now + i * 0.4 + 0.32);
    }
  }
  navigator.vibrate?.([300, 150, 300, 150, 300]);
  if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
    try {
      new Notification('⏰ Süre doldu!', { body, icon: '/icon.svg' });
    } catch {
      /* Android Chrome'da yalnızca service worker bildirimi gösterebilir */
      void navigator.serviceWorker?.ready.then((reg) =>
        reg.showNotification('⏰ Süre doldu!', { body, icon: '/icon.svg' }),
      );
    }
  }
}

export function requestNotificationPermission() {
  if ('Notification' in window && Notification.permission === 'default') {
    void Notification.requestPermission();
  }
}
