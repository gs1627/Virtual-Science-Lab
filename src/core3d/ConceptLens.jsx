import { Sparkles } from 'lucide-react';

/**
 * Shared "What's happening inside?" micro/conceptual lens card (ParticleView / WavefrontView).
 */
export default function ConceptLens({
  title = "What's happening inside?",
  accent = 'var(--accent-physics)',
  badge = 'Concept Lens',
  summary = '',
  children,
}) {
  return (
    <div className="aurora-card rounded-2xl p-4 space-y-3 border" style={{ borderColor: 'var(--aurora-border)' }}>
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
            style={{ backgroundColor: accent, color: '#070B14' }}
          >
            <Sparkles className="w-3.5 h-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>
              {title}
            </h3>
            {summary && (
              <p className="text-[11px]" style={{ color: 'var(--aurora-text-muted)' }}>
                {summary}
              </p>
            )}
          </div>
        </div>
        <span
          className="text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider"
          style={{
            backgroundColor: 'var(--aurora-pill-bg)',
            borderColor: 'var(--aurora-border)',
            color: accent,
          }}
        >
          {badge}
        </span>
      </div>
      {children}
    </div>
  );
}
