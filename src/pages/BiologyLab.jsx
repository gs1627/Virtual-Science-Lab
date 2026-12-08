import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Dna, Microscope, Sparkles, Clock, ArrowRight, Split } from 'lucide-react';
import { experimentsData, getSubjectCounts } from '../data/experiments';
import { useReducedMotion } from '../core3d/hooks/useReducedMotion';
import { useQuality } from '../core3d/hooks/useQuality';
import { getMotionTransition, MOTION_STAGGER } from '../core3d/motion';

const iconMap = {
  Dna,
  Microscope,
  Split,
  Sparkles,
};

export default function BiologyLab() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { isLowPower } = useQuality();
  const biologyExperiments = experimentsData.filter((e) => e.subject === 'Biology');
  const counts = getSubjectCounts();

  return (
    <div className="space-y-6 pb-10">
      {/* Biology Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={getMotionTransition('base', { reducedMotion, isLowPower })}
        className="aurora-glass relative rounded-2xl overflow-hidden p-6 sm:p-8"
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            background:
              'radial-gradient(circle at 85% 20%, var(--accent-biology) 0%, transparent 55%)',
          }}
        />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative z-10">
          <div className="flex items-center gap-5">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 shadow-md"
              style={{ backgroundColor: 'var(--accent-biology)', color: '#070B14' }}
            >
              <Dna className="w-8 h-8" />
            </div>
            <div>
              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-bold mb-1.5"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: 'var(--accent-biology)',
                }}
              >
                <Sparkles className="w-3 h-3" />
                <span>Biology Laboratory</span>
              </div>
              <h1
                className="text-2xl sm:text-3xl font-extrabold tracking-tight"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
              >
                Cellular Architecture, Microscopy &amp; Genetics
              </h1>
              <p className="text-sm mt-1 max-w-xl" style={{ color: 'var(--aurora-text-muted)' }}>
                Explore cut-away 3D plant and animal cells, focus a virtual compound microscope
                across 40×–400× magnification, and trace cellular division offline.
              </p>
            </div>
          </div>

          <div className="flex sm:flex-col gap-2 shrink-0">
            <span
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              {counts.biology} Active Modules
            </span>
            <span
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--accent-biology-chloroplast)',
              }}
            >
              Interactive 3D
            </span>
          </div>
        </div>
      </motion.div>

      {/* Biology Experiment Cards */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2
            className="text-lg font-bold"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
          >
            Biology Experiment Modules
          </h2>
          <span className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
            All modules offline-ready
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {biologyExperiments.map((exp, i) => {
            const Icon = iconMap[exp.icon] || Dna;

            return (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={getMotionTransition('base', {
                  reducedMotion,
                  isLowPower,
                  delay: i * MOTION_STAGGER.default,
                })}
                whileHover={reducedMotion || isLowPower ? undefined : { y: -4 }}
                onClick={() => navigate(`/experiment/${exp.id}`)}
                className="aurora-card group rounded-2xl p-6 transition-all duration-200 flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div
                      className="w-12 h-12 rounded-xl border flex items-center justify-center"
                      style={{
                        backgroundColor: 'var(--aurora-pill-bg)',
                        borderColor: 'var(--aurora-border)',
                        color: 'var(--accent-biology)',
                      }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                        style={{
                          backgroundColor: 'var(--aurora-pill-bg)',
                          borderColor: 'var(--aurora-border)',
                          color: 'var(--accent-biology)',
                        }}
                      >
                        {exp.subject}
                      </span>
                      <span
                        className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                        style={{
                          backgroundColor: 'var(--aurora-pill-bg)',
                          borderColor: 'var(--aurora-border)',
                          color: 'var(--aurora-text-muted)',
                        }}
                      >
                        {exp.difficulty}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--aurora-text)' }}>
                    {exp.title}
                  </h3>

                  <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--aurora-text-muted)' }}>
                    {exp.description}
                  </p>
                </div>

                <div
                  className="pt-4 border-t flex items-center justify-between"
                  style={{ borderColor: 'var(--aurora-border)' }}
                >
                  <div className="flex items-center gap-1.5 text-xs font-medium" style={{ color: 'var(--aurora-text-muted)' }}>
                    <Clock className="w-3.5 h-3.5" />
                    <span>{exp.estimatedTime}</span>
                  </div>

                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] rounded-xl text-xs font-bold transition-colors shadow-xs cursor-pointer"
                    style={{ backgroundColor: 'var(--accent-biology)', color: '#070B14' }}
                  >
                    <span>Launch Simulator</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
