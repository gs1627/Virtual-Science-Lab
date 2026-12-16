import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_KEYS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getTodayDayKey() {
  return WEEKDAYS[new Date().getDay()] || 'Mon';
}

function getCurrentMonthKey() {
  return MONTH_KEYS[new Date().getMonth()] || 'Dec';
}

function makeEmptyWeekly() {
  return { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
}

export const useProgressStore = create(
  persist(
    (set) => ({
      completedExperiments: {}, // { [id]: { id, title, subject, bestPercent, completedAt } }
      briefSeen: {}, // { [id]: true }
      notebookActionsCount: 0,
      exportsCount: 0,
      totalMinutes: 0,
      weeklyHours: makeEmptyWeekly(),
      monthlyHours: {},

      markBriefSeen: (id) => {
        if (!id) return;
        set((state) => {
          if (state.briefSeen?.[id]) return state;
          return {
            briefSeen: {
              ...state.briefSeen,
              [id]: true,
            },
          };
        });
      },

      recordCompletion: ({ id, title, subject, percentage = 100 }) => {
        if (!id && !title) return;
        const key = id || title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const dayKey = getTodayDayKey();
        const monthKey = getCurrentMonthKey();

        set((state) => {
          const prev = state.completedExperiments[key];
          const isFirstComplete = !prev;
          const addMinutes = isFirstComplete ? 15 : 5;
          const addHrs = Number((addMinutes / 60).toFixed(2));
          return {
            completedExperiments: {
              ...state.completedExperiments,
              [key]: {
                id: key,
                title: title || key,
                subject: subject || 'Science',
                bestPercent: Math.max(prev?.bestPercent || 0, Number(percentage) || 100),
                completedAt: new Date().toISOString(),
              },
            },
            totalMinutes: state.totalMinutes + addMinutes,
            weeklyHours: {
              ...state.weeklyHours,
              [dayKey]: Number(((state.weeklyHours[dayKey] || 0) + addHrs).toFixed(2)),
            },
            monthlyHours: {
              ...state.monthlyHours,
              [monthKey]: Number(((state.monthlyHours[monthKey] || 0) + addHrs).toFixed(2)),
            },
          };
        });
      },

      recordNotebookActivity: ({ isExport = false } = {}) => {
        const dayKey = getTodayDayKey();
        const monthKey = getCurrentMonthKey();
        const addMinutes = isExport ? 4 : 2;
        const addHrs = Number((addMinutes / 60).toFixed(2));
        set((state) => ({
          notebookActionsCount: state.notebookActionsCount + 1,
          exportsCount: state.exportsCount + (isExport ? 1 : 0),
          totalMinutes: state.totalMinutes + addMinutes,
          weeklyHours: {
            ...state.weeklyHours,
            [dayKey]: Number(((state.weeklyHours[dayKey] || 0) + addHrs).toFixed(2)),
          },
          monthlyHours: {
            ...state.monthlyHours,
            [monthKey]: Number(((state.monthlyHours[monthKey] || 0) + addHrs).toFixed(2)),
          },
        }));
      },

      resetProgress: () =>
        set({
          completedExperiments: {},
          briefSeen: {},
          notebookActionsCount: 0,
          exportsCount: 0,
          totalMinutes: 0,
          weeklyHours: makeEmptyWeekly(),
          monthlyHours: {},
        }),
    }),
    {
      name: 'aurora-lab-progress-v1',
    }
  )
);

export function computeDerivedProgress(state, totalListed, totalAll) {
  const completedList = Object.values(state.completedExperiments || {});
  const experimentsCompleted = completedList.length;
  const learningHours = Number((state.totalMinutes / 60).toFixed(1));

  const bySubject = (subj) =>
    completedList.filter((e) => (e.subject || '').toLowerCase() === subj.toLowerCase()).length;
  const hasId = (id) => Boolean(state.completedExperiments?.[id]);
  const perfectCount = completedList.filter((e) => e.bestPercent >= 100).length;

  const badgeDefs = [
    {
      name: 'First Experiment',
      iconKey: 'Star',
      earned: experimentsCompleted >= 1,
      desc: 'Completed first virtual simulation report',
    },
    {
      name: 'Physics Explorer',
      iconKey: 'Lightbulb',
      earned: bySubject('Physics') >= 2 || (hasId('reflection-of-light') && hasId('ohms-law')),
      desc: 'Completed 2 Physics lab modules',
    },
    {
      name: 'Chemistry Novice',
      iconKey: 'Beaker',
      earned: bySubject('Chemistry') >= 1,
      desc: 'Completed a Chemistry laboratory investigation',
    },
    {
      name: 'Biology Observer',
      iconKey: 'Microscope',
      earned: bySubject('Biology') >= 1,
      desc: 'Completed a Biology cell or microscopy module',
    },
    {
      name: 'Optics Specialist',
      iconKey: 'Target',
      earned: hasId('reflection-of-light') || hasId('refraction-of-light'),
      desc: "Completed Reflection or Snell's Law Refraction",
    },
    {
      name: 'Active Note-Taker',
      iconKey: 'Flame',
      earned: state.notebookActionsCount >= 3,
      desc: 'Logged at least 3 Lab Notebook notes or exports',
    },
    {
      name: 'Dedicated Researcher',
      iconKey: 'Clock',
      earned: state.totalMinutes >= 60,
      desc: 'Accumulated 1+ full lab hour across experiments',
    },
    {
      name: 'Lab Honor Roll',
      iconKey: 'Award',
      earned: perfectCount >= 2,
      desc: 'Earned 100% completion score in 2+ experiments',
    },
    {
      name: 'Nobel Aspirant',
      iconKey: 'Trophy',
      earned: experimentsCompleted >= totalAll && totalAll > 0,
      desc: `Complete all ${totalAll} lab experiments`,
    },
    {
      name: 'Distinguished Fellow',
      iconKey: 'Medal',
      earned: state.exportsCount >= 2,
      desc: 'Export 2+ .txt/.csv Lab Notebook reports',
    },
  ];

  const badgesEarnedCount = badgeDefs.filter((b) => b.earned).length;
  const weeklySeries = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day) => ({
    day,
    hours: Number((state.weeklyHours?.[day] || 0).toFixed(2)),
  }));

  const currentIdx = new Date().getMonth();
  const monthlySeries = [];
  for (let offset = -5; offset <= 0; offset += 1) {
    const idx = (currentIdx + offset + 12) % 12;
    const mKey = MONTH_KEYS[idx];
    monthlySeries.push({
      month: mKey,
      hours: Number((state.monthlyHours?.[mKey] || 0).toFixed(2)),
    });
  }

  return {
    experimentsCompleted,
    totalListed,
    totalAll,
    learningHours,
    badgesEarnedCount,
    totalBadges: badgeDefs.length,
    badgeDefs,
    weeklySeries,
    monthlySeries,
    isNewUser: experimentsCompleted === 0 && state.notebookActionsCount === 0,
  };
}
