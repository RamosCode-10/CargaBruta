import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WaterState {
  dailyHistory: Record<string, number>;
  addWater: (amount: number) => void;
  resetToday: () => void;
}

// FUNÇÃO CORRIGIDA: Pega a data local do celular, não a de Londres (UTC)
const getTodayKey = () => {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().split('T')[0];
};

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
