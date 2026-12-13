import type { TeamArchetype } from '../types/knowledge';

/**
 * Bundled team archetypes list is intentionally empty:
 * All party configurations are fetched from Celestia-Planner's public-data/meta.json on GitHub.
 */
export const TEAM_ARCHETYPES: TeamArchetype[] = [];

let dynamicArchetypes: TeamArchetype[] = [];

export function registerDynamicArchetypes(archetypes: TeamArchetype[]): void {
  dynamicArchetypes = archetypes;
}

export function getTeamArchetypes(): TeamArchetype[] {
  if (dynamicArchetypes.length === 0) return TEAM_ARCHETYPES;
  const map = new Map<string, TeamArchetype>();
  for (const a of TEAM_ARCHETYPES) map.set(a.id, a);
  for (const a of dynamicArchetypes) map.set(a.id, a);
  return Array.from(map.values());
}
