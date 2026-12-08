import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Beaker,
  Search,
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
import { experimentsData, getSubjectCounts } from '../data/experiments';
import { useReducedMotion } from '../core3d/hooks/useReducedMotion';
import { useQuality } from '../core3d/hooks/useQuality';
import { getMotionTransition, MOTION_STAGGER } from '../core3d/motion';

const iconMap = {
  Sun,
  Zap,
  Clock,
  Compass,
  FlaskConical,
  Gauge,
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

export default function MyExperiments() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const reducedMotion = useReducedMotion();
  const { isLowPower } = useQuality();
  const counts = getSubjectCounts();

  const filters = counts.biology > 0 ? ['All', 'Physics', 'Chemistry', 'Biology'] : ['All', 'Physics', 'Chemistry'];

  const filtered = experimentsData.filter((exp) => {
    const matchSubject = filter === 'All' || exp.subject === filter;
    const matchSearch =
      search.trim() === '' ||
      exp.title.toLowerCase().includes(search.toLowerCase()) ||
      exp.description.toLowerCase().includes(search.toLowerCase());
    return matchSubject && matchSearch;
  });

  return (
    <div className="space-y-6 pb-10">
      {/* Page Title */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b"
        style={{ borderColor: 'var(--aurora-border)' }}
      >
        <div>
          <h1
            className="text-2xl font-extrabold tracking-tight"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
          >
            All Experiments Catalog
          </h1>
          <p className="text-sm" style={{ color: 'var(--aurora-text-muted)' }}>
            Browse, filter, and launch {counts.totalListed} interactive Physics &amp; Chemistry simulations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="text-xs font-semibold px-3 py-1.5 rounded-lg border"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--accent-physics)',
            }}
          >
            {counts.totalListed} Listed Modules
          </span>
        </div>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1 relative">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: 'var(--aurora-text-muted)' }}
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search experiments by name, topic, or concept..."
            className="w-full pl-10 pr-4 py-2.5 min-h-[44px] rounded-xl border text-sm outline-none transition-all"
            style={{
              backgroundColor: 'var(--aurora-input-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text)',
            }}
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {filters.map((f) => {
            const active = filter === f;
            return (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className="px-4 py-2 min-h-[44px] rounded-xl text-xs font-bold transition-all cursor-pointer border"
                style={{
                  backgroundColor: active ? 'var(--accent-physics)' : 'var(--aurora-pill-bg)',
                  borderColor: active ? 'var(--accent-physics)' : 'var(--aurora-border)',
                  color: active ? '#070B14' : 'var(--aurora-text)',
                }}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {/* Experiments Grid */}
      {filtered.length === 0 ? (
        <div className="aurora-card rounded-2xl p-12 text-center">
          <Beaker className="w-12 h-12 mx-auto mb-3" style={{ color: 'var(--aurora-text-muted)' }} />
          <h3 className="text-base font-bold mb-1" style={{ color: 'var(--aurora-text)' }}>
            No experiments found
          </h3>
          <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
            Try modifying your search or filter keywords.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((exp, i) => {
            const Icon = iconMap[exp.icon] || Atom;
            const accent = getSubjectAccent(exp.subject);

            return (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, y: reducedMotion || isLowPower ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={getMotionTransition('base', {
                  reducedMotion,
                  isLowPower,
                  delay: Math.min(i, 6) * MOTION_STAGGER.tight,
                })}
                whileHover={reducedMotion || isLowPower ? undefined : { y: -4 }}
                onClick={() => navigate(`/experiment/${exp.id}`)}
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
                          {exp.subject}
                        </span>
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full border"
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

                    <h3
                      className="text-base font-bold mb-1.5 line-clamp-1"
                      style={{ color: 'var(--aurora-text)' }}
                    >
                      {exp.title}
                    </h3>

                    <p
                      className="text-xs leading-relaxed line-clamp-2 min-h-[32px]"
                      style={{ color: 'var(--aurora-text-muted)' }}
                    >
                      {exp.description}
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
                    <span>{exp.estimatedTime}</span>
                  </div>

                  <span className="text-xs font-bold flex items-center gap-1" style={{ color: accent }}>
                    <span>Launch</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
