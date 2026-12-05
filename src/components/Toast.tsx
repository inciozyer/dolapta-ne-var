import { useEffect } from 'react';
import type { ToastData } from '../types';

interface Props {
  toast: ToastData | null;
  onClose: () => void;
}

export function Toast({ toast, onClose }: Props) {
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(onClose, toast.onAction ? 5000 : 2600);
    return () => window.clearTimeout(id);
  }, [toast, onClose]);

  return (
    <div className="toast-region" role="status" aria-live="polite">
      {toast && (
        <div className="toast" key={toast.id}>
          <span>{toast.message}</span>
          {toast.onAction && (
            <button
              type="button"
              onClick={() => {
                toast.onAction?.();
                onClose();
              }}
            >
              {toast.actionLabel ?? 'Geri al'}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
