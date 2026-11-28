import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { toDateKey } from './date';

export interface ShareCardData {
  name: string;
  routineName: string;
  durationMinutes: number;
  totalVolume: number;
  totalSets: number;
  xpGained: number;
  level: number;
  rank: string;
  progress: number; // 0 a 100
  xpIntoLevel: number;
  xpForNext: number;
  prs: { name: string; weight: number }[];
  date: Date;
}

const W = 1080;
const H = 1350;
const C = {
  bg: '#0D0D0F',
  surface: '#1A1A1E',
  primary: '#FF4D00',
  text: '#F4F4F6',
  muted: '#8E8E93',
  success: '#00E676',
};
const HEADING = '"Barlow Condensed", "Arial Narrow", sans-serif';
const BODY = '"Inter", sans-serif';

type Ctx = CanvasRenderingContext2D & { letterSpacing?: string };

const spacing = (ctx: Ctx, px: number) => {
  ctx.letterSpacing = `${px}px`;
};

/** Reduz a fonte até o texto caber na largura máxima. */
const fitFont = (ctx: Ctx, text: string, weight: number, startPx: number, family: string, maxWidth: number) => {
  let px = startPx;
  ctx.font = `${weight} ${px}px ${family}`;
  while (px > 20 && ctx.measureText(text).width > maxWidth) {
    px -= 2;
    ctx.font = `${weight} ${px}px ${family}`;
  }
};

/** Corta o texto com reticências para caber na largura. */
const ellipsize = (ctx: Ctx, text: string, maxWidth: number): string => {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > maxWidth) t = t.slice(0, -1);
  return `${t.trimEnd()}…`;
};

const fmt = (n: number): string => Math.round(n).toLocaleString('pt-BR');

const loadFonts = async (): Promise<void> => {
  try {
    await Promise.all([
      document.fonts.load('800 100px "Barlow Condensed"'),
      document.fonts.load('700 100px "Barlow Condensed"'),
      document.fonts.load('600 30px "Inter"'),
      document.fonts.load('500 30px "Inter"'),
    ]);
  } catch {
    // segue com a fonte padrão
  }
};

