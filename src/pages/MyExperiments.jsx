import { useState } from 'react';
import { Beaker, Search } from 'lucide-react';
import { experimentsData, getSubjectCounts } from '../data/experiments';
import ExperimentCard from '../components/labs/ExperimentCard';

export default function MyExperiments() {
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const counts = getSubjectCounts();

  const filters = counts.biology > 0 ? ['All', 'Physics', 'Chemistry', 'Biology'] : ['All', 'Physics', 'Chemistry'];

  const filtered = experimentsData.filter((exp) => {
    const matchSubject = filter === 'All' || exp.subject === filter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      q === '' ||
      exp.title.toLowerCase().includes(q) ||
      exp.description.toLowerCase().includes(q) ||
      (exp.learningOutcome || '').toLowerCase().includes(q) ||
      (exp.topics || []).some((t) => t.toLowerCase().includes(q));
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
            All Experiments
          </h1>
          <p className="text-sm" style={{ color: 'var(--aurora-text-muted)' }}>
            Browse, filter, and open {counts.totalListed} science experiments across Physics, Chemistry, and Biology.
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
            {counts.totalListed} experiments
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
            placeholder="Search experiments by name or topic..."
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
                type="button"
                onClick={() => setFilter(f)}
                className="px-4 py-2 min-h-[44px] rounded-xl text-xs font-bold transition-all cursor-pointer border"
                style={{
                  backgroundColor: active ? 'var(--accent-physics)' : 'var(--aurora-pill-bg)',
                  borderColor: active ? 'var(--accent-physics)' : 'var(--aurora-border)',
                  color: active ? 'var(--aurora-on-accent)' : 'var(--aurora-text)',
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((exp, i) => (
            <ExperimentCard
              key={exp.id}
              experiment={exp}
              number={experimentsData.findIndex((item) => item.id === exp.id) + 1}
              index={i}
              showSubject
              compact
            />
          ))}
        </div>
      )}
    </div>
  );
}
