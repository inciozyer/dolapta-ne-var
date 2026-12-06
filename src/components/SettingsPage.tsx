import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { ArrowLeft, Download, FileUp, ShieldCheck } from 'lucide-react';
import { todayISO } from '../stock';
import { Doodle } from './Doodle';

const PREFIX = 'dolap_';
const APP_ID = 'dolapta-ne-var';

interface Backup {
  app: string;
  version: number;
  exportedAt: string;
  data: Record<string, unknown>;
}

function collect(): Backup {
  const data: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key?.startsWith(PREFIX)) continue;
    try {
      data[key] = JSON.parse(localStorage.getItem(key) ?? 'null');
    } catch {
      /* bozuk kaydı atla */
    }
  }
  return { app: APP_ID, version: 1, exportedAt: new Date().toISOString(), data };
}

function summarize(data: Record<string, unknown>) {
  const len = (k: string) => (Array.isArray(data[k]) ? (data[k] as unknown[]).length : 0);
  const keys = (k: string) => (data[k] && typeof data[k] === 'object' ? Object.keys(data[k] as object).length : 0);
  return [
    { label: 'Kendi tarifin', value: len('dolap_user_recipes') },
    { label: 'Dolaptaki malzeme', value: len('dolap_pantry') },
    { label: 'Alışveriş listesi', value: len('dolap_shopping') },
    { label: 'Favori', value: len('dolap_favorites') },
    { label: 'Planlı gün', value: keys('dolap_plan') },
    { label: 'Not / puan', value: keys('dolap_notes') },
  ];
}

interface Props {
  assumeStaples: boolean;
  onToggleStaples: () => void;
  onBack: () => void;
  notify: (msg: string) => void;
}

export function SettingsPage({ assumeStaples, onToggleStaples, onBack, notify }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Backup | null>(null);
  const [error, setError] = useState('');
  const current = summarize(collect().data);

  const exportBackup = async () => {
    const json = JSON.stringify(collect(), null, 2);
    const fileName = `dolapta-ne-var-yedek-${todayISO()}.json`;
    const file = new File([json], fileName, { type: 'application/json' });
    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'Dolapta Ne Var? yedeği' });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      }
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    notify('Yedek dosyası indirildi');
  };

  const onFile = async (e: ChangeEvent<HTMLInputElement>) => {
    setError('');
    setPending(null);
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Partial<Backup>;
      if (parsed.app !== APP_ID || !parsed.data || typeof parsed.data !== 'object') throw new Error('format');
      const data = Object.fromEntries(Object.entries(parsed.data).filter(([k]) => k.startsWith(PREFIX)));
      setPending({ app: APP_ID, version: parsed.version ?? 1, exportedAt: parsed.exportedAt ?? '', data });
    } catch {
      setError('Bu dosya bir Dolapta Ne Var? yedeği gibi görünmüyor.');
    }
  };

  const restore = () => {
    if (!pending) return;
    // Önce mevcut verilerin bir kopyasını sakla (geri dönmek gerekirse).
    try {
      sessionStorage.setItem('dolap_restore_previous', JSON.stringify(collect()));
    } catch {
      /* yer yoksa geç */
    }
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (key?.startsWith(PREFIX)) localStorage.removeItem(key);
    }
    for (const [k, v] of Object.entries(pending.data)) localStorage.setItem(k, JSON.stringify(v));
    // Tüm ekranlar yeni verilerle açılsın
    window.location.reload();
  };

  return (
    <div className="app-shell settings">
      <header className="editor-header">
        <button type="button" className="circle-btn" onClick={onBack} aria-label="Geri">
          <ArrowLeft size={20} />
        </button>
        <h1>Ayarlar</h1>
        <span className="wizard-spacer" />
      </header>

      <main className="editor-body">
        <section className="editor-card backup-card">
          <div className="backup-head">
            <span className="tips-icon" style={{ background: 'var(--tint-mint)' }}>
              <ShieldCheck size={22} />
            </span>
            <div>
              <h2 className="section-title">Yedekle</h2>
              <p className="hint small">Tariflerin, dolabın, listelerin, planın ve notların tek bir dosyada.</p>
            </div>
          </div>
          <ul className="backup-summary">
            {current.map((c) => (
              <li key={c.label}>
                <strong>{c.value}</strong>
                <span>{c.label}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="btn-primary full-width" onClick={exportBackup}>
            <Download size={18} /> Yedeği indir / paylaş
          </button>
          <p className="hint small">Dosyayı Google Drive'a, e-postana ya da bilgisayarına kaydet. Telefon değiştirince geri yükleyebilirsin.</p>
        </section>

        <section className="editor-card">
          <div className="backup-head">
            <span className="tips-icon" style={{ background: 'var(--tint-sky)' }}>
              <FileUp size={22} />
            </span>
            <div>
              <h2 className="section-title">Geri yükle</h2>
              <p className="hint small">Daha önce aldığın bir yedek dosyasını seç.</p>
            </div>
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={onFile} />
          <button type="button" className="btn-soft full-width" onClick={() => fileRef.current?.click()}>
            <FileUp size={18} /> Yedek dosyası seç
          </button>
          {error && (
            <p className="form-errors" role="alert">
              {error}
            </p>
          )}
          {pending && (
            <div className="restore-preview">
              <p>
                <strong>Bu yedekte:</strong>
                {pending.exportedAt && ` (${new Date(pending.exportedAt).toLocaleDateString('tr-TR')} tarihli)`}
              </p>
              <ul className="backup-summary">
                {summarize(pending.data).map((c) => (
                  <li key={c.label}>
                    <strong>{c.value}</strong>
                    <span>{c.label}</span>
                  </li>
                ))}
              </ul>
              <p className="warn-text">Geri yüklersen bu cihazdaki mevcut verilerin yerine yedektekiler gelir.</p>
              <div className="wizard-actions">
                <button type="button" className="btn-secondary" onClick={() => setPending(null)}>
                  Vazgeç
                </button>
                <button type="button" className="btn-primary" onClick={restore}>
                  Yedeği yükle
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="editor-card">
          <h2 className="section-title">Tercihler</h2>
          <label className="switch-row flat">
            <input type="checkbox" checked={assumeStaples} onChange={onToggleStaples} />
            <span>Tuz, karabiber, su gibi temel malzemeler hep evde olsun</span>
          </label>
        </section>

        <div className="about">
          <Doodle name="chefHat" size={64} />
          <p>
            <strong>Dolapta Ne Var?</strong>
            <br />
            Verilerin yalnızca bu cihazda saklanır.
          </p>
        </div>
      </main>
    </div>
  );
}
