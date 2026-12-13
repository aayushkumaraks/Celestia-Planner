import { registerDynamicArchetypes } from '../data/archetypes';
import { registerDynamicKnowledge } from '../data/characters';
import type { CharacterKnowledge, TeamArchetype } from '../types/knowledge';
import type { PlayerData } from '../types/player';

const DOWNLOADED_KNOWLEDGE_KEY = 'genshin_helper_downloaded_knowledge';
const DOWNLOADED_ARCHETYPES_KEY = 'genshin_helper_downloaded_archetypes';
const KNOWLEDGE_FINGERPRINT_KEY = 'genshin_helper_knowledge_fingerprint';

function hasChromeStorage(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome.storage?.local);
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
  if (hasChromeStorage()) {
    const res = await chrome.storage.local.get(DOWNLOADED_KNOWLEDGE_KEY);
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

  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [DOWNLOADED_KNOWLEDGE_KEY]: merged });
  } else if (typeof localStorage !== 'undefined') {
    localStorage.setItem(DOWNLOADED_KNOWLEDGE_KEY, JSON.stringify(merged));
  }
  return merged;
}

export async function saveDownloadedArchetypes(archetypes: TeamArchetype[]): Promise<void> {
  registerDynamicArchetypes(archetypes);
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [DOWNLOADED_ARCHETYPES_KEY]: archetypes });
  } else if (typeof localStorage !== 'undefined') {
    localStorage.setItem(DOWNLOADED_ARCHETYPES_KEY, JSON.stringify(archetypes));
  }
}

export async function loadDownloadedArchetypes(): Promise<TeamArchetype[]> {
  let stored: TeamArchetype[] = [];
  if (hasChromeStorage()) {
    const res = await chrome.storage.local.get(DOWNLOADED_ARCHETYPES_KEY);
    stored = (res[DOWNLOADED_ARCHETYPES_KEY] as TeamArchetype[]) ?? [];
  } else if (typeof localStorage !== 'undefined') {
    const raw = localStorage.getItem(DOWNLOADED_ARCHETYPES_KEY);
    if (raw) stored = JSON.parse(raw) as TeamArchetype[];
  }
  if (stored.length > 0) registerDynamicArchetypes(stored);
  return stored;
}

export async function loadKnowledgeFingerprint(): Promise<string | null> {
  if (hasChromeStorage()) {
    const res = await chrome.storage.local.get(KNOWLEDGE_FINGERPRINT_KEY);
    return (res[KNOWLEDGE_FINGERPRINT_KEY] as string | undefined) ?? null;
  }
  if (typeof localStorage !== 'undefined') {
    return localStorage.getItem(KNOWLEDGE_FINGERPRINT_KEY);
  }
  return null;
}

export async function saveKnowledgeFingerprint(fingerprint: string): Promise<void> {
  if (hasChromeStorage()) {
    await chrome.storage.local.set({ [KNOWLEDGE_FINGERPRINT_KEY]: fingerprint });
  } else if (typeof localStorage !== 'undefined') {
    localStorage.setItem(KNOWLEDGE_FINGERPRINT_KEY, fingerprint);
  }
}
