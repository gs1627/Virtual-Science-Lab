import { useState } from 'react';
import { ArrowUp, ArrowDown, Equal, CheckCircle2, XCircle, Sparkles } from 'lucide-react';

/**
 * Predict-first prompt component (Section 10.3):
 * Asks student to predict (increase / decrease / same) before revealing result & reason.
 */
export default function PredictFirstPrompt({
  question,
  correctChoice, // 'up' | 'down' | 'same'
  reason,
  options: customOptions = null,
  correctIndex = 0,
  explanation = '',
  onResult,
}) {
  const [choice, setChoice] = useState(null);

  const resolvedReason = reason || explanation;
  const resolvedCorrectId = customOptions ? `opt-${correctIndex}` : correctChoice;

  const options = customOptions
    ? customOptions.map((label, idx) => ({ id: `opt-${idx}`, label, Icon: null }))
    : [
        { id: 'up', label: 'Increases (↑)', Icon: ArrowUp },
        { id: 'down', label: 'Decreases (↓)', Icon: ArrowDown },
        { id: 'same', label: 'Stays Same (=)', Icon: Equal },
      ];

  const handleSelect = (id) => {
    setChoice(id);
    const isCorrect = id === resolvedCorrectId;
    if (onResult) onResult({ choice: id, isCorrect, question });
  };

  const isCorrect = choice === resolvedCorrectId;

  return (
    <div
      className="rounded-xl border p-3.5 space-y-2.5"
      style={{
        backgroundColor: 'var(--aurora-pill-bg)',
        borderColor: 'var(--aurora-border)',
      }}
    >
      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--accent-physics)' }}>
        <Sparkles className="w-3.5 h-3.5" />
        <span>Predict First</span>
      </div>

      <p className="text-xs font-semibold leading-snug" style={{ color: 'var(--aurora-text)' }}>
        {question}
      </p>

      <div className={customOptions ? 'space-y-1.5' : 'grid grid-cols-3 gap-2'}>
        {options.map((opt) => {
          const active = choice === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              disabled={choice !== null}
              onClick={() => handleSelect(opt.id)}
              className={`flex items-center ${
                customOptions ? 'w-full justify-start text-left px-3' : 'justify-center px-2'
              } gap-1.5 py-2 min-h-[44px] rounded-lg border text-[11px] font-bold transition-all cursor-pointer disabled:cursor-default`}
              style={{
                backgroundColor: active ? 'var(--aurora-surface-hover)' : 'var(--aurora-bg)',
                borderColor: active
                  ? isCorrect
                    ? 'var(--sem-success)'
                    : 'var(--sem-danger)'
                  : 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              {opt.Icon && <opt.Icon className="w-3.5 h-3.5 shrink-0" />}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {choice !== null && (
        <div
          className="p-2.5 rounded-lg border text-[11px] flex items-start gap-2"
          style={{
            backgroundColor: 'var(--aurora-bg)',
            borderColor: isCorrect ? 'var(--sem-success)' : 'var(--sem-danger)',
            color: 'var(--aurora-text)',
          }}
        >
          {isCorrect ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--sem-success)' }} />
          ) : (
            <XCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--sem-danger)' }} />
          )}
          <div>
            <strong style={{ color: isCorrect ? 'var(--sem-success)' : 'var(--sem-danger)' }}>
              {isCorrect ? 'Correct prediction! ' : 'Not quite — '}
            </strong>
            <span>{resolvedReason}</span>
          </div>
        </div>
      )}
    </div>
  );
}
