import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { canNotify } from './notifications';

export interface WorkoutReminder {
  enabled: boolean;
  days: number[];
  time: string;
}

export const DEFAULT_WORKOUT_REMINDER: WorkoutReminder = {
  enabled: false,
  days: [2, 4, 6],
  time: '18:00',
};

export const WEEK_DAYS = [
  { weekday: 2, short: 'SEG' },
  { weekday: 3, short: 'TER' },
  { weekday: 4, short: 'QUA' },
  { weekday: 5, short: 'QUI' },
  { weekday: 6, short: 'SEX' },
  { weekday: 7, short: 'SÁB' },
  { weekday: 1, short: 'DOM' },
];

const BASE_ID = 7000;
const CHANNEL = 'workout-reminder';

export const parseTime = (time: string): { hour: number; minute: number } | null => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour > 23 || minute > 59) return null;
  return { hour, minute };
};

export const describeDays = (days: number[]): string =>
  WEEK_DAYS.filter((d) => days.includes(d.weekday))
    .map((d) => d.short)
    .join(' · ');

export const syncWorkoutReminders = async (r: WorkoutReminder): Promise<void> => {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await LocalNotifications.cancel({
      notifications: WEEK_DAYS.map((d) => ({ id: BASE_ID + d.weekday })),
    });
    if (!r.enabled || !(await canNotify())) return;

    const time = parseTime(r.time);
    const days = WEEK_DAYS.filter((d) => r.days.includes(d.weekday));
    if (!time || days.length === 0) return;

    await LocalNotifications.createChannel({
      id: CHANNEL,
      name: 'Lembrete de treino',
      description: 'Aviso nos dias e no horário escolhidos para treinar',
      importance: 4,
      visibility: 1,
    });
    await LocalNotifications.schedule({
      notifications: days.map((d) => ({
        id: BASE_ID + d.weekday,
        title: '🏋️ HORA DE TREINAR',
        body: 'A missão de hoje está te esperando, Operador!',
        channelId: CHANNEL,
        schedule: { on: { weekday: d.weekday, hour: time.hour, minute: time.minute }, allowWhileIdle: true },
      })),
    });
  } catch {}
};
