import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  restTime: number; // <-- Novo campo: Tempo de descanso em segundos
}

export interface Routine {
  id: string;
  name: string;
  exercises: Exercise[];
}

interface RoutineState {
  routines: Routine[];
  activeRoutineId: string | null;
  addRoutine: (name: string) => string;
  addExercise: (routineId: string, exercise: Omit<Exercise, 'id'>) => void;
  removeExercise: (routineId: string, exerciseId: string) => void;
  setActiveRoutine: (routineId: string) => void;
  deleteRoutine: (routineId: string) => void;
}

export const useRoutineStore = create<RoutineState>()(
  persist(
    (set) => ({
      routines: [],
      activeRoutineId: null,

      addRoutine: (name) => {
        const id = crypto.randomUUID();
        set((state) => ({
          routines: [...state.routines, { id, name, exercises: [] }]
        }));
        return id;
      },

      addExercise: (routineId, exercise) => {
        const newExercise = { ...exercise, id: crypto.randomUUID() };
        set((state) => ({
          routines: state.routines.map(r => 
            r.id === routineId ? { ...r, exercises: [...r.exercises, newExercise] } : r
          )
        }));
      },

      removeExercise: (routineId, exerciseId) => {
        set((state) => ({
          routines: state.routines.map(r => 
            r.id === routineId ? { ...r, exercises: r.exercises.filter(e => e.id !== exerciseId) } : r
          )
        }));
      },

      setActiveRoutine: (routineId) => set({ activeRoutineId: routineId }),

      deleteRoutine: (routineId) => set((state) => ({
        routines: state.routines.filter(r => r.id !== routineId),
        activeRoutineId: state.activeRoutineId === routineId ? null : state.activeRoutineId
      })),
    }),
    { name: 'carga-bruta-routines' }
  )
);
