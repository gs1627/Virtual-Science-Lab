import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Atom } from 'lucide-react';
import { useReducedMotion } from '../../core3d/hooks/useReducedMotion';
import { useQuality } from '../../core3d/hooks/useQuality';
import { getMotionTransition, MOTION_STAGGER } from '../../core3d/motion';
import { EXPERIMENT_ICON_MAP, getSubjectAccent } from './experimentIcons';

export default function ExperimentCard({
  experiment,
  number,
  index = 0,
  showSubject = true,
  compact = false,
}) {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { isLowPower } = useQuality();

  const Icon = EXPERIMENT_ICON_MAP[experiment.icon] || Atom;
  const accent = getSubjectAccent(experiment.subject);
  const displayNumber = number ?? index + 1;
  const topics = Array.isArray(experiment.topics) ? experiment.topics.slice(0, 3) : [];

  const openExperiment = () => navigate(`/experiment/${experiment.id}`);

  return (
    <motion.article
      id={`exp-${experiment.id}`}
      initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={getMotionTransition('base', {
        reducedMotion,
        isLowPower,
        delay: Math.min(index, 6) * MOTION_STAGGER.tight,
      })}
      whileHover={reducedMotion || isLowPower ? undefined : { y: -4 }}
      className="aurora-card group rounded-2xl transition-all duration-200 flex flex-col justify-between overflow-hidden"
    >
      <div>
        <div className="h-1 w-full" style={{ backgroundColor: accent }} />

        <div className={compact ? 'p-5 pb-3.5' : 'p-6 pb-4'}>
          <div className="flex items-center justify-between gap-2 mb-3.5">
            <div className="flex items-center gap-2.5">
              <div
                className="w-10 h-10 rounded-xl border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: accent,
                }}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span
                className="text-xs font-extrabold px-2.5 py-0.5 rounded-lg border"
                style={{
                  fontFamily: 'var(--font-mono)',
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: accent,
                }}
              >
                #{displayNumber}
              </span>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap justify-end">
              {showSubject && (
                <span
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: accent,
                  }}
                >
                  {experiment.subject}
                </span>
              )}
              <span
                className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: 'var(--aurora-text-muted)',
                }}
              >
                {experiment.difficulty}
              </span>
            </div>
          </div>

          <h3
            className={`${compact ? 'text-base' : 'text-lg'} font-bold mb-2 leading-snug`}
            style={{ color: 'var(--aurora-text)' }}
          >
            {experiment.title}
          </h3>

          <p
            className={`${compact ? 'text-xs' : 'text-sm'} leading-relaxed mb-3`}
            style={{ color: 'var(--aurora-text-muted)' }}
          >
            {experiment.learningOutcome || experiment.description}
          </p>

          {topics.length > 0 && (
            <div className="flex flex-wrap gap-1.5" aria-label="Experiment topics">
              {topics.map((topic) => (
                <span
                  key={topic}
                  className="text-[11px] font-medium px-2 py-0.5 rounded-md border"
                  style={{
                    backgroundColor: 'var(--aurora-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: 'var(--aurora-text-muted)',
                  }}
                >
                  {topic}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div
        className={`${compact ? 'px-5 py-3.5' : 'px-6 py-4'} border-t flex items-center justify-between gap-2`}
        style={{
          backgroundColor: 'var(--aurora-pill-bg)',
          borderColor: 'var(--aurora-border)',
        }}
      >
        <div
          className="flex items-center gap-1.5 text-xs font-medium"
          style={{ color: 'var(--aurora-text-muted)' }}
        >
          <Clock className="w-3.5 h-3.5" />
          <span>{experiment.estimatedTime}</span>
        </div>

        <button
          type="button"
          onClick={openExperiment}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-bold transition-transform cursor-pointer shadow-xs"
          style={{ backgroundColor: accent, color: 'var(--aurora-on-accent)' }}
        >
          <span>Start experiment</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>
    </motion.article>
  );
}
