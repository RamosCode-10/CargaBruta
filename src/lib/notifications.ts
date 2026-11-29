import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const ASKED_KEY = 'carga-bruta-notif-asked';

export const canNotify = async (): Promise<boolean> => {
  if (!Capacitor.isNativePlatform()) return false;
  const perm = await LocalNotifications.checkPermissions();
  return perm.display === 'granted';
};

export const askNotificationPermissionOnce = async (): Promise<void> => {
  if (!Capacitor.isNativePlatform()) return;
  if (localStorage.getItem(ASKED_KEY)) return;

  try {
    const perm = await LocalNotifications.checkPermissions();
    if (perm.display === 'prompt' || perm.display === 'prompt-with-rationale') {
      await LocalNotifications.requestPermissions();
    }
  } finally {
    localStorage.setItem(ASKED_KEY, '1');
  }
};

const REST_ID = 9001;
const REST_CHANNEL = 'rest-timer';

export const scheduleRestNotification = async (seconds: number): Promise<void> => {
  if (seconds <= 0 || !(await canNotify())) return;
  try {
    await LocalNotifications.createChannel({
      id: REST_CHANNEL,
      name: 'Fim do descanso',
      description: 'Avisa quando o descanso entre séries termina',
      importance: 4,
      visibility: 1,
      vibration: true,
    });
    await LocalNotifications.schedule({
      notifications: [
        {
          id: REST_ID,
          title: '🔥 DESCANSO ACABOU',
          body: 'Hora da próxima série, Operador!',
          channelId: REST_CHANNEL,
          schedule: { at: new Date(Date.now() + seconds * 1000), allowWhileIdle: true },
        },
      ],
    });
  } catch {}
};

export const cancelRestNotification = async (): Promise<void> => {
  if (!Capacitor.isNativePlatform()) return;
  try {
    await LocalNotifications.cancel({ notifications: [{ id: REST_ID }] });
    await LocalNotifications.removeDeliveredNotifications({ notifications: [{ id: REST_ID }] });
  } catch {}
};
