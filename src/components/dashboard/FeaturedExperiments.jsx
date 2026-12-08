import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap,
  Clock,
  Sun,
  FlaskConical,
  Atom,
  Gauge,
  Compass,
  Filter,
  Sparkles,
  Dna,
  Target,
  Microscope,
  Split,
  ArrowRight,
} from 'lucide-react';
import { experimentsData, getSubjectCounts } from '../../data/experiments';
import { useReducedMotion } from '../../core3d/hooks/useReducedMotion';
import { useQuality } from '../../core3d/hooks/useQuality';
import { getMotionTransition, MOTION_STAGGER } from '../../core3d/motion';

const iconMap = {
  Zap,
  Clock,
  Sun,
  FlaskConical,
  Atom,
  Gauge,
  Compass,
  Filter,
  Sparkles,
  Dna,
  Target,
  Microscope,
  Split,
};

function getSubjectAccent(subject) {
  if (subject === 'Physics') return 'var(--accent-physics)';
  if (subject === 'Chemistry') return 'var(--accent-chemistry)';
  return 'var(--accent-biology)';
}

export default function FeaturedExperiments({ searchQuery = '' }) {
  const navigate = useNavigate();
  const reducedMotion = useReducedMotion();
  const { isLowPower } = useQuality();
  const counts = getSubjectCounts();

  const filteredExperiments = searchQuery.trim()
    ? experimentsData.filter(
        (exp) =>
          exp.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          exp.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
          exp.description.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : experimentsData;

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2
            className="text-lg font-bold"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
          >
            {searchQuery ? `Search Results (${filteredExperiments.length})` : 'Interactive Experiment Modules'}
          </h2>
          <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
            {searchQuery
              ? `Experiments matching "${searchQuery}"`
              : `Choose from ${counts.totalListed} hands-on simulated science experiments`}
          </p>
        </div>

        {!searchQuery && (
          <button
            onClick={() => navigate('/experiments')}
            className="text-xs font-bold flex items-center gap-1 cursor-pointer min-h-[36px] px-2"
            style={{ color: 'var(--accent-physics)' }}
          >
            <span>View All ({counts.totalListed})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {filteredExperiments.length === 0 ? (
        <div className="aurora-card text-center py-12 rounded-2xl">
          <p className="text-sm" style={{ color: 'var(--aurora-text-muted)' }}>
            No experiments found for &quot;{searchQuery}&quot;
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredExperiments.map((experiment, index) => {
            const Icon = iconMap[experiment.icon] || Atom;
            const accent = getSubjectAccent(experiment.subject);

            return (
              <motion.div
                key={experiment.id}
                initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={getMotionTransition('base', {
                  reducedMotion,
                  isLowPower,
                  delay: Math.min(index, 6) * MOTION_STAGGER.tight,
                })}
                whileHover={reducedMotion || isLowPower ? undefined : { y: -4 }}
                onClick={() => navigate(`/experiment/${experiment.id}`)}
                className="aurora-card group rounded-2xl transition-all duration-200 flex flex-col justify-between overflow-hidden cursor-pointer"
              >
                <div>
                  <div className="h-1 w-full" style={{ backgroundColor: accent }} />

                  <div className="p-5 pb-3">
                    <div className="flex items-center justify-between mb-3 gap-2">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center border"
                        style={{
                          backgroundColor: 'var(--aurora-pill-bg)',
                          borderColor: 'var(--aurora-border)',
                          color: accent,
                        }}
                      >
                        <Icon className="w-5 h-5" />
                      </div>

                      <div className="flex items-center gap-1.5 flex-wrap justify-end">
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
                          style={{
                            backgroundColor: 'var(--aurora-pill-bg)',
                            borderColor: 'var(--aurora-border)',
                            color: accent,
                          }}
                        >
                          {experiment.subject}
                        </span>
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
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
                      className="text-base font-bold mb-1.5 line-clamp-1"
                      style={{ color: 'var(--aurora-text)' }}
                    >
                      {experiment.title}
                    </h3>

                    <p
                      className="text-xs leading-relaxed line-clamp-2 min-h-[32px]"
                      style={{ color: 'var(--aurora-text-muted)' }}
                    >
                      {experiment.description}
                    </p>
                  </div>
                </div>

                <div
                  className="px-5 py-3.5 border-t flex items-center justify-between"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                  }}
                >
                  <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                    <Clock className="w-3.5 h-3.5" />
                    <span>{experiment.estimatedTime}</span>
                  </div>

                  <span className="text-xs font-bold flex items-center gap-1" style={{ color: accent }}>
                    <span>Start</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
