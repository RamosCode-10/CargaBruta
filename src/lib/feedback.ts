import { Capacitor } from '@capacitor/core';
import { Haptics } from '@capacitor/haptics';

let audioCtx: AudioContext | null = null;

/** Chamar dentro de um toque do usuário (ex.: ao marcar uma série) para liberar o áudio. */
export const unlockAudio = (): void => {
  try {
    audioCtx ??= new AudioContext();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
  } catch {
    // sem suporte a áudio: segue sem som
  }
};

const playBeeps = (): void => {
  const ctx = audioCtx;
  if (!ctx) return;
  const t0 = ctx.currentTime;
  [0, 0.25, 0.5].forEach((offset) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, t0 + offset);
    gain.gain.exponentialRampToValueAtTime(0.4, t0 + offset + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + offset + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0 + offset);
    osc.stop(t0 + offset + 0.2);
  });
};

const vibrate = async (): Promise<void> => {
  try {
    if (Capacitor.isNativePlatform()) {
      await Haptics.vibrate({ duration: 500 });
    } else {
      navigator.vibrate?.([300, 100, 300]);
    }
  } catch {
    // sem vibração: segue sem
  }
};

/** Avisa que o descanso acabou: 3 bips + vibração. */
export const restFinishedFeedback = (): void => {
  playBeeps();
  void vibrate();
};
