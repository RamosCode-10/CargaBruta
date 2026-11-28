import { Capacitor } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';

const ASKED_KEY = 'carga-bruta-notif-asked';

/** True só no app nativo e com a permissão já concedida. */
export const canNotify = async (): Promise<boolean> => {
  if (!Capacitor.isNativePlatform()) return false;
  const perm = await LocalNotifications.checkPermissions();
  return perm.display === 'granted';
};

/** Pede a permissão de notificação uma única vez (na primeira abertura). */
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
