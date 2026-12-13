import { createDemoPlayerData } from '../engine/normalizer';
import type { PlayerData } from '../types/player';

const PLAYER_DATA_KEY = 'genshin_helper_player_data';
const COMPLETED_STEPS_KEY = 'genshin_helper_completed_steps';

export const HOYOLAB_SYNC_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export function getHoYoLabCooldownRemainingMs(
  playerData: PlayerData,
  nowMs = Date.now(),
): number {
  if (playerData.profile.syncSource !== 'hoyolab') return 0;
  const lastMs = Date.parse(playerData.profile.lastSyncedAt);
  if (!Number.isFinite(lastMs)) return 0;
  return Math.max(0, HOYOLAB_SYNC_COOLDOWN_MS - (nowMs - lastMs));
}

export function formatCooldownDuration(ms: number): string {
  const totalMinutes = Math.max(1, Math.ceil(ms / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function hasChromeStorage(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome.storage?.local);
}

export async function loadPlayerData(): Promise<PlayerData> {
  if (hasChromeStorage()) {
    const res = await chrome.storage.local.get(PLAYER_DATA_KEY);
    if (res[PLAYER_DATA_KEY]) {
      return res[PLAYER_DATA_KEY] as PlayerData;
    }
  } else if (typeof localStorage !== 'undefined') {
    const raw = localStorage.getItem(PLAYER_DATA_KEY);
    if (raw) {
      return JSON.parse(raw) as PlayerData;
    }
  }

  const demo = createDemoPlayerData();
  await savePlayerData(demo);
  return demo;
}

export async function savePlayerData(data: PlayerData): Promise<void> {
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [PLAYER_DATA_KEY]: data });
  } else if (typeof localStorage !== 'undefined') {
    localStorage.setItem(PLAYER_DATA_KEY, JSON.stringify(data));
  }
}

export async function loadCompletedSteps(): Promise<string[]> {
  if (hasChromeStorage()) {
    const res = await chrome.storage.local.get(COMPLETED_STEPS_KEY);
    return (res[COMPLETED_STEPS_KEY] as string[] | undefined) ?? [];
  }
  if (typeof localStorage !== 'undefined') {
    const raw = localStorage.getItem(COMPLETED_STEPS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  }
  return [];
}

export async function saveCompletedSteps(stepIds: string[]): Promise<void> {
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [COMPLETED_STEPS_KEY]: stepIds });
  } else if (typeof localStorage !== 'undefined') {
    localStorage.setItem(COMPLETED_STEPS_KEY, JSON.stringify(stepIds));
  }
}

export async function clearAllLocalData(): Promise<void> {
  if (hasChromeStorage()) {
    await chrome.storage.local.clear();
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(PLAYER_DATA_KEY);
    localStorage.removeItem(COMPLETED_STEPS_KEY);
    localStorage.removeItem('genshin_helper_downloaded_knowledge');
    localStorage.removeItem('genshin_helper_knowledge_fingerprint');
  }
}
