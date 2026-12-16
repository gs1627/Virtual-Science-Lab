import { useRef, useState } from 'react';
import { MousePointer2, Camera, BookMarked, ArrowRight, X, Sparkles } from 'lucide-react';
import { useModalFocusTrap } from '../../learning/useModalFocusTrap';
import { useTourStore } from './tourStore';

const TOUR_STEPS = [
  {
    title: '1. Start with Aim & Procedure',
    icon: BookMarked,
    accent: 'var(--accent-physics)',
    body: 'Every experiment opens with a quick Before you start brief (Aim, Requirements, Procedure) and a sticky Procedure bar above the stage that guides you step by step.',
  },
  {
    title: '2. Orbit, Zoom & Camera Shortcuts (1 / 2 / 3)',
    icon: MousePointer2,
    accent: 'var(--accent-chemistry)',
    body: 'Drag anywhere on the 3D lab bench to rotate, scroll or pinch to zoom, and press keys 1, 2, or 3 to jump straight to front, top, or side views.',
  },
  {
    title: '3. Guided or Free Explore + Notebook',
    icon: Camera,
    accent: 'var(--accent-biology)',
    body: 'Switch between Guided and Free explore anytime in the Procedure bar, log measurements in Notebook, and export reports or earn mastery badges in My Progress.',
  },
];

export default function OnboardingTourModal() {
  const tourSeen = useTourStore((s) => s.tourSeen);
  const tourOpen = useTourStore((s) => s.tourOpen);
  const markTourSeen = useTourStore((s) => s.markTourSeen);

  const [stepIdx, setStepIdx] = useState(0);
  const dialogRef = useRef(null);

  const isOpen = !tourSeen || tourOpen;
  useModalFocusTrap(isOpen, markTourSeen, dialogRef);

  if (!isOpen) return null;

  const current = TOUR_STEPS[stepIdx] || TOUR_STEPS[0];
  const Icon = current.icon;
  const isLast = stepIdx === TOUR_STEPS.length - 1;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div
        onClick={markTourSeen}
        className="fixed inset-0 bg-black/65 backdrop-blur-xs cursor-pointer"
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Aurora Science Lab Quick Tour"
        tabIndex={-1}
        className="aurora-card relative z-10 max-w-md w-full rounded-2xl p-6 space-y-5 border"
        style={{ borderColor: current.accent }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: current.accent, color: '#070B14' }}
            >
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <span
                className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1"
                style={{ color: current.accent }}
              >
                <Sparkles className="w-3 h-3" /> Quick Tour ({stepIdx + 1} / {TOUR_STEPS.length})
              </span>
              <h2 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
                {current.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={markTourSeen}
            aria-label="Skip quick tour"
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

        <p className="text-xs leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
          {current.body}
        </p>

        <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: 'var(--aurora-border)' }}>
          <button
            type="button"
            onClick={markTourSeen}
            className="px-3 py-2 min-h-[44px] rounded-xl text-xs font-semibold cursor-pointer"
            style={{ color: 'var(--aurora-text-muted)' }}
          >
            Skip Tour
          </button>

          <div className="flex items-center gap-2">
            {stepIdx > 0 && (
              <button
                type="button"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                className="px-3.5 py-2 min-h-[44px] rounded-xl border text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: 'var(--aurora-text)',
                }}
              >
                Back
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (isLast) {
                  setStepIdx(0);
                  markTourSeen();
                } else {
                  setStepIdx((i) => i + 1);
                }
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl text-xs font-bold text-slate-950 cursor-pointer"
              style={{ backgroundColor: current.accent }}
            >
              <span>{isLast ? 'Start Exploring' : 'Next'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
