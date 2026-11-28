import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  restTime: number; // segundos
  note?: string; // anotação do exercício nesta ficha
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
  setExerciseNote: (routineId: string, exerciseId: string, note: string) => void;
  updateExercise: (routineId: string, exerciseId: string, patch: Partial<Omit<Exercise, 'id'>>) => void;
  moveExercise: (routineId: string, exerciseId: string, direction: -1 | 1) => void;
  renameRoutine: (routineId: string, name: string) => void;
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

      setExerciseNote: (routineId, exerciseId, note) => {
        set((state) => ({
          routines: state.routines.map((r) =>
            r.id === routineId
              ? { ...r, exercises: r.exercises.map((e) => (e.id === exerciseId ? { ...e, note: note || undefined } : e)) }
              : r
          ),
        }));
      },

      updateExercise: (routineId, exerciseId, patch) => {
        set((state) => ({
          routines: state.routines.map((r) =>
            r.id === routineId
              ? { ...r, exercises: r.exercises.map((e) => (e.id === exerciseId ? { ...e, ...patch } : e)) }
              : r
          ),
        }));
      },

      moveExercise: (routineId, exerciseId, direction) => {
        set((state) => ({
          routines: state.routines.map((r) => {
            if (r.id !== routineId) return r;
            const i = r.exercises.findIndex((e) => e.id === exerciseId);
            const j = i + direction;
            if (i < 0 || j < 0 || j >= r.exercises.length) return r;
            const list = [...r.exercises];
            [list[i], list[j]] = [list[j], list[i]];
            return { ...r, exercises: list };
          }),
        }));
      },

      renameRoutine: (routineId, name) => {
        set((state) => ({
          routines: state.routines.map((r) => (r.id === routineId ? { ...r, name } : r)),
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
