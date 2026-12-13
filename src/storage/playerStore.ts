import { createDemoPlayerData } from '../engine/normalizer';
import { getExtApi } from './extApi';
import type { PlayerData } from '../types/player';

const PLAYER_DATA_KEY = 'genshin_helper_player_data';
const COMPLETED_STEPS_KEY = 'genshin_helper_completed_steps';

function getStorageLocal() {
  return getExtApi()?.storage?.local;
}

export async function loadPlayerData(): Promise<PlayerData> {
  const storage = getStorageLocal();
  if (storage) {
    const res = await storage.get(PLAYER_DATA_KEY);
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
  const storage = getStorageLocal();
  if (storage) {
    await storage.set({ [PLAYER_DATA_KEY]: data });
  } else if (typeof localStorage !== 'undefined') {
    localStorage.setItem(PLAYER_DATA_KEY, JSON.stringify(data));
  }
}

export async function loadCompletedSteps(): Promise<string[]> {
  const storage = getStorageLocal();
  if (storage) {
    const res = await storage.get(COMPLETED_STEPS_KEY);
    return (res[COMPLETED_STEPS_KEY] as string[] | undefined) ?? [];
  }
  if (typeof localStorage !== 'undefined') {
    const raw = localStorage.getItem(COMPLETED_STEPS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  }
  return [];
}

export async function saveCompletedSteps(stepIds: string[]): Promise<void> {
  const storage = getStorageLocal();
  if (storage) {
    await storage.set({ [COMPLETED_STEPS_KEY]: stepIds });
  } else if (typeof localStorage !== 'undefined') {
    localStorage.setItem(COMPLETED_STEPS_KEY, JSON.stringify(stepIds));
  }
}

export async function clearAllLocalData(): Promise<void> {
  const storage = getStorageLocal();
  if (storage) {
    await storage.clear();
  }
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem(PLAYER_DATA_KEY);
    localStorage.removeItem(COMPLETED_STEPS_KEY);
    localStorage.removeItem('genshin_helper_downloaded_knowledge');
    localStorage.removeItem('genshin_helper_knowledge_fingerprint');
  }
}
