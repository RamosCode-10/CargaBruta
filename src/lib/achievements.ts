import { LocalNotifications } from '@capacitor/local-notifications';
import type { WorkoutSession } from '../store/useHistoryStore';
import { toDateKey } from './date';
import { canNotify } from './notifications';
import { computeXp, getStatus, type PlayerStatus } from './xp';
import { useWaterStore } from '../store/useWaterStore';
import { useUserStore } from '../store/useUserStore';

export interface Achievement {
  id: number;
  title: string;
  goal: string; // como desbloquear (tela de Conquistas)
  unlockedMsg: string; // mensagem da notificação
  isUnlocked: (sessions: WorkoutSession[]) => boolean;
  isLevel?: boolean; // conquista de nível: não dá XP (evita ciclo)
}

const totalVolume = (s: WorkoutSession[]) => s.reduce((acc, cur) => acc + cur.totalVolume, 0);

const byDate = (s: WorkoutSession[]) =>
  [...s].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

/** Maior ofensiva já alcançada (não zera se você parar de treinar). */
const bestStreak = (s: WorkoutSession[]): number => {
  const days = [...new Set(s.map((x) => toDateKey(new Date(x.date))))].sort();
  let best = 0;
  let run = 0;
  let prev: Date | null = null;
  for (const key of days) {
    const [y, m, d] = key.split('-').map(Number);
    const cur = new Date(y, m - 1, d);
    if (prev) {
      const next = new Date(prev);
      next.setDate(next.getDate() + 1);
      run = toDateKey(next) === key ? run + 1 : 1;
    } else {
      run = 1;
    }
    best = Math.max(best, run);
    prev = cur;
  }
  return best;
};

/** Quantas vezes você bateu uma carga anterior (a 1ª vez de um exercício não conta). */
const countPRs = (s: WorkoutSession[]): number => {
  const best: Record<string, number> = {};
  let prs = 0;
  for (const session of byDate(s)) {
    const sessionBest: Record<string, number> = {};
    session.details?.forEach((d) => {
      if (d.weight > (sessionBest[d.exerciseName] ?? 0)) sessionBest[d.exerciseName] = d.weight;
    });
    for (const [name, w] of Object.entries(sessionBest)) {
      if ((best[name] ?? 0) > 0 && w > best[name]) prs++;
      if (w > (best[name] ?? 0)) best[name] = w;
    }
  }
  return prs;
};

/** Dias em que a meta de água foi batida. */
const waterDaysHit = (): number => {
  const goal = useUserStore.getState().waterGoal;
  if (goal <= 0) return 0;
  return (Object.values(useWaterStore.getState().dailyHistory) as number[]).filter((ml) => ml >= goal).length;
};

const hourOf = (x: WorkoutSession) => new Date(x.date).getHours();

