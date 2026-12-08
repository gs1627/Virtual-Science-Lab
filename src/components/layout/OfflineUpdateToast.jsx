import { RefreshCw, X } from 'lucide-react';
import { usePwaStore } from '../../app/pwa/pwaState';

export default function OfflineUpdateToast() {
  const needRefresh = usePwaStore((s) => s.needRefresh);
  const dismissedUpdate = usePwaStore((s) => s.dismissedUpdate);
  const updateFn = usePwaStore((s) => s.updateFn);
  const dismissUpdate = usePwaStore((s) => s.dismissUpdate);

  if (!needRefresh || dismissedUpdate) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[90] aurora-card rounded-2xl p-3.5 max-w-sm shadow-2xl flex items-center gap-3 border"
      style={{ borderColor: 'var(--accent-chemistry)' }}
    >
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>
          New version ready, reload
        </p>
        <p className="text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
          Apply the latest cached offline lab modules.
        </p>
      </div>
      <button
        type="button"
        onClick={() => updateFn?.()}
        className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs font-bold text-slate-950 cursor-pointer shrink-0"
        style={{ backgroundColor: 'var(--accent-chemistry)' }}
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>Reload</span>
      </button>
      <button
        type="button"
        onClick={dismissUpdate}
        aria-label="Dismiss update notification"
        className="w-11 h-11 rounded-xl flex items-center justify-center border cursor-pointer shrink-0"
        style={{
          backgroundColor: 'var(--aurora-pill-bg)',
          borderColor: 'var(--aurora-border)',
          color: 'var(--aurora-text-muted)',
        }}
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