/** Desenha o cartão "Missão cumprida" e devolve um data URL PNG. */
export const drawWorkoutCard = async (d: ShareCardData): Promise<string> => {
  await loadFonts();

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d') as Ctx | null;
  if (!ctx) throw new Error('canvas indisponível');

  // Fundo e faixas laranja
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.primary;
  ctx.fillRect(0, 0, W, 16);
  ctx.fillRect(0, H - 16, W, 16);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  // Operador
  const who = d.name.trim().toUpperCase();
  ctx.fillStyle = C.muted;
  ctx.font = `600 32px ${BODY}`;
  spacing(ctx, 8);
  ctx.fillText(ellipsize(ctx, who ? `OPERADOR · ${who}` : 'OPERADOR', W - 140), W / 2, 100);

  // Título
  spacing(ctx, 4);
  ctx.font = `800 170px ${HEADING}`;
  ctx.fillStyle = C.text;
  ctx.fillText('MISSÃO', W / 2, 270);
  ctx.fillStyle = C.success;
  ctx.fillText('CUMPRIDA', W / 2, 420);

  // Nome da ficha e data
  spacing(ctx, 2);
  ctx.fillStyle = C.primary;
  fitFont(ctx, d.routineName.toUpperCase(), 700, 64, HEADING, 900);
  ctx.fillText(d.routineName.toUpperCase(), W / 2, 490);
  spacing(ctx, 0);
  ctx.fillStyle = C.muted;
  ctx.font = `500 28px ${BODY}`;
  ctx.fillText(d.date.toLocaleDateString('pt-BR'), W / 2, 540);

  // Três números principais
  const stats = [
    { value: fmt(d.durationMinutes), label: 'MINUTOS', color: C.text },
    { value: fmt(d.totalVolume), label: 'VOLUME KG', color: C.primary },
    { value: fmt(d.totalSets), label: 'SÉRIES', color: C.text },
  ];
  const boxW = 300;
  const gap = 30;
  const startX = (W - (3 * boxW + 2 * gap)) / 2;
  stats.forEach((s, i) => {
    const x = startX + i * (boxW + gap);
    ctx.fillStyle = C.surface;
    ctx.fillRect(x, 580, boxW, 170);
    ctx.fillStyle = s.color;
    fitFont(ctx, s.value, 800, 92, HEADING, boxW - 30);
    ctx.fillText(s.value, x + boxW / 2, 670);
    ctx.fillStyle = C.muted;
    ctx.font = `600 24px ${BODY}`;
    spacing(ctx, 4);
    ctx.fillText(s.label, x + boxW / 2, 718);
    spacing(ctx, 0);
  });

  // XP, nível e patente
  const xpTop = 785;
  ctx.fillStyle = C.surface;
  ctx.fillRect(60, xpTop, W - 120, 200);
  ctx.strokeStyle = C.primary;
  ctx.lineWidth = 3;
  ctx.strokeRect(60, xpTop, W - 120, 200);

  ctx.textAlign = 'left';
  ctx.fillStyle = C.primary;
  ctx.font = `800 84px ${HEADING}`;
  ctx.fillText(`+${fmt(d.xpGained)} XP`, 90, xpTop + 92);

  ctx.textAlign = 'right';
  ctx.fillStyle = C.muted;
  ctx.font = `600 28px ${BODY}`;
  spacing(ctx, 3);
  ctx.fillText(`NV. ${d.level} · ${d.rank.toUpperCase()}`, W - 90, xpTop + 80);
  spacing(ctx, 0);

  const barX = 90;
  const barY = xpTop + 118;
  const barW = W - 180;
  ctx.fillStyle = C.bg;
  ctx.fillRect(barX, barY, barW, 36);
  ctx.fillStyle = C.primary;
  ctx.fillRect(barX + 4, barY + 4, Math.max(0, ((barW - 8) * Math.min(100, d.progress)) / 100), 28);

  ctx.fillStyle = C.muted;
  ctx.font = `600 22px ${BODY}`;
  ctx.fillText(`${fmt(d.xpIntoLevel)} / ${fmt(d.xpForNext)} XP`, W - 90, xpTop + 184);

  // Recordes (até 3)
  if (d.prs.length > 0) {
    ctx.textAlign = 'left';
    ctx.fillStyle = C.primary;
    ctx.font = `800 44px ${HEADING}`;
    spacing(ctx, 3);
    ctx.fillText('NOVOS RECORDES', 90, 1045);
    spacing(ctx, 0);

    d.prs.slice(0, 3).forEach((pr, i) => {
      const y = 1092 + i * 46;
      ctx.textAlign = 'right';
      ctx.fillStyle = C.primary;
      ctx.font = `800 40px ${HEADING}`;
      const weightText = `${fmt(pr.weight)} KG`;
      ctx.fillText(weightText, W - 90, y);
      const wWidth = ctx.measureText(weightText).width;

      ctx.textAlign = 'left';
      ctx.fillStyle = C.text;
      ctx.font = `600 30px ${BODY}`;
      ctx.fillText(ellipsize(ctx, pr.name.toUpperCase(), W - 180 - wWidth - 30), 90, y);
    });

    if (d.prs.length > 3) {
      ctx.textAlign = 'left';
      ctx.fillStyle = C.muted;
      ctx.font = `600 24px ${BODY}`;
      ctx.fillText(`+${d.prs.length - 3} recordes`, 90, 1220);
    }
  }

  // Rodapé
  ctx.textAlign = 'center';
  ctx.fillStyle = C.primary;
  ctx.font = `800 62px ${HEADING}`;
  spacing(ctx, 6);
  ctx.fillText('CARGABRUTA', W / 2, 1282);
  spacing(ctx, 3);
  ctx.fillStyle = C.muted;
  ctx.font = `500 24px ${BODY}`;
  ctx.fillText('TREINO SEM ANÚNCIOS · 100% OFFLINE', W / 2, 1316);

  return canvas.toDataURL('image/png');
};

export type ShareResult = 'shared' | 'cancelled' | 'downloaded' | 'error';

/** Gera o cartão do treino e abre o menu de compartilhar (WhatsApp, Instagram...). */
export const shareWorkoutCard = async (data: ShareCardData): Promise<ShareResult> => {
  try {
    const dataUrl = await drawWorkoutCard(data);
    const fileName = `cargabruta-treino-${toDateKey()}.png`;

    if (!Capacitor.isNativePlatform()) {
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = fileName;
      a.click();
      return 'downloaded';
    }

    const { uri } = await Filesystem.writeFile({
      path: fileName,
      data: dataUrl.split(',')[1],
      directory: Directory.Cache,
    });
    await Share.share({ text: 'Missão cumprida no CargaBruta! 🔥', dialogTitle: 'Compartilhar treino', files: [uri] });
    return 'shared';
  } catch (e) {
    if (/cancel/i.test(String((e as Error)?.message ?? e))) return 'cancelled';
    return 'error';
  }
};
