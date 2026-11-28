import { LocalNotifications } from '@capacitor/local-notifications';
import type { WorkoutSession } from '../store/useHistoryStore';
import { getStreak } from './date';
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

export const ACHIEVEMENTS: Achievement[] = [
  { id: 1, title: 'Primeiro Sangue', goal: 'Conclua seu primeiro treino.', unlockedMsg: 'Você concluiu seu primeiro treino!', isUnlocked: (s) => s.length >= 1 },
  { id: 2, title: 'Máquina de Guerra', goal: 'Conclua 10 treinos.', unlockedMsg: '10 treinos concluídos! Você é uma máquina.', isUnlocked: (s) => s.length >= 10 },
  { id: 3, title: 'Cavalo de Aço', goal: 'Levante um total de 10.000 kg.', unlockedMsg: '10.000 kg levantados no total! Monstro.', isUnlocked: (s) => totalVolume(s) >= 10000 },
  { id: 4, title: 'Inabalável', goal: 'Mantenha uma ofensiva de 3 dias.', unlockedMsg: 'Ofensiva de 3 dias! Ninguém te para.', isUnlocked: (s) => getStreak(s) >= 3 },
  { id: 5, title: 'Linha de Frente', goal: 'Alcance o nível 10.', unlockedMsg: 'Nível 10 alcançado! Você agora é Soldado.', isLevel: true, isUnlocked: (s) => levelOf(s) >= 10 },
  { id: 6, title: 'Oficial de Elite', goal: 'Alcance o nível 50.', unlockedMsg: 'Nível 50 alcançado! Você agora é Tenente.', isLevel: true, isUnlocked: (s) => levelOf(s) >= 50 },
  { id: 7, title: 'Lenda Viva', goal: 'Alcance o nível 100.', unlockedMsg: 'Nível 100 alcançado! Você é uma lenda.', isLevel: true, isUnlocked: (s) => levelOf(s) >= 100 },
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
