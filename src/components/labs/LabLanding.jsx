import { motion } from 'framer-motion';
import { Atom } from 'lucide-react';
import { experimentsData } from '../../data/experiments';
import { useReducedMotion } from '../../core3d/hooks/useReducedMotion';
import { useQuality } from '../../core3d/hooks/useQuality';
import { getMotionTransition } from '../../core3d/motion';
import ExperimentCard from './ExperimentCard';
import { EXPERIMENT_ICON_MAP, getSubjectAccent } from './experimentIcons';

export default function LabLanding({ subject, title, subtitle, iconName }) {
  const reducedMotion = useReducedMotion();
  const { isLowPower } = useQuality();

  const labExperiments = experimentsData.filter((e) => e.subject === subject);
  const accent = getSubjectAccent(subject);
  const HeroIcon = EXPERIMENT_ICON_MAP[iconName] || Atom;
  const experimentCountLabel = `${labExperiments.length} ${
    labExperiments.length === 1 ? 'experiment' : 'experiments'
  }`;

  const handleJumpToExperiment = (expId) => {
    const el = document.getElementById(`exp-${expId}`);
    if (!el) return;
    el.scrollIntoView({
      behavior: reducedMotion || isLowPower ? 'auto' : 'smooth',
      block: 'center',
    });
    const startBtn = el.querySelector('button');
    if (startBtn) startBtn.focus({ preventScroll: true });
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Lab Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={getMotionTransition('base', { reducedMotion, isLowPower })}
        className="aurora-glass relative rounded-2xl overflow-hidden p-6 sm:p-8"
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-20"
          style={{
            background: `radial-gradient(circle at 85% 20%, ${accent} 0%, transparent 55%)`,
          }}
        />
        <div className="relative z-10 space-y-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 sm:gap-5">
              <div
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-md"
                style={{ backgroundColor: accent, color: 'var(--aurora-on-accent)' }}
              >
                <HeroIcon className="w-7 h-7 sm:w-8 sm:h-8" />
              </div>
              <div>
                <h1
                  className="text-2xl sm:text-3xl font-extrabold tracking-tight"
                  style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
                >
                  {title}
                </h1>
                <p className="text-sm mt-1 max-w-2xl" style={{ color: 'var(--aurora-text-muted)' }}>
                  {subtitle}
                </p>
              </div>
            </div>

            <span
              className="text-xs font-bold px-3 py-1.5 rounded-lg border shrink-0"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: accent,
              }}
            >
              {experimentCountLabel}
            </span>
          </div>

          {/* In this lab row */}
          <div
            className="pt-4 border-t flex flex-wrap items-center gap-2"
            style={{ borderColor: 'var(--aurora-border)' }}
          >
            <span
              className="text-xs font-bold mr-1"
              style={{ color: 'var(--aurora-text-muted)' }}
            >
              In this lab:
            </span>
            {labExperiments.map((exp, idx) => (
              <button
                key={exp.id}
                type="button"
                onClick={() => handleJumpToExperiment(exp.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] rounded-full border text-xs font-semibold transition-colors cursor-pointer hover:opacity-90"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: 'var(--aurora-text)',
                }}
              >
                <span style={{ color: accent, fontFamily: 'var(--font-mono)' }}>{idx + 1}.</span>
                <span>{exp.title}</span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Experiment Cards Grid */}
      <section aria-label={`${title} experiments`}>
        <div className="flex items-center justify-between mb-4">
          <h2
            className="text-lg font-bold"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
          >
            Experiments ({labExperiments.length})
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {labExperiments.map((exp, i) => (
            <ExperimentCard
              key={exp.id}
              experiment={exp}
              number={i + 1}
              index={i}
              showSubject={false}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
