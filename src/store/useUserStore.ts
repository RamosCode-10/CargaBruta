import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/** Meta de água sugerida: 35 ml por kg de peso corporal. */
export const WATER_ML_PER_KG = 35;

interface UserData {
  name: string;
  weight: number;
  height: number;
  waterGoal: number; // meta diária em ml
}

interface UserState extends UserData {
  isOnboarded: boolean;
  photo: string; // foto de perfil (data URL); vazio = sem foto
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

      setUser: (name, weight, height) =>
        set({ name, weight, height, isOnboarded: true, waterGoal: Math.round(weight * WATER_ML_PER_KG) }),

      updateUser: (data) => set(data),

      setPhoto: (photo) => set({ photo }),

      clearUser: () => set({ name: '', weight: 0, height: 0, isOnboarded: false, waterGoal: 0, photo: '' }),
    }),
    { name: 'carga-bruta-user' }
  )
);
