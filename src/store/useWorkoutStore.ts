import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface WorkoutState {
  completedSets: Record<string, { reps: number; weight: number }>;
  setCompleted: (exerciseId: number, setId: number, reps: number, weight: number) => void;
  removeCompleted: (exerciseId: number, setId: number) => void;
  resetWorkout: () => void;
}

export const useWorkoutStore = create<WorkoutState>()(
  persist(
    (set) => ({
      completedSets: {},
      
      setCompleted: (exerciseId, setId, reps, weight) => 
        set((state) => ({
          completedSets: {
            ...state.completedSets,
            [`${exerciseId}-${setId}`]: { reps, weight }
          }
        })),

      removeCompleted: (exerciseId, setId) =>
        set((state) => {
          const newSets = { ...state.completedSets };
          delete newSets[`${exerciseId}-${setId}`];
          return { completedSets: newSets };
        }),

      resetWorkout: () => set({ completedSets: {} }),
    }),
    {
      name: 'carga-bruta-workout', // Nome que fica salvo no celular
    }
  )
);
