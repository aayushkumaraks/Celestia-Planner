import type { CharacterKnowledge } from '../types/knowledge';

/**
 * Bundled character map is intentionally empty:
 * - Official character, talent, constellation & material details are fetched from theBowja/genshin-db on GitHub.
 * - Artifact configs, roles, and constellation breakpoints are fetched from Celestia-Planner's public-data/meta.json on GitHub.
 */
export const CHARACTER_KNOWLEDGE: Record<string, CharacterKnowledge> = {};

const DYNAMIC_KNOWLEDGE: Record<string, CharacterKnowledge> = {};

export function registerDynamicKnowledge(entries: Record<string, CharacterKnowledge>): void {
  for (const [k, v] of Object.entries(entries)) {
    DYNAMIC_KNOWLEDGE[k] = v;
  }
}

export function getAllRegisteredKnowledge(): Record<string, CharacterKnowledge> {
  return { ...CHARACTER_KNOWLEDGE, ...DYNAMIC_KNOWLEDGE };
}

/**
 * Looks up character knowledge by case-insensitive name or normalized ID.
 */
export function findCharacterKnowledge(nameOrId: string): CharacterKnowledge | undefined {
  const normalized = nameOrId
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
  if (DYNAMIC_KNOWLEDGE[normalized]) {
    return DYNAMIC_KNOWLEDGE[normalized];
  }
  if (CHARACTER_KNOWLEDGE[normalized]) {
    return CHARACTER_KNOWLEDGE[normalized];
  }
  return (
    Object.values(DYNAMIC_KNOWLEDGE).find(
      (c) => c.name.toLowerCase() === nameOrId.toLowerCase(),
    ) ??
    Object.values(CHARACTER_KNOWLEDGE).find(
      (c) => c.name.toLowerCase() === nameOrId.toLowerCase(),
    )
  );
}
