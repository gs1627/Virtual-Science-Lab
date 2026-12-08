import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Atom, FlaskConical, Dna, ArrowRight, Orbit, Droplets, Microscope } from 'lucide-react';
import { getSubjectCounts } from '../../data/experiments';
import { useReducedMotion } from '../../core3d/hooks/useReducedMotion';
import { useQuality } from '../../core3d/hooks/useQuality';
import { getMotionTransition, MOTION_STAGGER } from '../../core3d/motion';

const counts = getSubjectCounts();

const subjects = [
  {
    title: 'Physics Lab',
    path: '/physics',
    description:
      'Explore motion, electricity, optical reflection, refraction, and the harmonic laws of nature.',
    experimentsCount: `${counts.physics} Active Modules`,
    badge: 'Optics & Mechanics',
    Icon: Atom,
    accent: 'var(--accent-physics)',
    DecoIcon: Orbit,
  },
  {
    title: 'Chemistry Lab',
    path: '/chemistry',
    description:
      'Investigate acids & bases, reaction kinetics, mixture separation, and physical versus chemical changes.',
    experimentsCount: `${counts.chemistry} Active Modules`,
    badge: 'Reactions & Analysis',
    Icon: FlaskConical,
    accent: 'var(--accent-chemistry)',
    DecoIcon: Droplets,
  },
  {
    title: 'Biology Lab',
    path: '/biology',
    description:
      'Explore cut-away 3D cells, compound microscopy slides, and mitosis division stages.',
    experimentsCount: counts.biology > 0 ? `${counts.biology} Active Modules` : 'Coming in Phase 5',
    badge: 'Cells & Microscopy',
    Icon: Dna,
    accent: 'var(--accent-biology)',
    DecoIcon: Microscope,
  },
];

export default function SubjectCards() {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { isLowPower } = useQuality();

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2
            className="text-lg font-bold"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
          >
            Explore Laboratory Disciplines
          </h2>
          <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
            Select a discipline to start your hands-on simulations
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {subjects.map((subject, index) => {
          const { Icon, DecoIcon, accent } = subject;
          return (
            <motion.div
              key={subject.title}
              initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={getMotionTransition('base', {
                reducedMotion,
                isLowPower,
                delay: index * MOTION_STAGGER.default,
              })}
              whileHover={reducedMotion || isLowPower ? undefined : { y: -4 }}
              onClick={() => navigate(subject.path)}
              className="aurora-glass relative rounded-2xl p-6 border transition-all duration-200 cursor-pointer overflow-hidden group"
            >
              <DecoIcon
                className="absolute -right-4 -bottom-4 w-28 h-28 opacity-[0.07] pointer-events-none"
                style={{ color: accent }}
              />

              <div className="relative z-10 flex flex-col justify-between h-full">
                <div>
                  <div className="flex items-center justify-between mb-4 gap-2">
                    <div
                      className="w-12 h-12 rounded-xl flex items-center justify-center shadow-xs"
                      style={{ backgroundColor: accent, color: '#070B14' }}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span
                      className="text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-[0.06em] border"
                      style={{
                        backgroundColor: 'var(--aurora-pill-bg)',
                        borderColor: 'var(--aurora-border)',
                        color: accent,
                      }}
                    >
                      {subject.badge}
                    </span>
                  </div>

                  <h3
                    className="text-xl font-bold mb-2"
                    style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
                  >
                    {subject.title}
                  </h3>

                  <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--aurora-text-muted)' }}>
                    {subject.description}
                  </p>
                </div>

                <div
                  className="pt-4 border-t flex items-center justify-between"
                  style={{ borderColor: 'var(--aurora-border)' }}
                >
                  <span className="text-xs font-semibold" style={{ color: 'var(--aurora-text-muted)' }}>
                    {subject.experimentsCount}
                  </span>

                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-2 min-h-[36px] rounded-lg"
                    style={{ backgroundColor: accent, color: '#070B14' }}
                  >
                    <span>Enter Lab</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
