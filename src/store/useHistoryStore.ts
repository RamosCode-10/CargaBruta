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
  deleteSession: (id: string) => void;
  clearHistory: () => void;
  getLastSetWeights: (exerciseId: string) => number[];
  getAllPRs: () => Record<string, number>;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      sessions: [],
      
      addSession: (session) => set((state) => ({
        sessions: [...state.sessions, { ...session, id: crypto.randomUUID() }]
      })),
      
      deleteSession: (id) => set((state) => ({ sessions: state.sessions.filter((s) => s.id !== id) })),

      clearHistory: () => set({ sessions: [] }),
      
      // Cargas (na ordem das séries) do último treino em que o exercício teve carga
      getLastSetWeights: (exerciseId: string) => {
        const { sessions } = get();
        for (let i = sessions.length - 1; i >= 0; i--) {
          const weights = (sessions[i].details ?? [])
            .filter(d => d.exerciseId === exerciseId)
            .map(d => d.weight);
          if (weights.some(w => w > 0)) return weights;
        }
        return [];
      },

      // Maior peso já levantado por exercício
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
