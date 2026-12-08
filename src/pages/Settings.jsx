import { useState, useMemo } from 'react';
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
  Cpu,
  Copy,
  Trash2,
  Compass,
  GraduationCap,
} from 'lucide-react';
import { useQualityStore } from '../core3d/quality/qualityStore';
import { GRAPHICS_MODE_OPTIONS, QUALITY_PRESETS } from '../core3d/quality/presets';
import { useQuality } from '../core3d/hooks/useQuality';
import { usePwaStore } from '../app/pwa/pwaState';
import { useProgressStore } from '../learning/progressStore';
import { useTourStore } from '../components/layout/tourStore';

function estimateLocalStorageKB() {
  if (typeof window === 'undefined' || !window.localStorage) return '0.0 KB (0 keys)';
  try {
    let bytes = 0;
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i) || '';
      const v = window.localStorage.getItem(k) || '';
      bytes += (k.length + v.length) * 2;
    }
    return `${(bytes / 1024).toFixed(1)} KB (${window.localStorage.length} keys)`;
  } catch {
    return 'Unavailable';
  }
}

const THEME_OPTIONS = [
  { id: 'observatory', label: 'Observatory (Dark)', desc: 'Calm deep-ink studio stage (default)' },
  { id: 'daylight', label: 'Daylight Classroom', desc: 'Warm high-legibility paper mode' },
  { id: 'system', label: 'Follow System', desc: 'Matches your device light or dark preference' },
];

const MOTION_OPTIONS = [
  { id: 'system', label: 'System Default' },
  { id: 'on', label: 'Reduced Motion' },
  { id: 'off', label: 'Full Motion' },
];

function AuroraSwitch({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className="w-12 h-7 flex items-center rounded-full p-1 transition-colors duration-200 cursor-pointer border shrink-0"
      style={{
        backgroundColor: checked ? 'var(--accent-chemistry)' : 'var(--aurora-pill-bg)',
        borderColor: 'var(--aurora-border)',
      }}
    >
      <span
        className={`w-4 h-4 rounded-full shadow-md transform transition-transform duration-200 ${
          checked ? 'translate-x-5' : 'translate-x-0'
        }`}
        style={{ backgroundColor: checked ? '#070B14' : 'var(--aurora-text)' }}
      />
    </button>
  );
}

