import { motion } from 'framer-motion';
import { Dna, Microscope, Sparkles, Clock } from 'lucide-react';
import { useReducedMotion } from '../core3d/hooks/useReducedMotion';
import { useQuality } from '../core3d/hooks/useQuality';
import { getMotionTransition, MOTION_STAGGER } from '../core3d/motion';

const upcomingModules = [
  {
    id: 'cell-explorer',
    title: 'Plant & Animal Cell Explorer (3D)',
    difficulty: 'Beginner',
    time: '15–20 mins',
    desc: 'Cut-away 3D eukaryotic cell with interactive organelles, explode-view slider, and identification quiz.',
  },
  {
    id: 'virtual-microscope',
    title: 'Compound Virtual Microscope',
    difficulty: 'Intermediate',
    time: '20 mins',
    desc: 'Switch 4× / 10× / 40× objectives, dial coarse & fine focus, and sketch onion, cheek, and pond slides.',
  },
  {
    id: 'mitosis-stages',
    title: 'Mitosis & Cell Division Timeline',
    difficulty: 'Intermediate',
    time: '15 mins',
    desc: 'Scrub 3D chromosome choreography from prophase to telophase and master stage sequencing.',
  },
];

export default function BiologyLab() {
  const reducedMotion = useReducedMotion();
  const { isLowPower } = useQuality();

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
              style={{
                backgroundColor: 'var(--accent-biology)',
                color: '#070B14',
              }}
            >
              <Dna className="w-8 h-8" />
            </div>
            <div>
              <div
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold mb-1.5 border"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: 'var(--accent-biology)',
                }}
              >
                <Sparkles className="w-3 h-3" />
                <span>Biology Laboratory • Coming Soon</span>
              </div>
              <h1
                className="text-2xl sm:text-3xl font-extrabold tracking-tight"
                style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
              >
                Cellular Architecture, Microscopy &amp; Genetics
              </h1>
              <p className="text-sm mt-1 max-w-xl" style={{ color: 'var(--aurora-text-muted)' }}>
                Interactive 3D Biology labs are scheduled for Phase 5: explore cut-away cells, focus a
                virtual compound microscope, and trace mitosis offline.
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
              3 Planned 3D Modules
            </span>
            <span
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--accent-biology-chloroplast)',
              }}
            >
              Phase 5 Release
            </span>
          </div>
        </div>
      </motion.div>

      {/* Preview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {upcomingModules.map((mod, idx) => (
          <motion.div
            key={mod.id}
            initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={getMotionTransition('base', {
              reducedMotion,
              isLowPower,
              delay: idx * MOTION_STAGGER.default,
            })}
            className="aurora-card rounded-2xl p-6 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center border"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: 'var(--accent-biology)',
                  }}
                >
                  <Microscope className="w-5 h-5" />
                </div>
                <span
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-full border"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: 'var(--accent-biology-chloroplast)',
                  }}
                >
                  Coming Soon
                </span>
              </div>
              <h2 className="text-lg font-bold mb-2" style={{ color: 'var(--aurora-text)' }}>
                {mod.title}
              </h2>
              <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--aurora-text-muted)' }}>
                {mod.desc}
              </p>
            </div>
            <div
              className="pt-3 border-t flex items-center justify-between text-xs"
              style={{ borderColor: 'var(--aurora-border)', color: 'var(--aurora-text-muted)' }}
            >
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {mod.time}
              </span>
              <span className="font-semibold">{mod.difficulty}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
