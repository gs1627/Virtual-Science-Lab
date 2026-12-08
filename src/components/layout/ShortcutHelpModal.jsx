import { useEffect, useRef } from 'react';
import { Keyboard, X } from 'lucide-react';
import { useModalFocusTrap } from '../../learning/useModalFocusTrap';

const SHORTCUTS = [
  { keys: '1 / 2 / 3', desc: 'Switch 3D camera presets (Student, Overhead, Bench/Detail)' },
  { keys: 'Shift + Drag', desc: 'Snap Reflection laser angle in clean 5° increments' },
  { keys: '?', desc: 'Open or close this Keyboard Shortcuts overlay' },
  { keys: 'Esc', desc: 'Close the active modal, glossary, notebook, or tour dialog' },
  { keys: 'Tab / Shift + Tab', desc: 'Move keyboard focus through interactive lab controls' },
];

export default function ShortcutHelpModal({ isOpen, onToggle, onClose }) {
  const dialogRef = useRef(null);
  useModalFocusTrap(isOpen, onClose, dialogRef);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        onToggle?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggle]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
      <div onClick={onClose} className="fixed inset-0 bg-black/65 backdrop-blur-xs cursor-pointer" />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Keyboard Shortcuts Help"
        tabIndex={-1}
        className="aurora-card relative z-10 max-w-md w-full rounded-2xl p-6 space-y-4 border"
        style={{ borderColor: 'var(--accent-physics)' }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
            >
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
                Keyboard Shortcuts
              </h2>
              <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                Press <kbd className="font-mono font-bold">?</kbd> anytime to toggle
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close keyboard shortcuts"
            className="w-11 h-11 rounded-xl flex items-center justify-center border cursor-pointer"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text-muted)',
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-2">
          {SHORTCUTS.map((s) => (
            <div
              key={s.keys}
              className="p-3 rounded-xl border flex items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
              }}
            >
              <span className="text-xs" style={{ color: 'var(--aurora-text)' }}>
                {s.desc}
              </span>
              <kbd
                className="px-2 py-1 rounded-lg border text-[11px] font-bold shrink-0"
                style={{
                  fontFamily: 'var(--font-mono)',
                  backgroundColor: 'var(--aurora-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: 'var(--accent-physics)',
                }}
              >
                {s.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
