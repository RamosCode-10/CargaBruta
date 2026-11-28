import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getTodayKey } from '../lib/date';

interface WaterState {
  dailyHistory: Record<string, number>;
  addWater: (amount: number) => void;
  resetToday: () => void;
}

export const useWaterStore = create<WaterState>()(
  persist(
    (set) => ({
      dailyHistory: {},

      addWater: (amount) => set((state) => {
        const today = getTodayKey();
        return {
          dailyHistory: { ...state.dailyHistory, [today]: (state.dailyHistory[today] || 0) + amount },
        };
      }),

      resetToday: () => set((state) => ({
        dailyHistory: { ...state.dailyHistory, [getTodayKey()]: 0 },
      })),
    }),
    { name: 'carga-bruta-water' }
  )
);