export default function Settings() {
  const [saved, setSaved] = useState(false);
  const [diagCopied, setDiagCopied] = useState(false);
  const [confirmClearData, setConfirmClearData] = useState(false);
  const [storageVersion, setStorageVersion] = useState(0);

  const graphicsMode = useQualityStore((s) => s.graphicsMode);
  const setGraphicsMode = useQualityStore((s) => s.setGraphicsMode);
  const classic2DMode = useQualityStore((s) => s.classic2DMode);
  const setClassic2DMode = useQualityStore((s) => s.setClassic2DMode);
  const autoResolvedTier = useQualityStore((s) => s.autoResolvedTier);
  const hardwareRenderer = useQualityStore((s) => s.hardwareRenderer);
  const deviceMemory = useQualityStore((s) => s.deviceMemory);
  const hardwareConcurrency = useQualityStore((s) => s.hardwareConcurrency);
  const saveData = useQualityStore((s) => s.saveData);
  const effectiveType = useQualityStore((s) => s.effectiveType);
  const hardwareReasons = useQualityStore((s) => s.hardwareReasons);

  const isOnline = usePwaStore((s) => s.isOnline);
  const offlineStatus = usePwaStore((s) => s.offlineStatus);
  const swStatusText = usePwaStore((s) => s.swStatusText);
  const resetProgress = useProgressStore((s) => s.resetProgress);
  const replayTour = useTourStore((s) => s.replayTour);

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
  const localStorageUsage = useMemo(() => {
    void storageVersion;
    return estimateLocalStorageKB();
  }, [storageVersion]);

  const handleCopyDiagnostics = async () => {
    const lines = [
      'Aurora Science Lab — System Check Diagnostics',
      `Detected Tier: ${autoResolvedTier} (reasons: ${hardwareReasons.join(', ') || 'none'})`,
      `Active Graphics Mode: ${graphicsMode} -> ${tier}${classic2DMode ? ' (2D Classic active)' : ''}`,
      `WebGL2 Supported: ${webgl2 ? 'Yes' : 'No'}`,
      `GPU Renderer: ${hardwareRenderer || 'Masked / unavailable'}`,
      `Device Memory: ${deviceMemory ? `${deviceMemory} GB` : 'Not reported'}`,
      `CPU Cores (hardwareConcurrency): ${hardwareConcurrency || 'Not reported'}`,
      `Network: ${isOnline ? 'Online' : 'Offline'}${effectiveType ? ` (${effectiveType})` : ''}${saveData ? ' [Save-Data ON]' : ''}`,
      `Offline Ready State: ${offlineStatus} (${swStatusText})`,
      `Local Storage Usage: ${localStorageUsage}`,
    ].join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      setDiagCopied(true);
      setTimeout(() => setDiagCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleClearAllSavedData = () => {
    try {
      window.localStorage.clear();
      window.sessionStorage.clear();
    } catch {
      // Ignore storage failure
    }
    resetProgress();
    resetPreferences();
    setConfirmClearData(false);
    setStorageVersion((v) => v + 1);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      {/* Title */}
      <div
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b"
        style={{ borderColor: 'var(--aurora-border)' }}
      >
        <div>
          <h1
            className="text-2xl font-extrabold tracking-tight"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--aurora-text)' }}
          >
            Platform Settings &amp; Preferences
          </h1>
          <p className="text-sm" style={{ color: 'var(--aurora-text-muted)' }}>
            Configure graphics performance, theme, accessibility, and lab profile (auto-saved locally)
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={resetPreferences}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl text-xs font-semibold border transition-colors cursor-pointer"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text)',
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Defaults</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl text-xs font-bold transition-colors shadow-xs cursor-pointer"
            style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
          >
            {saved ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{saved ? 'Saved Locally!' : 'Save Changes'}</span>
          </button>
        </div>
      </div>

      {/* 3D Graphics & Performance */}
      <div className="aurora-card rounded-2xl p-6 space-y-5">
        <div
          className="flex items-center justify-between gap-3 pb-3 border-b flex-wrap"
          style={{ borderColor: 'var(--aurora-border)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl border flex items-center justify-center"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--accent-physics)',
              }}
            >
              <Monitor className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
                3D Graphics &amp; Performance Mode
              </h2>
              <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                Active tier: <strong style={{ color: 'var(--aurora-text)' }}>{activePreset.label}</strong> •
                WebGL2: <strong style={{ color: 'var(--aurora-text)' }}>{webgl2 ? 'Supported' : 'Unavailable'}</strong>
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
                className="p-3.5 rounded-xl border text-left transition-all cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--aurora-surface-hover)' : 'var(--aurora-pill-bg)',
                  borderColor: active ? 'var(--accent-physics)' : 'var(--aurora-border)',
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold" style={{ color: 'var(--aurora-text)' }}>
                    {opt.label}
                  </span>
                  {active && (
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--accent-physics)', color: '#070B14' }}
                    >
                      Active
                    </span>
                  )}
                </div>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
                  {opt.description}
                </p>
              </button>
            );
          })}
        </div>

        <div
          className="flex items-center justify-between pt-3 border-t"
          style={{ borderColor: 'var(--aurora-border)' }}
        >
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--aurora-text)' }}>
              2D Classic Fallback Mode
            </p>
            <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
              Use lightweight 2D/SVG apparatus even when WebGL2 is available
            </p>
          </div>
          <AuroraSwitch
            checked={classic2DMode}
            onChange={() => setClassic2DMode(!classic2DMode)}
            label="Toggle 2D Classic Fallback Mode"
          />
        </div>
      </div>

      {/* Theme & Accessibility */}
      <div className="aurora-card rounded-2xl p-6 space-y-5">
        <div
          className="flex items-center gap-3 pb-3 border-b"
          style={{ borderColor: 'var(--aurora-border)' }}
        >
          <div
            className="w-9 h-9 rounded-xl border flex items-center justify-center"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--accent-chemistry)',
            }}
          >
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
              Appearance &amp; Accessibility
            </h2>
            <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
              Switch between Observatory dark and Daylight Classroom light themes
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
                className="p-3 rounded-xl border text-left transition-all cursor-pointer min-h-[44px]"
                style={{
                  backgroundColor: active ? 'var(--aurora-surface-hover)' : 'var(--aurora-pill-bg)',
                  borderColor: active ? 'var(--accent-chemistry)' : 'var(--aurora-border)',
                }}
              >
                <span className="text-sm font-bold block" style={{ color: 'var(--aurora-text)' }}>
                  {opt.label}
                </span>
                <span className="text-xs mt-0.5 block" style={{ color: 'var(--aurora-text-muted)' }}>
                  {opt.desc}
                </span>
              </button>
            );
          })}
        </div>

        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2 border-t"
          style={{ borderColor: 'var(--aurora-border)' }}
        >
          <div className="flex items-center gap-2">
            <Accessibility className="w-4 h-4" style={{ color: 'var(--aurora-text-muted)' }} />
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--aurora-text)' }}>
                Reduced Motion
              </p>
              <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                Replace glides &amp; particle drift with instant fades
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {MOTION_OPTIONS.map((opt) => {
              const active = reducedMotionPreference === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setReducedMotionPreference(opt.id)}
                  className="px-3 py-1.5 min-h-[38px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: active ? 'var(--accent-chemistry)' : 'var(--aurora-pill-bg)',
                    borderColor: active ? 'var(--accent-chemistry)' : 'var(--aurora-border)',
                    color: active ? '#070B14' : 'var(--aurora-text)',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="flex items-center justify-between py-2 border-t"
          style={{ borderColor: 'var(--aurora-border)' }}
        >
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--aurora-text)' }}>
              Projector High-Contrast Mode
            </p>
            <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
              Increases border and label contrast for bright classrooms
            </p>
          </div>
          <AuroraSwitch
            checked={highContrast}
            onChange={() => setHighContrast(!highContrast)}
            label="Toggle High-Contrast Mode"
          />
        </div>
      </div>

      {/* Simulation & Audio Settings */}
      <div className="aurora-card rounded-2xl p-6 space-y-4">
        <div
          className="flex items-center gap-3 pb-3 border-b"
          style={{ borderColor: 'var(--aurora-border)' }}
        >
          <div
            className="w-9 h-9 rounded-xl border flex items-center justify-center"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--accent-physics)',
            }}
          >
            <Volume2 className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
            Simulation &amp; Assistant Settings
          </h2>
        </div>

        <div
          className="flex items-center justify-between py-2 border-b"
          style={{ borderColor: 'var(--aurora-border)' }}
        >
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--aurora-text)' }}>
              Lab audio cues &amp; feedback tones
            </p>
            <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
              Subtle sound cues when targets or measurements lock in
            </p>
          </div>
          <AuroraSwitch
            checked={soundEnabled}
            onChange={() => setSoundEnabled(!soundEnabled)}
            label="Toggle lab audio cues"
          />
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium" style={{ color: 'var(--aurora-text)' }}>
              Show step-by-step assistant hints automatically
            </p>
            <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
              Displays Dr. Nova guidance prompts during guided experiments
            </p>
          </div>
          <AuroraSwitch
            checked={autoHints}
            onChange={() => setAutoHints(!autoHints)}
            label="Toggle automatic assistant hints"
          />
        </div>
      </div>

      {/* Student Profile */}
      <div className="aurora-card rounded-2xl p-6 space-y-4">
        <div
          className="flex items-center gap-3 pb-3 border-b"
          style={{ borderColor: 'var(--aurora-border)' }}
        >
          <div
            className="w-9 h-9 rounded-xl border flex items-center justify-center"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--accent-chemistry)',
            }}
          >
            <User className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
            Student Profile
          </h2>
        </div>

        {[
          { id: 'profile-name', label: 'Display Name', key: 'displayName', type: 'text', placeholder: 'Your name' },
          { id: 'profile-grade', label: 'Class / Grade', key: 'grade', type: 'text', placeholder: 'Class / Grade' },
          { id: 'profile-email', label: 'School Email', key: 'email', type: 'email', placeholder: 'Email (optional)' },
        ].map((field) => (
          <div key={field.id} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
            <label htmlFor={field.id} className="text-sm font-medium" style={{ color: 'var(--aurora-text)' }}>
              {field.label}
            </label>
            <input
              id={field.id}
              type={field.type}
              value={profile[field.key] || ''}
              placeholder={field.placeholder}
              onChange={(e) => updateProfile({ [field.key]: e.target.value })}
              className="sm:col-span-2 px-3.5 py-2 min-h-[44px] rounded-xl border text-sm outline-none transition-all"
              style={{
                backgroundColor: 'var(--aurora-input-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            />
          </div>
        ))}
      </div>

      {/* Notifications & Alerts */}
      <div className="aurora-card rounded-2xl p-6 space-y-4">
        <div
          className="flex items-center gap-3 pb-3 border-b"
          style={{ borderColor: 'var(--aurora-border)' }}
        >
          <div
            className="w-9 h-9 rounded-xl border flex items-center justify-center"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--accent-biology)',
            }}
          >
            <Bell className="w-5 h-5" />
          </div>
          <h2 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
            Notifications &amp; Alerts
          </h2>
        </div>

        {[
          { key: 'dailyReminders', label: 'Daily experiment review reminders' },
          { key: 'achievementBadges', label: 'Quiz mastery achievement badges' },
          { key: 'weeklyDigest', label: 'Weekly lab progress email digest' },
        ].map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between py-2 border-b last:border-0"
            style={{ borderColor: 'var(--aurora-border)' }}
          >
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--aurora-text)' }}>
                {item.label}
              </p>
              <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                Saved automatically in browser storage
              </p>
            </div>
            <AuroraSwitch
              checked={Boolean(notifications[item.key])}
              onChange={() => toggleNotification(item.key)}
              label={item.label}
            />
          </div>
        ))}
      </div>

      {/* System Check Panel (For Teachers & Support) */}
      <div className="aurora-card rounded-2xl p-6 space-y-4">
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b"
          style={{ borderColor: 'var(--aurora-border)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl border flex items-center justify-center"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--sem-info)',
              }}
            >
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
                System Check &amp; Classroom Diagnostics
              </h2>
              <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                Hardware capabilities, offline cache status, and local browser storage
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={replayTour}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              <Compass className="w-3.5 h-3.5" style={{ color: 'var(--accent-physics)' }} />
              <span>Replay Tour</span>
            </button>
            <button
              type="button"
              onClick={handleCopyDiagnostics}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--aurora-text)',
              }}
            >
              {diagCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{diagCopied ? 'Diagnostics Copied!' : 'Copy Diagnostics'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {[
            {
              label: 'Detected Quality Tier',
              value: `${autoResolvedTier.toUpperCase()} (${hardwareReasons.join('; ') || 'Default'})`,
            },
            {
              label: 'WebGL2 Support',
              value: webgl2 ? 'Yes — Hardware 3D Ready' : 'No — Using 2D Fallback',
            },
            {
              label: 'GPU Renderer String',
              value: hardwareRenderer || 'Masked by browser privacy settings',
            },
            {
              label: 'Device Memory / CPU Threads',
              value: `${deviceMemory ? `${deviceMemory} GB RAM` : 'RAM hidden'} • ${
                hardwareConcurrency ? `${hardwareConcurrency} logical cores` : 'Cores hidden'
              }`,
            },
            {
              label: 'Offline Ready State',
              value: `${offlineStatus.toUpperCase()} — ${swStatusText}`,
            },
            {
              label: 'Network & Data Saver',
              value: `${isOnline ? 'Online' : 'Offline'}${effectiveType ? ` (${effectiveType})` : ''}${
                saveData ? ' • Save-Data ON' : ''
              }`,
            },
            {
              label: 'Local Storage Usage',
              value: localStorageUsage,
            },
          ].map((row) => (
            <div
              key={row.label}
              className="p-3 rounded-xl border space-y-1"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
              }}
            >
              <span className="text-[11px] font-semibold block" style={{ color: 'var(--aurora-text-muted)' }}>
                {row.label}
              </span>
              <span
                className="text-xs font-bold block break-words"
                style={{ fontFamily: 'var(--font-mono)', color: 'var(--aurora-text)' }}
              >
                {row.value}
              </span>
            </div>
          ))}
        </div>

        <div
          className="pt-3 border-t flex flex-wrap items-center justify-between gap-3"
          style={{ borderColor: 'var(--aurora-border)' }}
        >
          <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
            Resetting saved data clears all Notebook notes, completed reports, tour state, and settings on this PC.
          </p>

          {!confirmClearData ? (
            <button
              type="button"
              onClick={() => setConfirmClearData(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer"
              style={{
                backgroundColor: 'rgba(248, 113, 113, 0.12)',
                borderColor: 'var(--sem-danger)',
                color: 'var(--sem-danger)',
              }}
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear All Saved Data</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmClearData(false)}
                className="px-3 py-2 min-h-[44px] rounded-xl border text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--aurora-pill-bg)',
                  borderColor: 'var(--aurora-border)',
                  color: 'var(--aurora-text)',
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleClearAllSavedData}
                className="px-3.5 py-2 min-h-[44px] rounded-xl text-xs font-bold text-slate-950 cursor-pointer"
                style={{ backgroundColor: 'var(--sem-danger)' }}
              >
                Confirm Wipe All Data
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Help for Teachers Quick-Reference */}
      <div className="aurora-card rounded-2xl p-6 space-y-4">
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b"
          style={{ borderColor: 'var(--aurora-border)' }}
        >
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl border flex items-center justify-center"
              style={{
                backgroundColor: 'var(--aurora-pill-bg)',
                borderColor: 'var(--aurora-border)',
                color: 'var(--accent-physics)',
              }}
            >
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--aurora-text)' }}>
                Help for Teachers
              </h2>
              <p className="text-xs" style={{ color: 'var(--aurora-text-muted)' }}>
                Classroom setup tips, shared-PC reset workflow, and full guide link (<code className="font-mono">docs/TEACHER_GUIDE.md</code>)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={replayTour}
            className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border text-xs font-bold cursor-pointer"
            style={{
              backgroundColor: 'var(--aurora-pill-bg)',
              borderColor: 'var(--aurora-border)',
              color: 'var(--aurora-text)',
            }}
          >
            <Compass className="w-3.5 h-3.5" style={{ color: 'var(--accent-physics)' }} />
            <span>Show 3-Step Student Tour</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div
            className="p-3.5 rounded-xl border space-y-1.5"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}
          >
            <h3 className="font-bold" style={{ color: 'var(--aurora-text)' }}>
              Older Lab PCs
            </h3>
            <p className="leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
              Select <strong>Low-Power</strong> (or <strong>2D Classic Mode</strong>) above if animations stutter or a machine lacks WebGL2.
            </p>
          </div>
          <div
            className="p-3.5 rounded-xl border space-y-1.5"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}
          >
            <h3 className="font-bold" style={{ color: 'var(--aurora-text)' }}>
              Groups of 3–4 Students
            </h3>
            <p className="leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
              Assign roles—Predictor, Driver, Notebook Recorder, Reporter—and turn on <strong>Daylight Classroom</strong> or <strong>High Contrast</strong> for projectors.
            </p>
          </div>
          <div
            className="p-3.5 rounded-xl border space-y-1.5"
            style={{ backgroundColor: 'var(--aurora-pill-bg)', borderColor: 'var(--aurora-border)' }}
          >
            <h3 className="font-bold" style={{ color: 'var(--aurora-text)' }}>
              Between Classes
            </h3>
            <p className="leading-relaxed" style={{ color: 'var(--aurora-text-muted)' }}>
              Have groups export Notebook <code className="font-mono">.csv</code> or print their Mastery Report, then click <strong>Clear All Saved Data</strong> above.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
