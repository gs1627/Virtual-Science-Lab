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
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, CartesianGrid } from 'recharts';
import { progressData, getSubjectCounts } from '../data/experiments';

const counts = getSubjectCounts();

const monthlyData = [
  { month: 'Jul', hours: 8 },
  { month: 'Aug', hours: 14 },
  { month: 'Sep', hours: 11 },
  { month: 'Oct', hours: 18 },
  { month: 'Nov', hours: 22 },
  { month: 'Dec', hours: 26 },
];

const badges = [
  { name: 'First Experiment', icon: Star, earned: true, desc: 'Completed first virtual simulation' },
  { name: 'Physics Explorer', icon: Lightbulb, earned: true, desc: "Mastered Reflection and Ohm's Law" },
  { name: 'Chemistry Novice', icon: Beaker, earned: true, desc: 'Conducted litmus & acid/base testing' },
  { name: 'Optics Specialist', icon: Target, earned: true, desc: "Solved Snell's law & 55° laser challenge" },
  { name: 'Rapid Learner', icon: Flame, earned: true, desc: 'Investigated reaction kinetics' },
  { name: '10+ Lab Hours', icon: Clock, earned: true, desc: 'Spent over 10 hours exploring science' },
  { name: 'Master Investigator', icon: Microscope, earned: true, desc: 'Completed mixture separation' },
  { name: 'Lab Honor Roll', icon: Award, earned: true, desc: 'Scored 100% on lab mastery quizzes' },
  {
    name: 'Nobel Aspirant',
    icon: Trophy,
    earned: false,
    desc: `Complete all ${counts.totalAll} lab experiments`,
  },
  { name: 'Distinguished Fellow', icon: Medal, earned: false, desc: 'Export all lab notes' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="aurora-card px-3 py-2 rounded-lg text-xs">
        <p className="font-bold" style={{ color: 'var(--aurora-text)' }}>
          {label}
        </p>
        <p className="font-semibold" style={{ color: 'var(--accent-physics)' }}>
          {payload[0].value} hours studied
        </p>
      </div>
    );
  }
  return null;
};

export default function MyProgress() {
  const completionPercent = Math.round(
    (progressData.experimentsCompleted / Math.max(1, counts.totalListed)) * 100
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
            Overview of your scientific journey, laboratory hours, and earned certificates
          </p>
        </div>
      </div>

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
            {progressData.experimentsCompleted}{' '}
            <span className="text-sm font-normal" style={{ color: 'var(--aurora-text-muted)' }}>
              / {counts.totalListed}
            </span>
          </div>
          <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--aurora-pill-bg)' }}>
            <div
              className="h-full rounded-full"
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
            {progressData.learningHours}{' '}
            <span className="text-sm font-normal" style={{ color: 'var(--aurora-text-muted)' }}>
              hours
            </span>
          </div>
          <p className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--accent-chemistry)' }}>
            <TrendingUp className="w-3.5 h-3.5" /> +2.5 hrs logged this weekend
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
            {progressData.badges}{' '}
            <span className="text-sm font-normal" style={{ color: 'var(--aurora-text-muted)' }}>
              / {progressData.totalBadges}
            </span>
          </div>
          <p className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--accent-biology)' }}>
            <Award className="w-3.5 h-3.5" /> Level 2 Junior Scientist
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
              Longitudinal study time logged across semesters
            </p>
          </div>
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
          Earn honors by completing objectives and acing post-experiment quizzes
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5">
          {badges.map((b) => (
            <div
              key={b.name}
              className={`p-4 rounded-xl border text-center flex flex-col items-center justify-between transition-all ${
                b.earned ? '' : 'opacity-50'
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
                <b.icon className="w-6 h-6" />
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
          ))}
        </div>
      </div>
    </div>
  );
}
