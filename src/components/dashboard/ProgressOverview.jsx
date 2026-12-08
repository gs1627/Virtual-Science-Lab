import { Beaker, Clock, Trophy, TrendingUp, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import { getSubjectCounts } from '../../data/experiments';
import { useProgressStore, computeDerivedProgress } from '../../learning/progressStore';

const counts = getSubjectCounts();

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="aurora-card px-3 py-2 rounded-lg text-xs">
        <p className="font-bold" style={{ color: 'var(--aurora-text)' }}>
          {label}
        </p>
        <p className="font-semibold" style={{ color: 'var(--accent-chemistry)' }}>
          {payload[0].value} hours active
        </p>
      </div>
    );
  }
  return null;
};

export default function ProgressOverview() {
  const progressState = useProgressStore();
  const derived = computeDerivedProgress(progressState, counts.totalListed, counts.totalAll);

  const stats = [
    {
      label: 'Experiments Completed',
      value: derived.experimentsCompleted,
      total: counts.totalListed,
      Icon: Beaker,
      accent: 'var(--accent-physics)',
    },
    {
      label: 'Lab Learning Hours',
      value: derived.learningHours,
      suffix: 'hrs',
      Icon: Clock,
      accent: 'var(--accent-chemistry)',
    },
    {
      label: 'Science Badges Earned',
      value: derived.badgesEarnedCount,
      total: derived.totalBadges,
      Icon: Trophy,
      accent: 'var(--accent-biology)',
    },
  ];

  const completionPercent = Math.round(
    (derived.experimentsCompleted / Math.max(1, counts.totalListed)) * 100
  );

  return (
    <section className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2
            className="text-lg font-bold"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
          >
            Weekly Progress &amp; Mastery
          </h2>
          <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
            Live progress saved locally from your Notebook &amp; Mastery Reports
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-3.5">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="aurora-card rounded-xl p-4 flex items-center justify-between"
              >
                <div>
                  <p className="text-xs font-medium mb-1" style={{ color: 'var(--aurora-text-muted)' }}>
                    {stat.label}
                  </p>
                  <p
                    className="text-xl font-bold"
                    style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text)' }}
                  >
                    {stat.value}
                    {stat.suffix && (
                      <span className="text-xs font-normal ml-1" style={{ color: 'var(--aurora-text-muted)' }}>
                        {stat.suffix}
                      </span>
                    )}
                    {stat.total !== undefined && (
                      <span className="text-xs font-medium ml-1" style={{ color: 'var(--aurora-text-muted)' }}>
                        / {stat.total}
                      </span>
                    )}
                  </p>
                </div>
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center border"
                  style={{
                    backgroundColor: 'var(--aurora-pill-bg)',
                    borderColor: 'var(--aurora-border)',
                    color: stat.accent,
                  }}
                >
                  <stat.Icon className="w-5 h-5" />
                </div>
              </div>
            ))}
          </div>

          <div className="aurora-card rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold" style={{ color: 'var(--aurora-text)' }}>
                Course Completion
              </span>
              <span
                className="text-xs font-bold"
                style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-chemistry)' }}
              >
                {completionPercent}%
              </span>
            </div>
            <div
              className="w-full h-2.5 rounded-full overflow-hidden"
              style={{ backgroundColor: 'var(--aurora-pill-bg)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${completionPercent}%`,
                  background: 'linear-gradient(90deg, var(--accent-physics), var(--accent-chemistry))',
                }}
              />
            </div>
            <p
              className="text-[11px] mt-2 flex items-center gap-1"
              style={{ color: 'var(--aurora-text-muted)' }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" style={{ color: 'var(--sem-success)' }} />
              <span>
                {derived.experimentsCompleted} of {counts.totalListed} listed simulations completed
              </span>
            </p>
          </div>
        </div>

        <div className="aurora-card lg:col-span-2 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold" style={{ color: 'var(--aurora-text)' }}>
                Weekly Lab Activity
              </h3>
              <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                Hours spent conducting experiments per day
              </p>
            </div>
            <div
              className="flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full border"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--sem-success)',
              }}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{progressState.notebookActionsCount} logged entries</span>
            </div>
          </div>

          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={derived.weeklySeries} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--aurora-border)" />
                <XAxis
                  dataKey="day"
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
                <Bar dataKey="hours" fill="var(--accent-chemistry)" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
