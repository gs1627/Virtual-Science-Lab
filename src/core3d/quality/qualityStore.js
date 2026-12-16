import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { detectHardwareTier } from './detectTier';

const initialDetection = detectHardwareTier();

function getSystemTheme() {
  if (typeof window === 'undefined' || !window.matchMedia) return 'observatory';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'daylight' : 'observatory';
}

export const useQualityStore = create(
  persist(
    (set, get) => ({
      // Graphics & 3D Quality
      graphicsMode: 'auto', // 'auto' | 'high' | 'balanced' | 'low'
      autoResolvedTier: initialDetection.tier,
      webgl2: initialDetection.webgl2,
      webgl: initialDetection.webgl,
      hardwareRenderer: initialDetection.renderer,
      deviceMemory: initialDetection.deviceMemory,
      hardwareConcurrency: initialDetection.hardwareConcurrency,
      saveData: initialDetection.saveData,
      effectiveType: initialDetection.effectiveType,
      hardwareReasons: initialDetection.reasons,
      classic2DMode: false,

      // Theme & Accessibility
      themePreference: 'observatory', // 'observatory' | 'daylight' | 'system'
      resolvedSystemTheme: getSystemTheme(),
      reducedMotionPreference: 'system', // 'system' | 'on' | 'off'
      highContrast: false,

      // Lab Preferences & Profile
      soundEnabled: true,
      autoHints: true,
      showLabels: false,
      profile: {
        displayName: '',
        grade: '',
        email: '',
      },
      notifications: {
        dailyReminders: true,
        achievementBadges: true,
        weeklyDigest: false,
      },

      // Transient performance governor notification
      perfToast: null,

      // Actions
      setGraphicsMode: (graphicsMode) =>
        set({
          graphicsMode,
          perfToast: null,
        }),

      setAutoResolvedTier: (tier, toastMessage = null) =>
        set((state) => {
          if (state.graphicsMode !== 'auto') return state;
          if (state.autoResolvedTier === tier && !toastMessage) return state;
          return {
            autoResolvedTier: tier,
            perfToast: toastMessage ?? state.perfToast,
          };
        }),

      dismissPerfToast: () => set({ perfToast: null }),

      setClassic2DMode: (classic2DMode) => set({ classic2DMode }),
      setThemePreference: (themePreference) => set({ themePreference }),
      setResolvedSystemTheme: (resolvedSystemTheme) => set({ resolvedSystemTheme }),
      setReducedMotionPreference: (reducedMotionPreference) => set({ reducedMotionPreference }),
      setHighContrast: (highContrast) => set({ highContrast }),
      setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
      setAutoHints: (autoHints) => set({ autoHints }),
      setShowLabels: (showLabels) => set({ showLabels }),
      toggleLabels: () => set((state) => ({ showLabels: !state.showLabels })),

      updateProfile: (partial) =>
        set((state) => ({
          profile: { ...state.profile, ...partial },
        })),

      toggleNotification: (key) =>
        set((state) => ({
          notifications: {
            ...state.notifications,
            [key]: !state.notifications[key],
          },
        })),

      getEffectiveTier: () => {
        const { graphicsMode, autoResolvedTier } = get();
        return graphicsMode === 'auto' ? autoResolvedTier : graphicsMode;
      },

      resetPreferences: () => {
        const fresh = detectHardwareTier();
        set({
          graphicsMode: 'auto',
          autoResolvedTier: fresh.tier,
          classic2DMode: false,
          themePreference: 'observatory',
          reducedMotionPreference: 'system',
          highContrast: false,
          soundEnabled: true,
          autoHints: true,
          profile: {
            displayName: '',
            grade: '',
            email: '',
          },
          perfToast: null,
        });
      },
    }),
    {
      name: 'aurora-lab-settings-v1',
      partialize: (state) => ({
        graphicsMode: state.graphicsMode,
        classic2DMode: state.classic2DMode,
        themePreference: state.themePreference,
        reducedMotionPreference: state.reducedMotionPreference,
        highContrast: state.highContrast,
        soundEnabled: state.soundEnabled,
        autoHints: state.autoHints,
        profile: state.profile,
        notifications: state.notifications,
      }),
    }
  )
);
