import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Clipboard } from '@capacitor/clipboard';
import { toDateKey } from './date';

// Chaves do localStorage que entram no backup (o treino em andamento fica de fora)
const KEYS = ['carga-bruta-user', 'carga-bruta-history', 'carga-bruta-routines', 'carga-bruta-water'];
const WORKOUT_KEY = 'carga-bruta-workout';
const BACKUP_ID = 'cargabruta-backup';

type BackupData = Record<string, unknown>;

/** Monta o texto JSON com todos os dados do app. */
export const buildBackup = (): string => {
  const data: BackupData = {};
  for (const key of KEYS) {
    const raw = localStorage.getItem(key);
    if (raw) data[key] = JSON.parse(raw);
  }
  return JSON.stringify({ app: BACKUP_ID, version: 1, exportedAt: new Date().toISOString(), data });
};

export type ExportResult = 'shared' | 'copied' | 'cancelled';

/** Gera o arquivo .json e abre o menu de compartilhar (Arquivos, Drive, WhatsApp...). */
export const exportBackup = async (): Promise<ExportResult> => {
  const json = buildBackup();
  const fileName = `cargabruta-backup-${toDateKey()}.json`;

  if (Capacitor.isNativePlatform()) {
    try {
      const { uri } = await Filesystem.writeFile({
        path: fileName,
        data: json,
        directory: Directory.Cache,
        encoding: Encoding.UTF8,
      });
      await Share.share({ title: 'Backup CargaBruta', dialogTitle: 'Salvar backup', files: [uri] });
      return 'shared';
    } catch (e) {
      if (/cancel/i.test(String((e as Error)?.message ?? e))) return 'cancelled';
      // qualquer outro erro: cai no plano B (copiar o texto)
    }
  }

  await Clipboard.write({ string: json });
  return 'copied';
};

export type ParseResult = { ok: true; data: BackupData; workouts: number } | { ok: false; error: string };

const isStore = (v: unknown): boolean => typeof v === 'object' && v !== null && 'state' in v;

/** Confere se o texto é um backup válido do CargaBruta (não altera nada). */
export const parseBackup = (text: string): ParseResult => {
  let parsed: { app?: string; data?: BackupData };
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Esse arquivo não é um backup válido.' };
  }
  if (parsed?.app !== BACKUP_ID || typeof parsed.data !== 'object' || parsed.data === null) {
    return { ok: false, error: 'Esse arquivo não é um backup do CargaBruta.' };
  }

  const data: BackupData = {};
  for (const key of KEYS) {
    const value = parsed.data[key];
    if (value === undefined) continue;
    if (!isStore(value)) return { ok: false, error: 'Backup corrompido: dados fora do formato.' };
    data[key] = value;
  }
  if (Object.keys(data).length === 0) return { ok: false, error: 'O backup está vazio.' };

  const history = data['carga-bruta-history'] as { state?: { sessions?: unknown[] } } | undefined;
  return { ok: true, data, workouts: history?.state?.sessions?.length ?? 0 };
};

/** Substitui os dados atuais pelos do backup e reinicia o app. */
export const applyBackup = (data: BackupData): void => {
  for (const key of KEYS) {
    if (key in data) localStorage.setItem(key, JSON.stringify(data[key]));
    else localStorage.removeItem(key);
  }
  localStorage.removeItem(WORKOUT_KEY); // treino em andamento não faz sentido com dados novos
  window.location.replace('/');
};
