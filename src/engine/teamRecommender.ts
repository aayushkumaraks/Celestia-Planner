import { findCharacterKnowledge } from '../data/characters';
import { getTeamArchetypes } from '../data/archetypes';
import type { ArchetypeSlot, CharacterKnowledge, TeamArchetype } from '../types/knowledge';
import type { OwnedCharacter, PlayerData } from '../types/player';

export interface RecommendedSlot {
  slotLabel: string;
  character: OwnedCharacter;
  knowledge?: CharacterKnowledge;
  fitReason: string;
  slotTier: 'BiS' | 'Alt';
  bisHint?: string;
}

export interface RecommendedTeam {
  archetype: TeamArchetype;
  members: RecommendedSlot[];
  totalScore: number;
  readinessPercent: number;
  highlights: string[];
}

function scoreCandidateForSlot(
  char: OwnedCharacter,
  knowledge: CharacterKnowledge | undefined,
  slot: ArchetypeSlot,
): number {
  let score = 0;

  if (slot.strictPreferred && (!slot.preferredIds || !slot.preferredIds.includes(char.id))) {
    return -1; // Anchor slot requires one of preferredIds
  }

  if (slot.preferredIds?.includes(char.id)) {
    const idx = slot.preferredIds.indexOf(char.id);
    score += 100 - idx * 8;
  }

  if (slot.allowedElements && !slot.allowedElements.includes(char.element)) {
    return -1; // Disqualified
  }

  if (knowledge) {
    if (slot.requiredRoles.includes(knowledge.primaryRole)) {
      score += 40;
    } else if (knowledge.secondaryRoles.some((r) => slot.requiredRoles.includes(r))) {
      score += 24;
    } else if (!slot.preferredIds?.includes(char.id)) {
      return -1; // Doesn't fit required role
    }

    if (slot.preferredTags?.some((t) => knowledge.synergyTags.includes(t))) {
      score += 25;
    }

    // Constellation breakpoints
    for (const bp of knowledge.keyConstellations) {
      if (char.constellation >= bp.level) {
        score += bp.impact === 'game_changing' ? 14 : bp.impact === 'high' ? 8 : 4;
      }
    }
  } else if (!slot.preferredIds?.includes(char.id)) {
    return -1;
  }

  // Prefer already-built characters so the player gets usable teams faster
  score += (char.investmentScore ?? 0) * 0.25;

  return score;
}

export interface RecommendTeamsOptions {
  focusCharacterId?: string;
  limit?: number;
}

export function recommendTeams(
  playerData: PlayerData,
  options: RecommendTeamsOptions = {},
): RecommendedTeam[] {
  const { focusCharacterId, limit = 8 } = options;
  const results: RecommendedTeam[] = [];

  for (const archetype of getTeamArchetypes()) {
    const usedIds = new Set<string>();
    const members: RecommendedSlot[] = [];
    let valid = true;

    // If focusing on a character, try placing them in their best-fitting slot first
    const slotOrder = [0, 1, 2, 3];
    if (focusCharacterId) {
      const focusChar = playerData.characters.find((c) => c.id === focusCharacterId);
      if (!focusChar) continue;
      const focusKnow = findCharacterKnowledge(focusChar.id);

      let bestSlotIdx = -1;
      let bestFocusScore = -1;
      for (const i of slotOrder) {
        const s = scoreCandidateForSlot(focusChar, focusKnow, archetype.slots[i]);
        if (s > bestFocusScore) {
          bestFocusScore = s;
          bestSlotIdx = i;
        }
      }
      if (bestSlotIdx === -1) {
        continue; // Focus character doesn't fit this archetype
      }
      // Put focus slot first in assignment order
      slotOrder.splice(slotOrder.indexOf(bestSlotIdx), 1);
      slotOrder.unshift(bestSlotIdx);
    }

    const assignedSlots: Array<RecommendedSlot | null> = [null, null, null, null];

    for (const slotIdx of slotOrder) {
      const slot = archetype.slots[slotIdx];
      let bestChar: OwnedCharacter | null = null;
      let bestKnow: CharacterKnowledge | undefined;
      let bestScore = -1;

      for (const char of playerData.characters) {
        if (usedIds.has(char.id)) continue;
        // If focusCharacterId is set and this is the first slot we're assigning, lock it
        if (focusCharacterId && members.length === 0 && assignedSlots.every((x) => x === null)) {
          if (char.id !== focusCharacterId) continue;
        }

        const know = findCharacterKnowledge(char.id);
        const s = scoreCandidateForSlot(char, know, slot);
        if (s > bestScore) {
          bestScore = s;
          bestChar = char;
          bestKnow = know;
        }
      }

      if (!bestChar || bestScore < 0) {
        valid = false;
        break;
      }

      usedIds.add(bestChar.id);
      const bisLimit = slot.bisCount ?? 1;
      const bisList = (slot.preferredIds ?? []).slice(0, bisLimit);
      const isBis = bisList.length === 0 || bisList.includes(bestChar.id);
      const bisNames = bisList
        .map((id) => findCharacterKnowledge(id)?.name ?? id)
        .join(' / ');

      assignedSlots[slotIdx] = {
        slotLabel: slot.label,
        character: bestChar,
        knowledge: bestKnow,
        fitReason: bestKnow?.roleSummary ?? `${bestChar.element} unit`,
        slotTier: isBis ? 'BiS' : 'Alt',
        bisHint: isBis || !bisNames ? undefined : `BiS: ${bisNames}`,
      };
    }

    if (!valid || assignedSlots.some((s) => s === null)) {
      continue;
    }

    const finalMembers = assignedSlots as RecommendedSlot[];
    const readinessPercent = Math.round(
      finalMembers.reduce((sum, m) => sum + (m.character.investmentScore ?? 0), 0) / 4,
    );

    const highlights: string[] = [];
    for (const m of finalMembers) {
      if (m.knowledge) {
        for (const bp of m.knowledge.keyConstellations) {
          if (m.character.constellation >= bp.level && bp.impact === 'game_changing') {
            highlights.push(`${m.character.name} C${bp.level} unlocked`);
          }
        }
      }
    }

    if (readinessPercent >= 75) {
      highlights.unshift('Ready for Spiral Abyss');
    } else if (readinessPercent < 45) {
      highlights.push('Needs leveling investment');
    }

    const totalScore = Math.round(archetype.metaTierScore * 0.65 + readinessPercent * 0.35);

    results.push({
      archetype,
      members: finalMembers,
      totalScore,
      readinessPercent,
      highlights: highlights.slice(0, 3),
    });
  }

  return results.sort((a, b) => b.totalScore - a.totalScore).slice(0, limit);
}

