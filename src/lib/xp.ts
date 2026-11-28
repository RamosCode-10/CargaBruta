import type { WorkoutSession } from '../store/useHistoryStore';
import { toDateKey } from './date';

// ---------- Valores de XP (ajuste aqui) ----------
export const XP = {
  WORKOUT: 100, // treino concluído
  PR: 50, // cada novo recorde (máx. MAX_PRS_PER_WORKOUT por treino)
  STREAK_STEP: 10, // bônus por dia seguido de ofensiva...
  STREAK_MAX: 50, // ...até esse teto por dia
  WATER_DAY: 20, // meta de água do dia batida
  WATER_WEEK: 100, // semana (seg a dom) com a meta batida nos 7 dias
  ACHIEVEMENT: 50, // cada conquista "base" desbloqueada
};
/** Treino só rende XP com pelo menos esse número de séries concluídas. */
export const MIN_SETS_FOR_XP = 3;
const MAX_PRS_PER_WORKOUT = 5;

// ---------- Datas (chave YYYY-MM-DD local) ----------
const fromKey = (key: string): Date => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (key: string, n: number): string => {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toDateKey(d);
};
const mondayOf = (key: string): string => addDays(key, -((fromKey(key).getDay() + 6) % 7));

// ---------- XP dos treinos ----------
const sessionsXp = (sessions: WorkoutSession[]): number => {
  const ordered = [...sessions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Ofensiva: tamanho da sequência de dias treinados que termina em cada dia
  const days = [...new Set(ordered.map((s) => toDateKey(new Date(s.date))))].sort();
  const streakAt = new Map<string, number>();
  days.forEach((k) => streakAt.set(k, (streakAt.get(addDays(k, -1)) ?? 0) + 1));

  const best: Record<string, number> = {}; // maior carga por exercício até agora
  const bonusDays = new Set<string>();
  let xp = 0;

  for (const s of ordered) {
    const sessionBest: Record<string, number> = {};
    s.details?.forEach((d) => {
      if (d.weight > (sessionBest[d.exerciseName] ?? 0)) sessionBest[d.exerciseName] = d.weight;
    });

    if (s.totalSets >= MIN_SETS_FOR_XP) {
      xp += XP.WORKOUT;

      // Recorde = bateu uma carga anterior (a 1ª vez de um exercício não conta)
      let prs = 0;
      for (const [name, w] of Object.entries(sessionBest)) {
        if ((best[name] ?? 0) > 0 && w > best[name]) prs++;
      }
      xp += Math.min(prs, MAX_PRS_PER_WORKOUT) * XP.PR;

      // Bônus de ofensiva: uma vez por dia
      const day = toDateKey(new Date(s.date));
      if (!bonusDays.has(day)) {
        bonusDays.add(day);
        xp += Math.min(((streakAt.get(day) ?? 1) - 1) * XP.STREAK_STEP, XP.STREAK_MAX);
      }
    }

    for (const [name, w] of Object.entries(sessionBest)) {
      if (w > (best[name] ?? 0)) best[name] = w;
    }
  }
  return xp;
};

// ---------- XP da água ----------
const waterXp = (daily: Record<string, number>, goal: number): number => {
  if (goal <= 0) return 0;
  const hitDays = Object.keys(daily).filter((k) => daily[k] >= goal);
  const hit = new Set(hitDays);
  let xp = hitDays.length * XP.WATER_DAY;

  new Set(hitDays.map(mondayOf)).forEach((monday) => {
    const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
    if (week.every((k) => hit.has(k))) xp += XP.WATER_WEEK;
  });
  return xp;
};

export const computeXp = (
  sessions: WorkoutSession[],
  dailyWater: Record<string, number>,
  waterGoal: number,
  achievementCount = 0,
): number => sessionsXp(sessions) + waterXp(dailyWater, waterGoal) + achievementCount * XP.ACHIEVEMENT;

// ---------- Nível e patente ----------
const LEVEL_BASE = 150;
const LEVEL_STEP = 25;

/** XP total para ALCANÇAR o nível n. Nv.2 = 200, Nv.3 = 450, Nv.10 = 3.600, Nv.50 = 68.600, Nv.100 = 262.350. */
export const xpForLevel = (n: number): number => (n <= 1 ? 0 : (n - 1) * (LEVEL_BASE + LEVEL_STEP * n));

export const getLevel = (xp: number): number => {
  let level = 1;
  while (xpForLevel(level + 1) <= xp) level++;
  return level;
};

// Uma patente a cada 10 níveis (General a partir do nível 90)
const RANKS = ['Recruta', 'Soldado', 'Cabo', 'Sargento', 'Subtenente', 'Tenente', 'Capitão', 'Major', 'Coronel', 'General'];
export const getRank = (level: number): string => RANKS[Math.min(Math.floor(level / 10), RANKS.length - 1)];

export interface PlayerStatus {
  xp: number;
  level: number;
  rank: string;
  xpIntoLevel: number; // XP acumulado dentro do nível atual
  xpForNext: number; // XP que o nível atual pede pra chegar no próximo
  progress: number; // 0 a 100
}

export const getStatus = (xp: number): PlayerStatus => {
  const level = getLevel(xp);
  const floor = xpForLevel(level);
  const xpForNext = xpForLevel(level + 1) - floor;
  const xpIntoLevel = xp - floor;
  return { xp, level, rank: getRank(level), xpIntoLevel, xpForNext, progress: Math.min(100, (xpIntoLevel / xpForNext) * 100) };
};
