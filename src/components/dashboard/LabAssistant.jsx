import { useState } from 'react';
import { Bot, Sparkles, CheckCircle } from 'lucide-react';

const samplePrompts = [
  'Why does light reflect at the exact same angle?',
  "What is the formula for Ohm's Law?",
  'Why does pH 7 represent a neutral solution?',
  'How does temperature affect chemical reaction speed?',
];

export default function LabAssistant() {
  const [activePrompt, setActivePrompt] = useState(null);
  const [response, setResponse] = useState(null);

  const handlePromptClick = (prompt) => {
    setActivePrompt(prompt);
    if (prompt.includes('angle')) {
      setResponse(
        "Light reflects at the exact same angle according to Fermat's Principle of Least Time. The incident ray, the reflected ray, and the normal line at the point of incidence all lie in the same geometric plane, making the path length minimal."
      );
    } else if (prompt.includes('Ohm')) {
      setResponse(
        "Ohm's Law states that current (I) is directly proportional to voltage (V) and inversely proportional to resistance (R): V = I × R (or I = V / R). Double the voltage, and the current doubles!"
      );
    } else if (prompt.includes('pH 7')) {
      setResponse(
        'Pure water at 25°C auto-ionizes equally into H⁺ and OH⁻ ions: [H⁺] = 10⁻⁷ M. Since pH = -log₁₀[H⁺], this yields exactly 7.0, meaning neither acid nor alkaline ions dominate.'
      );
    } else {
      setResponse(
        'Higher temperature increases molecular kinetic energy. Molecules move faster and collide more frequently with energy exceeding the activation energy (Arrhenius equation), dramatically accelerating the reaction rate!'
      );
    }
  };

  return (
    <section className="mb-8">
      <div className="aurora-glass rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <div
              className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-xs font-semibold mb-3"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--accent-chemistry)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Dr. Nova • Virtual Lab Mentor</span>
            </div>

            <h3
              className="text-xl font-bold mb-2"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
            >
              Have questions about an experiment or formula?
            </h3>
            <p className="text-sm leading-relaxed mb-4" style={{ color: 'var(--aurora-text-muted)' }}>
              Ask your offline-ready lab mentor for instant concept breakdowns, troubleshooting hints,
              or scientific mathematical derivations.
            </p>

            <div className="flex flex-wrap gap-2">
              {samplePrompts.map((prompt) => {
                const selected = activePrompt === prompt;
                return (
                  <button
                    key={prompt}
                    onClick={() => handlePromptClick(prompt)}
                    className="text-xs px-3 py-2 min-h-[38px] rounded-lg border text-left transition-all cursor-pointer"
                    style={{
                      backgroundColor: selected ? 'var(--aurora-surface-hover)' : 'var(--aurora-pill-bg)',
                      borderColor: selected ? 'var(--accent-chemistry)' : 'var(--aurora-border)',
                      color: selected ? 'var(--aurora-text)' : 'var(--aurora-text-muted)',
                      fontWeight: selected ? 600 : 400,
                    }}
                  >
                    {prompt}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="w-full lg:w-96 rounded-xl p-4 border flex flex-col justify-between min-h-[170px]"
            style={{
              backgroundColor: 'var(--aurora-bg)',
              borderColor: 'var(--aurora-border)',
            }}
          >
            <div>
              <div
                className="flex items-center gap-2 pb-2.5 mb-2.5 border-b"
                style={{ borderColor: 'var(--aurora-border)' }}
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ backgroundColor: 'var(--accent-chemistry)', color: '#070B14' }}
                >
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>
                    Dr. Nova
                  </div>
                  <div
                    className="text-[10px] font-medium flex items-center gap-1"
                    style={{ color: 'var(--sem-success)' }}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: 'var(--sem-success)' }}
                    />
                    Online &amp; Offline Ready
                  </div>
                </div>
              </div>

              <p className="text-xs leading-relaxed" style={{ color: 'var(--aurora-text)' }}>
                {response || (
                  <span className="italic" style={{ color: 'var(--aurora-text-muted)' }}>
                    &quot;Click any of the science inquiry questions on the left or test a simulation in
                    our labs to receive contextual scientific explanations!&quot;
                  </span>
                )}
              </p>
            </div>

            {response && (
              <div
                className="mt-3 pt-2 border-t flex items-center justify-between text-[11px]"
                style={{ borderColor: 'var(--aurora-border)', color: 'var(--aurora-text-muted)' }}
              >
                <span>Verified Scientific Law</span>
                <span className="font-semibold flex items-center gap-1" style={{ color: 'var(--accent-chemistry)' }}>
                  <CheckCircle className="w-3.5 h-3.5" /> Lab Assistant
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
