import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_WATER_REMINDER, type WaterReminder } from '../lib/waterReminder';

export const WATER_ML_PER_KG = 35;

interface UserData {
  name: string;
  weight: number;
  height: number;
  waterGoal: number;
}

interface UserState extends UserData {
  isOnboarded: boolean;
  photo: string;
  waterReminder: WaterReminder;
  setWaterReminder: (patch: Partial<WaterReminder>) => void;
  setUser: (name: string, weight: number, height: number) => void;
  updateUser: (data: UserData) => void;
  setPhoto: (photo: string) => void;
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
      photo: '',
      waterReminder: DEFAULT_WATER_REMINDER,

      setUser: (name, weight, height) =>
        set({ name, weight, height, isOnboarded: true, waterGoal: Math.round(weight * WATER_ML_PER_KG) }),

      updateUser: (data) => set(data),

      setPhoto: (photo) => set({ photo }),

      setWaterReminder: (patch) =>
        set((state) => ({ waterReminder: { ...state.waterReminder, ...patch } })),

      clearUser: () => set({ name: '', weight: 0, height: 0, isOnboarded: false, waterGoal: 0, photo: '', waterReminder: DEFAULT_WATER_REMINDER }),
    }),
    { name: 'carga-bruta-user' }
  )
);
