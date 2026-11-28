import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WaterState {
  // Formato: { "2023-10-25": 2500, "2023-10-26": 3000 }
  dailyHistory: Record<string, number>;
  addWater: (amount: number) => void;
  resetToday: () => void;
}

const getTodayKey = () => new Date().toISOString().split('T')[0];

export const useWaterStore = create<WaterState>()(
  persist(
    (set) => ({
      dailyHistory: {},
      
      addWater: (amount) => set((state) => {
        const today = getTodayKey();
        const currentAmount = state.dailyHistory[today] || 0;
        return {
          dailyHistory: {
            ...state.dailyHistory,
            [today]: currentAmount + amount
          }
        };
      }),

      resetToday: () => set((state) => {
        const today = getTodayKey();
        return {
          dailyHistory: {
            ...state.dailyHistory,
            [today]: 0
          }
        };
      }),
    }),
    { name: 'carga-bruta-water' }
  )
);
