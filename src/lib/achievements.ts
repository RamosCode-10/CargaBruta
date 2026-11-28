import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import type { WorkoutSession } from '../store/useHistoryStore';

// Calcula a ofensiva (mesma lógica da Home e do Perfil)
export const getStreak = (sessions: WorkoutSession[]): number => {
  if (sessions.length === 0) return 0;
  const uniqueDates = Array.from(new Set(sessions.map((s) => s.date.split('T')[0]))).sort().reverse();
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  for (let i = 0; i < uniqueDates.length; i++) {
    const sessionDate = new Date(uniqueDates[i] + 'T00:00:00');
    const diffDays = Math.floor((today.getTime() - sessionDate.getTime()) / (1000 * 3600 * 24));
    if (diffDays === streak) streak++;
    else if (diffDays > streak) break;
  }
  return streak;
};

interface Achievement {
  id: number;
  title: string;
  desc: string;
  isUnlocked: (sessions: WorkoutSession[]) => boolean;
}

// Definição das conquistas (mesmos critérios da tela de Conquistas)
const ACHIEVEMENTS: Achievement[] = [
  { id: 1, title: 'Primeiro Sangue', desc: 'Você concluiu seu primeiro treino!', isUnlocked: (s) => s.length >= 1 },
  { id: 2, title: 'Máquina de Guerra', desc: '10 treinos concluídos! Você é uma máquina.', isUnlocked: (s) => s.length >= 10 },
  { id: 3, title: 'Cavalo de Aço', desc: '10.000 kg levantados no total! Monstro.', isUnlocked: (s) => s.reduce((acc, curr) => acc + curr.totalVolume, 0) >= 10000 },
  { id: 4, title: 'Inabalável', desc: 'Ofensiva de 3 dias! Ninguém te para.', isUnlocked: (s) => getStreak(s) >= 3 },
];

export const checkAchievements = async (before: WorkoutSession[], after: WorkoutSession[]): Promise<void> => {
  // Descobre quais conquistas foram desbloqueadas AGORA
  const newOnes = ACHIEVEMENTS.filter((a) => !a.isUnlocked(before) && a.isUnlocked(after));
  if (newOnes.length === 0) return;

  // Se estiver no navegador, ignora a notificação nativa
  if (!Capacitor.isNativePlatform()) return;

  let perm = await LocalNotifications.checkPermissions();
  if (perm.display !== 'granted') {
    perm = await LocalNotifications.requestPermissions();
  }
  if (perm.display !== 'granted') return;

  await LocalNotifications.schedule({
    notifications: newOnes.map((a) => ({
      id: a.id,
      title: '🏆 CONQUISTA DESBLOQUEADA!',
      body: `${a.title}: ${a.desc}`,
      isExactNotification: false, // Evita pedir permissão de alarme
    })),
  });
};
