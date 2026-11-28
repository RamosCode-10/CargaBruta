const pad = (n: number) => String(n).padStart(2, '0');

/** Data LOCAL no formato YYYY-MM-DD (sem usar UTC). */
export const toDateKey = (date: Date = new Date()): string =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export const getTodayKey = (): string => toDateKey();

/**
 * Ofensiva: dias seguidos com treino.
 * Se ainda não treinou hoje, a contagem segue valendo a partir de ontem.
 */
export const getStreak = (sessions: { date: string }[]): number => {
  const trained = new Set(sessions.map((s) => toDateKey(new Date(s.date))));
  const day = new Date();
  if (!trained.has(toDateKey(day))) day.setDate(day.getDate() - 1);

  let streak = 0;
  while (trained.has(toDateKey(day))) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
};

/** Chaves (YYYY-MM-DD) da semana atual, de segunda a domingo. */
export const getWeekKeys = (): string[] => {
  const today = new Date();
  const offset = (today.getDay() + 6) % 7; // segunda = 0
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - offset + i);
    return toDateKey(d);
  });
};
