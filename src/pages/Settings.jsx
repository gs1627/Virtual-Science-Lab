import { useState } from 'react';
import {
  User,
  Bell,
  Volume2,
  Check,
  Save,
  Monitor,
  Palette,
  Accessibility,
  RotateCcw,
} from 'lucide-react';
import { useQualityStore } from '../core3d/quality/qualityStore';
import { GRAPHICS_MODE_OPTIONS, QUALITY_PRESETS } from '../core3d/quality/presets';
import { useQuality } from '../core3d/hooks/useQuality';

const THEME_OPTIONS = [
  { id: 'system', label: 'Follow System', desc: 'Matches your device light or dark preference' },
  { id: 'observatory', label: 'Observatory (Dark)', desc: 'Calm deep-ink studio stage' },
  { id: 'daylight', label: 'Daylight Classroom', desc: 'Warm high-legibility paper mode' },
];

const MOTION_OPTIONS = [
  { id: 'system', label: 'System Default' },
  { id: 'on', label: 'Reduced Motion' },
  { id: 'off', label: 'Full Motion' },
];

export default function Settings() {
  const [saved, setSaved] = useState(false);

  const graphicsMode = useQualityStore((s) => s.graphicsMode);
  const setGraphicsMode = useQualityStore((s) => s.setGraphicsMode);
  const classic2DMode = useQualityStore((s) => s.classic2DMode);
  const setClassic2DMode = useQualityStore((s) => s.setClassic2DMode);
  const hardwareReasons = useQualityStore((s) => s.hardwareReasons);

  const themePreference = useQualityStore((s) => s.themePreference);
  const setThemePreference = useQualityStore((s) => s.setThemePreference);
  const reducedMotionPreference = useQualityStore((s) => s.reducedMotionPreference);
  const setReducedMotionPreference = useQualityStore((s) => s.setReducedMotionPreference);
  const highContrast = useQualityStore((s) => s.highContrast);
  const setHighContrast = useQualityStore((s) => s.setHighContrast);

  const soundEnabled = useQualityStore((s) => s.soundEnabled);
  const setSoundEnabled = useQualityStore((s) => s.setSoundEnabled);
  const autoHints = useQualityStore((s) => s.autoHints);
  const setAutoHints = useQualityStore((s) => s.setAutoHints);

  const profile = useQualityStore((s) => s.profile);
  const updateProfile = useQualityStore((s) => s.updateProfile);
  const notifications = useQualityStore((s) => s.notifications);
  const toggleNotification = useQualityStore((s) => s.toggleNotification);
  const resetPreferences = useQualityStore((s) => s.resetPreferences);

  const { tier, webgl2 } = useQuality();
  const activePreset = QUALITY_PRESETS[tier];

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Platform Settings &amp; Preferences
          </h1>
          <p className="text-sm text-slate-500">
            Configure graphics performance, theme, accessibility, and lab profile (auto-saved locally)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetPreferences}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Defaults</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors shadow-xs cursor-pointer"
          >
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{saved ? 'Saved Locally!' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* 3D Graphics & Performance */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Monitor className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">3D Graphics &amp; Performance Mode</h2>
              <p className="text-xs text-slate-500">
                Active tier: <strong className="text-slate-800">{activePreset.label}</strong> • WebGL2:{' '}
                <strong className="text-slate-800">{webgl2 ? 'Supported' : 'Unavailable'}</strong>
                {hardwareReasons.length > 0 ? ` (${hardwareReasons[0]})` : ''}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {GRAPHICS_MODE_OPTIONS.map((opt) => {
            const active = graphicsMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGraphicsMode(opt.id)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-100'
                    : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900">{opt.label}</span>
                  {active && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-600 text-white">
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{opt.description}</p>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <div>
            <p className="text-sm font-medium text-slate-800">2D Classic Fallback Mode</p>
            <p className="text-xs text-slate-400">
              Use lightweight 2D/SVG apparatus even when WebGL2 is available
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={classic2DMode}
            aria-label="Toggle 2D Classic Fallback Mode"
            onClick={() => setClassic2DMode(!classic2DMode)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
              classic2DMode ? 'bg-blue-600' : 'bg-slate-200'
            }`}
          >
            <span
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                classic2DMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Theme & Accessibility */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Appearance &amp; Accessibility</h2>
            <p className="text-xs text-slate-500">
              Theme preference (applied to full shell in Aurora Lab Phase 1B) &amp; motion controls
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {THEME_OPTIONS.map((opt) => {
            const active = themePreference === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setThemePreference(opt.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-100'
                    : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/70'
                }`}
              >
                <span className="text-sm font-bold text-slate-900 block">{opt.label}</span>
                <span className="text-xs text-slate-500 mt-0.5 block">{opt.desc}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2 border-t border-slate-100">
          <div className="flex items-center gap-2">
            <Accessibility className="w-4 h-4 text-slate-500" />
            <div>
              <p className="text-sm font-medium text-slate-800">Reduced Motion</p>
              <p className="text-xs text-slate-400">Replace glides &amp; particle drift with instant fades</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {MOTION_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setReducedMotionPreference(opt.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  reducedMotionPreference === opt.id
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between py-2 border-t border-slate-100">
          <div>
            <p className="text-sm font-medium text-slate-800">Projector High-Contrast Mode</p>
            <p className="text-xs text-slate-400">Increases border and label contrast for bright classrooms</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={highContrast}
            aria-label="Toggle High-Contrast Mode"
            onClick={() => setHighContrast(!highContrast)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
              highContrast ? 'bg-blue-600' : 'bg-slate-200'
            }`}
          >
            <span
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                highContrast ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Simulation & Audio Settings */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Volume2 className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Simulation &amp; Assistant Settings</h2>
        </div>

        <div className="flex items-center justify-between py-2 border-b border-slate-50">
          <div>
            <p className="text-sm font-medium text-slate-800">Lab audio cues &amp; feedback tones</p>
            <p className="text-xs text-slate-400">Subtle sound cues when targets or measurements lock in</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            aria-label="Toggle lab audio cues"
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
              soundEnabled ? 'bg-blue-600' : 'bg-slate-200'
            }`}
          >
            <span
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                soundEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium text-slate-800">Show step-by-step assistant hints automatically</p>
            <p className="text-xs text-slate-400">Displays Dr. Nova guidance prompts during guided experiments</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={autoHints}
            aria-label="Toggle automatic assistant hints"
            onClick={() => setAutoHints(!autoHints)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
              autoHints ? 'bg-blue-600' : 'bg-slate-200'
            }`}
          >
            <span
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                autoHints ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Student Profile */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <User className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Student Profile</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
          <label htmlFor="profile-name" className="text-sm font-medium text-slate-700">
            Display Name
          </label>
          <input
            id="profile-name"
            type="text"
            value={profile.displayName}
            onChange={(e) => updateProfile({ displayName: e.target.value })}
            className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
          <label htmlFor="profile-grade" className="text-sm font-medium text-slate-700">
            Academic Grade
          </label>
          <input
            id="profile-grade"
            type="text"
            value={profile.grade}
            onChange={(e) => updateProfile({ grade: e.target.value })}
            className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
          <label htmlFor="profile-email" className="text-sm font-medium text-slate-700">
            Registered Email
          </label>
          <input
            id="profile-email"
            type="email"
            value={profile.email}
            onChange={(e) => updateProfile({ email: e.target.value })}
            className="sm:col-span-2 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all"
          />
        </div>
      </div>

      {/* Notifications & Alerts */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Bell className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold text-slate-900">Notifications &amp; Alerts</h2>
        </div>

        {[
          { key: 'dailyReminders', label: 'Daily experiment review reminders' },
          { key: 'achievementBadges', label: 'Quiz mastery achievement badges' },
          { key: 'weeklyDigest', label: 'Weekly lab progress email digest' },
        ].map((item) => {
          const isChecked = Boolean(notifications[item.key]);
          return (
            <div
              key={item.key}
              className="flex items-center justify-between py-2 border-b border-slate-50 last:border-0"
            >
              <div>
                <p className="text-sm font-medium text-slate-800">{item.label}</p>
                <p className="text-xs text-slate-400">Saved automatically in browser storage</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isChecked}
                aria-label={item.label}
                onClick={() => toggleNotification(item.key)}
                className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer ${
                  isChecked ? 'bg-blue-600' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
                    isChecked ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
