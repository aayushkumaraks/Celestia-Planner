import { registerDynamicArchetypes } from '../data/archetypes';
import { registerDynamicKnowledge } from '../data/characters';
import { getExtApi } from './extApi';
import type { CharacterKnowledge, TeamArchetype } from '../types/knowledge';
import type { PlayerData } from '../types/player';

const DOWNLOADED_KNOWLEDGE_KEY = 'genshin_helper_downloaded_knowledge';
const DOWNLOADED_ARCHETYPES_KEY = 'genshin_helper_downloaded_archetypes';
const KNOWLEDGE_FINGERPRINT_KEY = 'genshin_helper_knowledge_fingerprint';
const META_LAST_CHECKED_KEY = 'genshin_helper_meta_last_checked';
const META_REFRESH_TTL_MS = 12 * 60 * 60 * 1000;

function getStorageLocal() {
  return getExtApi()?.storage?.local;
}

/**
 * Deterministic fingerprint of the player's synced roster & gear.
 * Changes only when characters are added or their level/constellation/weapon/artifacts change.
 */
export function computeRosterFingerprint(playerData: PlayerData): string {
  const chars = [...playerData.characters]
    .sort((a, b) => a.id.localeCompare(b.id))
    .map(
      (c) =>
        `${c.id}:${c.level}:${c.constellation}:${c.weapon?.name ?? ''}:${c.weapon?.level ?? 0}:${c.artifacts.length}`,
    )
    .join('|');
  return `${playerData.profile.syncSource}:${playerData.profile.adventureRank}:${chars}`;
}

export async function loadDownloadedKnowledge(): Promise<Record<string, CharacterKnowledge>> {
  let stored: Record<string, CharacterKnowledge> = {};
  const storage = getStorageLocal();
  if (storage) {
    const res = await storage.get(DOWNLOADED_KNOWLEDGE_KEY);
    stored = (res[DOWNLOADED_KNOWLEDGE_KEY] as Record<string, CharacterKnowledge>) ?? {};
  } else if (typeof localStorage !== 'undefined') {
    const raw = localStorage.getItem(DOWNLOADED_KNOWLEDGE_KEY);
    if (raw) stored = JSON.parse(raw) as Record<string, CharacterKnowledge>;
  }
  registerDynamicKnowledge(stored);
  return stored;
}

export async function saveDownloadedKnowledge(
  entries: Record<string, CharacterKnowledge>,
): Promise<Record<string, CharacterKnowledge>> {
  const existing = await loadDownloadedKnowledge();
  const merged = { ...existing, ...entries };
  registerDynamicKnowledge(merged);

  const storage = getStorageLocal();
  if (storage) {
    await storage.set({ [DOWNLOADED_KNOWLEDGE_KEY]: merged });
  } else if (typeof localStorage !== 'undefined') {
    localStorage.setItem(DOWNLOADED_KNOWLEDGE_KEY, JSON.stringify(merged));
  }
  return merged;
}

export async function saveDownloadedArchetypes(archetypes: TeamArchetype[]): Promise<void> {
  registerDynamicArchetypes(archetypes);
  const storage = getStorageLocal();
  if (storage) {
    await storage.set({ [DOWNLOADED_ARCHETYPES_KEY]: archetypes });
  } else if (typeof localStorage !== 'undefined') {
    localStorage.setItem(DOWNLOADED_ARCHETYPES_KEY, JSON.stringify(archetypes));
  }
}

export async function loadDownloadedArchetypes(): Promise<TeamArchetype[]> {
  let stored: TeamArchetype[] = [];
  const storage = getStorageLocal();
  if (storage) {
    const res = await storage.get(DOWNLOADED_ARCHETYPES_KEY);
    stored = (res[DOWNLOADED_ARCHETYPES_KEY] as TeamArchetype[]) ?? [];
  } else if (typeof localStorage !== 'undefined') {
    const raw = localStorage.getItem(DOWNLOADED_ARCHETYPES_KEY);
    if (raw) stored = JSON.parse(raw) as TeamArchetype[];
  }
  if (stored.length > 0) registerDynamicArchetypes(stored);
  return stored;
}

export async function loadKnowledgeFingerprint(): Promise<string | null> {
  const storage = getStorageLocal();
  if (storage) {
    const res = await storage.get(KNOWLEDGE_FINGERPRINT_KEY);
    return (res[KNOWLEDGE_FINGERPRINT_KEY] as string | undefined) ?? null;
  }
  if (typeof localStorage !== 'undefined') {
    return localStorage.getItem(KNOWLEDGE_FINGERPRINT_KEY);
  }
  return null;
}

export async function saveKnowledgeFingerprint(fingerprint: string): Promise<void> {
  const storage = getStorageLocal();
  if (storage) {
    await storage.set({ [KNOWLEDGE_FINGERPRINT_KEY]: fingerprint });
  } else if (typeof localStorage !== 'undefined') {
    localStorage.setItem(KNOWLEDGE_FINGERPRINT_KEY, fingerprint);
  }
}

export async function shouldAutoRefreshMeta(nowMs = Date.now()): Promise<boolean> {
  let lastStr: string | null = null;
  const storage = getStorageLocal();
  if (storage) {
    const res = await storage.get(META_LAST_CHECKED_KEY);
    lastStr = (res[META_LAST_CHECKED_KEY] as string | undefined) ?? null;
  } else if (typeof localStorage !== 'undefined') {
    lastStr = localStorage.getItem(META_LAST_CHECKED_KEY);
  }
  if (!lastStr) return true;
  const lastMs = Number(lastStr);
  return !Number.isFinite(lastMs) || nowMs - lastMs >= META_REFRESH_TTL_MS;
}

export async function markMetaRefreshed(nowMs = Date.now()): Promise<void> {
  const val = String(nowMs);
  const storage = getStorageLocal();
  if (storage) {
    await storage.set({ [META_LAST_CHECKED_KEY]: val });
  } else if (typeof localStorage !== 'undefined') {
    localStorage.setItem(META_LAST_CHECKED_KEY, val);
  }
}
