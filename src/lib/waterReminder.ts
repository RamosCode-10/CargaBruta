import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { canNotify } from './notifications';

export interface WaterReminder {
  enabled: boolean;
  start: string;
  end: string;
  intervalHours: number;
}

export const DEFAULT_WATER_REMINDER: WaterReminder = {
  enabled: false,
  start: '08:00',
  end: '22:00',
  intervalHours: 2,
};

export const INTERVAL_OPTIONS = [1, 2, 3];

const BASE_ID = 8000;
const MAX_SLOTS = 24;
const CHANNEL = 'water-reminder';

export interface Slot {
  hour: number;
  minute: number;
}

const toMinutes = (time: string): number => {
  if (!/^\d{1,2}:\d{2}$/.test(time)) return NaN;
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
};

export const getWaterSlots = (r: WaterReminder): Slot[] => {
  const start = toMinutes(r.start);
  const end = toMinutes(r.end);
  const step = r.intervalHours * 60;
  if (!Number.isFinite(start) || !Number.isFinite(end) || step <= 0 || end < start) return [];

  const slots: Slot[] = [];
  for (let t = start; t <= end && slots.length < MAX_SLOTS; t += step) {
    slots.push({ hour: Math.floor(t / 60), minute: t % 60 });
  }
  return slots;
};

export const formatSlot = (s: Slot): string =>
  `${String(s.hour).padStart(2, '0')}:${String(s.minute).padStart(2, '0')}`;

export const getWaterPerReminder = (goal: number, count: number): number =>
  count > 0 && goal > 0 ? Math.max(50, Math.ceil(goal / count / 50) * 50) : 0;

export const ensureNotifyPermission = async (): Promise<boolean> => {
  if (!Capacitor.isNativePlatform()) return false;
  try {
    let perm = await LocalNotifications.checkPermissions();
    if (perm.display !== 'granted') perm = await LocalNotifications.requestPermissions();
    return perm.display === 'granted';
  } catch {
    return false;
  }
};

export const syncWaterReminders = async (r: WaterReminder, goal: number): Promise<void> => {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await LocalNotifications.cancel({
      notifications: Array.from({ length: MAX_SLOTS }, (_, i) => ({ id: BASE_ID + 1 + i })),
    });
    if (!r.enabled || !(await canNotify())) return;

    const slots = getWaterSlots(r);
    if (slots.length === 0) return;
    const ml = getWaterPerReminder(goal, slots.length);

    await LocalNotifications.createChannel({
      id: CHANNEL,
      name: 'Lembretes de água',
      description: 'Avisos para beber água ao longo do dia',
      importance: 3,
      visibility: 1,
    });
    await LocalNotifications.schedule({
      notifications: slots.map((s, i) => ({
        id: BASE_ID + 1 + i,
        title: '💧 HORA DE HIDRATAR',
        body: ml > 0 ? `Beba uns ${ml} ml agora, Operador!` : 'Beba água agora, Operador!',
        channelId: CHANNEL,
        schedule: { on: { hour: s.hour, minute: s.minute }, allowWhileIdle: true },
      })),
    });
  } catch {}
};
