import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useTourStore = create(
  persist(
    (set) => ({
      tourSeen: false,
      tourOpen: false,
      markTourSeen: () => set({ tourSeen: true, tourOpen: false }),
      replayTour: () => set({ tourOpen: true }),
    }),
    {
      name: 'aurora-tour-v1',
      partialize: (s) => ({ tourSeen: s.tourSeen }),
    }
  )
);
