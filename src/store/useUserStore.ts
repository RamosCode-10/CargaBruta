import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserState {
  name: string;
  weight: number;
  height: number;
  isOnboarded: boolean;
  waterGoal: number; // Meta diária de água em ml
  setUser: (name: string, weight: number, height: number) => void;
  clearUser: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      name: '',
      weight: 0,
      height: 0,
      isOnboarded: false,
      waterGoal: 0,
      
      setUser: (name, weight, height) => {
        // Cálculo da água: 35ml por kg de peso corporal (padrão para quem treina)
        const calculatedGoal = Math.round(weight * 35); 
        set({ name, weight, height, isOnboarded: true, waterGoal: calculatedGoal });
      },
      
      clearUser: () => set({ name: '', weight: 0, height: 0, isOnboarded: false, waterGoal: 0 }),
    }),
    {
      name: 'carga-bruta-user',
    }
  )
);