export const ACHIEVEMENTS: Achievement[] = [
  { id: 1, title: 'Primeiro Sangue', goal: 'Conclua seu primeiro treino.', unlockedMsg: 'Você concluiu seu primeiro treino!', isUnlocked: (s) => s.length >= 1 },
  { id: 2, title: 'Máquina de Guerra', goal: 'Conclua 10 treinos.', unlockedMsg: '10 treinos concluídos! Você é uma máquina.', isUnlocked: (s) => s.length >= 10 },
  { id: 3, title: 'Cavalo de Aço', goal: 'Levante um total de 10.000 kg.', unlockedMsg: '10.000 kg levantados no total! Monstro.', isUnlocked: (s) => totalVolume(s) >= 10000 },
  { id: 4, title: 'Inabalável', goal: 'Mantenha uma ofensiva de 3 dias.', unlockedMsg: 'Ofensiva de 3 dias! Ninguém te para.', isUnlocked: (s) => bestStreak(s) >= 3 },
  { id: 5, title: 'Linha de Frente', goal: 'Alcance o nível 10.', unlockedMsg: 'Nível 10 alcançado! Você agora é Soldado.', isLevel: true, isUnlocked: (s) => levelOf(s) >= 10 },
  { id: 6, title: 'Oficial de Elite', goal: 'Alcance o nível 50.', unlockedMsg: 'Nível 50 alcançado! Você agora é Tenente.', isLevel: true, isUnlocked: (s) => levelOf(s) >= 50 },
  { id: 7, title: 'Lenda Viva', goal: 'Alcance o nível 100.', unlockedMsg: 'Nível 100 alcançado! Você é uma lenda.', isLevel: true, isUnlocked: (s) => levelOf(s) >= 100 },
  { id: 8, title: 'Rotina de Ferro', goal: 'Conclua 30 treinos.', unlockedMsg: '30 treinos concluídos! Disciplina de ferro.', isUnlocked: (s) => s.length >= 30 },
  { id: 9, title: 'Veterano de Guerra', goal: 'Conclua 100 treinos.', unlockedMsg: '100 treinos concluídos! Veterano de guerra.', isUnlocked: (s) => s.length >= 100 },
  { id: 10, title: 'Rolo Compressor', goal: 'Levante um total de 50.000 kg.', unlockedMsg: '50.000 kg levantados no total!', isUnlocked: (s) => totalVolume(s) >= 50000 },
  { id: 11, title: 'Tanque de Guerra', goal: 'Levante um total de 100.000 kg.', unlockedMsg: '100.000 kg levantados! Nada te para.', isUnlocked: (s) => totalVolume(s) >= 100000 },
  { id: 12, title: 'Semana de Combate', goal: 'Alcance uma ofensiva de 7 dias.', unlockedMsg: 'Ofensiva de 7 dias! Semana completa.', isUnlocked: (s) => bestStreak(s) >= 7 },
  { id: 13, title: 'Mês de Ferro', goal: 'Alcance uma ofensiva de 30 dias.', unlockedMsg: 'Ofensiva de 30 dias! Mês de ferro.', isUnlocked: (s) => bestStreak(s) >= 30 },
  { id: 14, title: 'Quebra-Recordes', goal: 'Bata 5 recordes de carga.', unlockedMsg: '5 recordes batidos! Você está evoluindo.', isUnlocked: (s) => countPRs(s) >= 5 },
  { id: 15, title: 'Recordista', goal: 'Bata 25 recordes de carga.', unlockedMsg: '25 recordes batidos! Máquina de evolução.', isUnlocked: (s) => countPRs(s) >= 25 },
  { id: 16, title: 'Dia de Carga', goal: 'Levante 5.000 kg em um único treino.', unlockedMsg: '5.000 kg em um só treino! Dia pesado.', isUnlocked: (s) => s.some((x) => x.totalVolume >= 5000) },
  { id: 17, title: 'Sem Dó', goal: 'Faça 30 séries em um único treino.', unlockedMsg: '30 séries em um só treino! Sem dó.', isUnlocked: (s) => s.some((x) => x.totalSets >= 30) },
  { id: 18, title: 'Maratona', goal: 'Treine por 90 minutos ou mais em uma sessão.', unlockedMsg: 'Treino de 90 minutos ou mais! Maratona.', isUnlocked: (s) => s.some((x) => x.durationMinutes >= 90) },
  { id: 19, title: 'Madrugador', goal: 'Conclua um treino antes das 6h.', unlockedMsg: 'Treino antes das 6h! Madrugador.', isUnlocked: (s) => s.some((x) => hourOf(x) < 6) },
  { id: 20, title: 'Turno da Noite', goal: 'Conclua um treino depois das 22h.', unlockedMsg: 'Treino depois das 22h! Turno da noite.', isUnlocked: (s) => s.some((x) => hourOf(x) >= 22) },
  { id: 21, title: 'Cantil Cheio', goal: 'Bata a meta de água em 1 dia.', unlockedMsg: 'Meta de água batida!', isUnlocked: () => waterDaysHit() >= 1 },
  { id: 22, title: 'Hidratação de Elite', goal: 'Bata a meta de água em 30 dias.', unlockedMsg: '30 dias com a meta de água batida!', isUnlocked: () => waterDaysHit() >= 30 },
  { id: 23, title: 'Cabo de Esquadra', goal: 'Alcance o nível 20.', unlockedMsg: 'Nível 20 alcançado! Você agora é Cabo.', isLevel: true, isUnlocked: (s) => levelOf(s) >= 20 },
  { id: 24, title: 'Sargento de Ferro', goal: 'Alcance o nível 30.', unlockedMsg: 'Nível 30 alcançado! Você agora é Sargento.', isLevel: true, isUnlocked: (s) => levelOf(s) >= 30 },
];

/** Notifica as conquistas desbloqueadas entre o histórico antes e depois do treino. */
export const checkAchievements = async (before: WorkoutSession[], after: WorkoutSession[]): Promise<void> => {
  const newOnes = ACHIEVEMENTS.filter((a) => !a.isUnlocked(before) && a.isUnlocked(after));
  if (newOnes.length === 0 || !(await canNotify())) return;

  await LocalNotifications.schedule({
    notifications: newOnes.map((a) => ({
      id: a.id,
      title: '🏆 CONQUISTA DESBLOQUEADA!',
      body: `${a.title}: ${a.unlockedMsg}`,
      isExactNotification: false, // evita pedir permissão de alarme exato
    })),
  });
};

/** XP, nível e patente a partir do histórico de treinos e da água. */
export const getPlayerStatus = (
  sessions: WorkoutSession[],
  dailyWater: Record<string, number>,
  waterGoal: number,
): PlayerStatus => {
  const baseUnlocked = ACHIEVEMENTS.filter((a) => !a.isLevel && a.isUnlocked(sessions)).length;
  return getStatus(computeXp(sessions, dailyWater, waterGoal, baseUnlocked));
};

const levelOf = (sessions: WorkoutSession[]): number =>
  getPlayerStatus(sessions, useWaterStore.getState().dailyHistory, useUserStore.getState().waterGoal).level;
