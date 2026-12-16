import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { experimentsData, getSubjectCounts } from '../../data/experiments';
import ExperimentCard from '../labs/ExperimentCard';

export default function FeaturedExperiments({ searchQuery = '' }) {
  const navigate = useNavigate();
  const counts = getSubjectCounts();

  const q = searchQuery.trim().toLowerCase();
  const filteredExperiments = q
    ? experimentsData.filter(
        (exp) =>
          exp.title.toLowerCase().includes(q) ||
          exp.subject.toLowerCase().includes(q) ||
          exp.description.toLowerCase().includes(q) ||
          (exp.learningOutcome || '').toLowerCase().includes(q) ||
          (exp.topics || []).some((t) => t.toLowerCase().includes(q))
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
            {searchQuery ? `Search Results (${filteredExperiments.length})` : 'Experiments'}
          </h2>
          <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
            {searchQuery
              ? `Experiments matching "${searchQuery}"`
              : `Choose from ${counts.totalListed} hands-on science experiments`}
          </p>
        </div>

        {!searchQuery && (
          <button
            type="button"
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredExperiments.map((experiment, index) => (
            <ExperimentCard
              key={experiment.id}
              experiment={experiment}
              number={experimentsData.findIndex((item) => item.id === experiment.id) + 1}
              index={index}
              showSubject
              compact
            />
          ))}
        </div>
      )}
    </section>
  );
}