export interface PotentialSlot {
  slotLabel: string;
  character?: OwnedCharacter;
  knowledge?: CharacterKnowledge;
  isMissing: boolean;
  suggestedTargets?: string[];
}

export interface PotentialTeam {
  archetype: TeamArchetype;
  slots: PotentialSlot[];
  readinessPercent: number;
  missingLabel: string;
}

/**
 * Finds top meta teams where the player owns 3 out of 4 slots (1 character away),
 * excluding archetypes that are already 4/4 buildable.
 */
export function recommendPotentialTeams(
  playerData: PlayerData,
  options: RecommendTeamsOptions = {},
): PotentialTeam[] {
  const { focusCharacterId, limit = 4 } = options;
  const readyIds = new Set(
    recommendTeams(playerData, { focusCharacterId, limit: 20 }).map((t) => t.archetype.id),
  );
  const potential: PotentialTeam[] = [];

  for (const archetype of getTeamArchetypes()) {
    if (readyIds.has(archetype.id)) continue;

    const usedIds = new Set<string>();
    const slots: Array<PotentialSlot | null> = [null, null, null, null];
    let missingCount = 0;
    let missingLabel = '';

    const slotOrder = [0, 1, 2, 3];
    if (focusCharacterId) {
      const focusChar = playerData.characters.find((c) => c.id === focusCharacterId);
      if (!focusChar) continue;
      const focusKnow = findCharacterKnowledge(focusChar.id);
      let bestSlotIdx = -1;
      let bestFocusScore = -1;
      for (const i of slotOrder) {
        const s = scoreCandidateForSlot(focusChar, focusKnow, archetype.slots[i]);
        if (s > bestFocusScore) {
          bestFocusScore = s;
          bestSlotIdx = i;
        }
      }
      if (bestSlotIdx === -1) continue;
      slotOrder.splice(slotOrder.indexOf(bestSlotIdx), 1);
      slotOrder.unshift(bestSlotIdx);
    }

    for (const slotIdx of slotOrder) {
      const slot = archetype.slots[slotIdx];
      let bestChar: OwnedCharacter | null = null;
      let bestKnow: CharacterKnowledge | undefined;
      let bestScore = -1;

      for (const char of playerData.characters) {
        if (usedIds.has(char.id)) continue;
        if (focusCharacterId && slots.every((x) => x === null) && char.id !== focusCharacterId) {
          continue;
        }
        const know = findCharacterKnowledge(char.id);
        const s = scoreCandidateForSlot(char, know, slot);
        if (s > bestScore) {
          bestScore = s;
          bestChar = char;
          bestKnow = know;
        }
      }

      if (bestChar && bestScore >= 0) {
        usedIds.add(bestChar.id);
        slots[slotIdx] = {
          slotLabel: slot.label,
          character: bestChar,
          knowledge: bestKnow,
          isMissing: false,
        };
      } else {
        missingCount++;
        const suggested = (slot.preferredIds ?? [])
          .slice(0, 2)
          .map((id) => findCharacterKnowledge(id)?.name ?? id);
        missingLabel = suggested.length > 0 ? suggested.join(' / ') : slot.label;
        slots[slotIdx] = {
          slotLabel: slot.label,
          isMissing: true,
          suggestedTargets: suggested,
        };
      }
    }

    if (missingCount === 1 && slots.every((s) => s !== null)) {
      const ownedSlots = (slots as PotentialSlot[]).filter((s) => !s.isMissing && s.character);
      const readinessPercent = Math.round(
        ownedSlots.reduce((sum, s) => sum + (s.character?.investmentScore ?? 0), 0) / 3,
      );
      potential.push({
        archetype,
        slots: slots as PotentialSlot[],
        readinessPercent,
        missingLabel,
      });
    }
  }

  return potential
    .sort((a, b) => b.archetype.metaTierScore - a.archetype.metaTierScore)
    .slice(0, limit);
}
