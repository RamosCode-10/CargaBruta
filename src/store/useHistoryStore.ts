import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SetLog {
  exerciseId: string;
  exerciseName: string;
  reps: number;
  weight: number;
}

export interface WorkoutSession {
  id: string;
  routineName: string;
  date: string;
  totalVolume: number;
  totalSets: number;
  durationMinutes: number;
  details?: SetLog[];
}

interface HistoryState {
  sessions: WorkoutSession[];
  addSession: (session: Omit<WorkoutSession, 'id'>) => void;
  clearHistory: () => void;
  getLastWeightForExercise: (exerciseId: string) => number | null;
  getAllPRs: () => Record<string, number>; // Nova função
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      sessions: [],
      
      addSession: (session) => set((state) => ({
        sessions: [...state.sessions, { ...session, id: crypto.randomUUID() }]
      })),
      
      clearHistory: () => set({ sessions: [] }),
      
      getLastWeightForExercise: (exerciseId: string) => {
        const { sessions } = get();
        for (let i = sessions.length - 1; i >= 0; i--) {
          const session = sessions[i];
          if (session.details) {
            const sets = session.details.filter(d => d.exerciseId === exerciseId);
            if (sets.length > 0) {
              const maxWeight = Math.max(...sets.map(s => s.weight));
              if (maxWeight > 0) return maxWeight;
            }
          }
        }
        return null;
      },

      // Nova função: Varre todo o histórico e pega o maior peso por exercício
      getAllPRs: () => {
        const { sessions } = get();
        const prs: Record<string, number> = {};

        sessions.forEach(session => {
          if (session.details) {
            session.details.forEach(set => {
              const currentPR = prs[set.exerciseName] || 0;
              if (set.weight > currentPR) {
                prs[set.exerciseName] = set.weight;
              }
            });
          }
        });

        return prs;
      }
    }),
    { name: 'carga-bruta-history' }
  )
);
