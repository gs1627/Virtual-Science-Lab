import {
  TrendingUp,
  Beaker,
  Clock,
  Trophy,
  Target,
  Star,
  Award,
  Medal,
  Flame,
  Lightbulb,
  Microscope,
  Sparkles,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import { useNavigate } from 'react-router-dom';
import { getSubjectCounts } from '../data/experiments';
import { useProgressStore, computeDerivedProgress } from '../learning/progressStore';

const counts = getSubjectCounts();

const ICON_MAP = {
  Star,
  Lightbulb,
  Beaker,
  Microscope,
  Target,
  Flame,
  Clock,
  Award,
  Trophy,
  Medal,
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="aurora-card px-3 py-2 rounded-lg text-xs">
        <p className="font-bold" style={{ color: 'var(--aurora-text)' }}>
          {label}
        </p>
        <p className="font-semibold" style={{ color: 'var(--accent-physics)' }}>
          {payload[0].value} hrs active
        </p>
      </div>
    );
  }
  return null;
};

export default function MyProgress() {
  const navigate = useNavigate();
  const progressState = useProgressStore();
  const derived = computeDerivedProgress(progressState, counts.totalListed, counts.totalAll);
  const completionPercent = Math.round(
    (derived.experimentsCompleted / Math.max(1, counts.totalListed)) * 100
  );

  return (
    <div className="space-y-6 pb-10">
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b"
        style={{ borderColor: 'var(--aurora-border)' }}
      >
        <div>
          <h1
            className="text-2xl font-extrabold tracking-tight"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
          >
            Learning Progress &amp; Milestones
          </h1>
          <p className="text-sm" style={{ color: 'var(--aurora-text-muted)' }}>
            Live summary derived from your Lab Notebook activity and Completion Reports
          </p>
        </div>
      </div>

      {/* Empty-state banner for brand-new learners */}
      {derived.isNewUser && (
        <div
          className="aurora-card rounded-2xl p-5 border flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{ borderColor: 'var(--accent-chemistry)' }}
        >
          <div className="flex items-start gap-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'rgba(45, 212, 191, 0.16)', color: 'var(--accent-chemistry)' }}
            >
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold" style={{ color: 'var(--aurora-text)' }}>
                Ready for your first lab report
              </h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--aurora-text-muted)' }}>
                Launch any experiment, save a field note in your Notebook, and open its Mastery Report to track completed modules and unlock badges.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate('/experiments')}
            className="px-4 py-2 min-h-[44px] rounded-xl text-xs font-bold text-slate-950 shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--accent-chemistry)' }}
          >
            Browse Experiments
          </button>
        </div>
      )}

      {/* Primary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="aurora-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold" style={{ color: 'var(--aurora-text-muted)' }}>
              Completed Modules
            </span>
            <div
              className="w-9 h-9 rounded-xl border flex items-center justify-center"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--accent-physics)',
              }}
            >
              <Beaker className="w-4 h-4" />
            </div>
          </div>
          <div
            className="text-2xl font-extrabold mb-2"
            style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text)' }}
          >
            {derived.experimentsCompleted}{' '}
            <span className="text-sm font-normal" style={{ color: 'var(--aurora-text-muted)' }}>
              / {counts.totalListed}
            </span>
          </div>
          <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--aurora-pill-bg)' }}>
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${completionPercent}%`, backgroundColor: 'var(--accent-physics)' }}
            />
          </div>
        </div>

        <div className="aurora-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold" style={{ color: 'var(--aurora-text-muted)' }}>
              Investigation Hours
            </span>
            <div
              className="w-9 h-9 rounded-xl border flex items-center justify-center"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--accent-chemistry)',
              }}
            >
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div
            className="text-2xl font-extrabold mb-2"
            style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text)' }}
          >
            {derived.learningHours}{' '}
            <span className="text-sm font-normal" style={{ color: 'var(--aurora-text-muted)' }}>
              hours
            </span>
          </div>
          <p className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--accent-chemistry)' }}>
            <TrendingUp className="w-3.5 h-3.5" /> {progressState.notebookActionsCount} notebook logs recorded
          </p>
        </div>

        <div className="aurora-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold" style={{ color: 'var(--aurora-text-muted)' }}>
              Mastery Badges
            </span>
            <div
              className="w-9 h-9 rounded-xl border flex items-center justify-center"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--accent-biology)',
              }}
            >
              <Trophy className="w-4 h-4" />
            </div>
          </div>
          <div
            className="text-2xl font-extrabold mb-2"
            style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text)' }}
          >
            {derived.badgesEarnedCount}{' '}
            <span className="text-sm font-normal" style={{ color: 'var(--aurora-text-muted)' }}>
              / {derived.totalBadges}
            </span>
          </div>
          <p className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--accent-biology)' }}>
            <Award className="w-3.5 h-3.5" />{' '}
            {derived.badgesEarnedCount >= 6
              ? 'Senior Lab Fellow'
              : derived.badgesEarnedCount >= 2
                ? 'Junior Scientist'
                : 'Explorer Apprentice'}
          </p>
        </div>
      </div>

      {/* Monthly Chart */}
      <div className="aurora-card rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
              Monthly Learning Hours
            </h2>
            <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
              Recorded investigation hours over the last 6 months
            </p>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={derived.monthlySeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--aurora-border)" />
              <XAxis
                dataKey="month"
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--aurora-text-muted)', fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: 'var(--aurora-text-muted)', fontSize: 12 }}
                unit="h"
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="hours" fill="var(--accent-physics)" radius={[6, 6, 0, 0]} maxBarSize={45} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Achievement Badges Section */}
      <div className="aurora-card rounded-2xl p-6">
        <h2 className="text-base font-bold mb-1" style={{ color: 'var(--aurora-text)' }}>
          Badges &amp; Honors
        </h2>
        <p className="text-xs mb-5" style={{ color: 'var(--aurora-text-muted)' }}>
          Earn honors by completing simulation reports and recording Notebook observations
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
          {derived.badgeDefs.map((b) => {
            const Icon = ICON_MAP[b.iconKey] || Star;
            return (
              <div
                key={b.name}
                className={`p-4 rounded-xl border text-center flex flex-col items-center justify-between transition-all ${
                  b.earned ? '' : 'opacity-55'
                }`}
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                }}
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-2.5 border"
                  style={{
                    backgroundColor: 'var(--aurora-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: b.earned ? 'var(--accent-physics)' : 'var(--aurora-text-muted)',
                  }}
                >
                  <Icon className="w-6 h-6" />
                </div>
                <div className="text-xs font-bold line-clamp-1" style={{ color: 'var(--aurora-text)' }}>
                  {b.name}
                </div>
                <p className="text-[10px] mt-1 line-clamp-2" style={{ color: 'var(--aurora-text-muted)' }}>
                  {b.desc}
                </p>
                <div className="mt-2.5">
                  <span
                    className="text-[9px] font-bold px-2 py-0.5 rounded-full border"
                    style={{
                      backgroundColor: 'var(--aurora-bg)',
                      borderColor: 'var(--aurora-border)',
                      color: b.earned ? 'var(--sem-success)' : 'var(--aurora-text-muted)',
                    }}
                  >
                    {b.earned ? 'Earned' : 'Locked'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
