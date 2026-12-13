import { findCharacterKnowledge } from '../data/characters';
import { getExpectedLevelCapForAR } from './normalizer';
import type { DomainDay } from '../types/knowledge';
import type { OwnedCharacter, PlayerData } from '../types/player';
import type { RecommendedTeam } from './teamRecommender';

export type UpgradeCategory = 'weapon' | 'ascension' | 'talent' | 'artifacts';

export interface LevelUpProgress {
  currentLabel: string;
  targetLabel: string;
  percent: number;
  notes: string[];
}

export interface LevelUpStep {
  id: string;
  characterId: string;
  characterName: string;
  element: OwnedCharacter['element'];
  category: UpgradeCategory;
  priorityScore: number;
  title: string;
  detail: string;
  estimatedResin: number;
  farmableToday: boolean;
  domainNote?: string;
  progress: LevelUpProgress;
}

export interface LevelUpPlan {
  teamName: string;
  totalEstimatedResin: number;
  estimatedDays: number;
  steps: LevelUpStep[];
}

export function getTodayDomainSchedule(date = new Date()): DomainDay {
  const day = date.getDay(); // 0 = Sun, 1 = Mon, ...
  if (day === 0) return 'Daily'; // Sunday unlocks all domains
  if (day === 1 || day === 4) return 'Mon/Thu';
  if (day === 2 || day === 5) return 'Tue/Fri';
  return 'Wed/Sat';
}

export function isDomainFarmableToday(domainDays: DomainDay, today: DomainDay): boolean {
  if (today === 'Daily' || domainDays === 'Daily') return true;
  return domainDays === today;
}

/**
 * Generates a resin-efficient level-up roadmap for a team (or set of characters).
 * Order of ROI: Weapon -> Character Ascension -> Core Talents -> Artifact Main Stats/Sets.
 */
export function generateLevelUpPlan(
  playerData: PlayerData,
  team: RecommendedTeam,
  date = new Date(),
): LevelUpPlan {
  const ar = playerData.profile.adventureRank;
  const levelCap = getExpectedLevelCapForAR(ar);
  const today = getTodayDomainSchedule(date);
  const steps: LevelUpStep[] = [];

  for (let idx = 0; idx < team.members.length; idx++) {
    const member = team.members[idx];
    const char = member.character;
    const know = member.knowledge ?? findCharacterKnowledge(char.id);
    // Slightly prioritize the primary DPS / Carry (slot 0) and core Enablers
    const roleWeight = idx === 0 ? 12 : know?.primaryRole === 'off_field_dps' ? 8 : 4;

    // 1. Weapon Level (Highest ROI per resin)
    const weaponTarget = Math.min(levelCap, 90);
    if (!char.weapon) {
      steps.push({
        id: `${char.id}_equip_weapon`,
        characterId: char.id,
        characterName: char.name,
        element: char.element,
        category: 'weapon',
        priorityScore: 98 + roleWeight,
        title: `Equip a weapon on ${char.name}`,
        detail: know
          ? `Best F2P/4★ options: ${know.recommendedWeapons.f2p.join(', ')}`
          : 'Equip your highest Base ATK or ER weapon.',
        estimatedResin: 0,
        farmableToday: true,
        progress: {
          currentLabel: 'No weapon equipped',
          targetLabel: `Lv. ${weaponTarget} recommended weapon`,
          percent: 0,
          notes: know
            ? [`Recommended 4★: ${know.recommendedWeapons.fourStar.join(', ')}`]
            : ['Equip any matching weapon from your inventory.'],
        },
      });
    } else if (char.weapon.level < weaponTarget) {
      const levelsNeeded = weaponTarget - char.weapon.level;
      const resin = Math.max(40, Math.round(levelsNeeded * 5));
      steps.push({
        id: `${char.id}_weapon_lvl`,
        characterId: char.id,
        characterName: char.name,
        element: char.element,
        category: 'weapon',
        priorityScore: 92 + roleWeight,
        title: `Level ${char.weapon.name} to Lv. ${weaponTarget}`,
        detail: `Currently Lv. ${char.weapon.level}. Weapon levels give guaranteed Base ATK & substats for low resin.`,
        estimatedResin: resin,
        farmableToday: true,
        progress: {
          currentLabel: `${char.weapon.name} Lv. ${char.weapon.level} (R${char.weapon.refinement})`,
          targetLabel: `Lv. ${weaponTarget}`,
          percent: Math.min(99, Math.round((char.weapon.level / weaponTarget) * 100)),
          notes: [`${levelsNeeded} levels remaining`],
        },
      });
    }

    // 2. Character Ascension / Level
    const isTransformativeTrigger =
      know?.synergyTags.includes('hyperbloom_trigger') || char.element === 'Anemo';
    const charTarget = isTransformativeTrigger
      ? Math.min(levelCap, 90)
      : Math.min(levelCap, 80);

    if (char.level < charTarget) {
      const levelsNeeded = charTarget - char.level;
      const resin = Math.max(80, Math.round(levelsNeeded * 12));
      const wits = playerData.materials.hero_s_wit?.count;
      const mora = playerData.materials.mora?.count;
      const notes = [`${levelsNeeded} levels remaining`];
      if (know?.bossMaterial) notes.push(`Boss Drop: ${know.bossMaterial}`);
      if (typeof wits === 'number') notes.push(`In Bag: ${wits} Hero's Wit`);
      if (typeof mora === 'number') notes.push(`Mora: ${mora.toLocaleString()}`);

      steps.push({
        id: `${char.id}_ascend`,
        characterId: char.id,
        characterName: char.name,
        element: char.element,
        category: 'ascension',
        priorityScore: (isTransformativeTrigger ? 94 : 84) + roleWeight,
        title: `Level ${char.name} to Lv. ${charTarget}`,
        detail: isTransformativeTrigger
          ? `Currently Lv. ${char.level}. Reaction triggers (Hyperbloom/Swirl) scale heavily with character level!`
          : `Currently Lv. ${char.level}. Unlocks A4 passive & talent caps.${know ? ` Boss: ${know.bossMaterial}.` : ''}`,
        estimatedResin: resin,
        farmableToday: true,
        domainNote: know ? `Boss: ${know.bossMaterial}` : undefined,
        progress: {
          currentLabel: `Lv. ${char.level}`,
          targetLabel: `Lv. ${charTarget}`,
          percent: Math.min(99, Math.round((char.level / charTarget) * 100)),
          notes,
        },
      });
    }

    // 3. Artifacts (AR-aware!)
    const targetArtLevel = ar >= 45 ? 16 : 8;
    const avgArtLevel =
      char.artifacts.length > 0
        ? char.artifacts.reduce((s, a) => s + a.level, 0) / char.artifacts.length
        : 0;

    if (char.artifacts.length < 5 || avgArtLevel < targetArtLevel) {
      const recommendedSet = know?.artifacts.sets[0] ?? 'Best 4pc Set';
      const mainStats = know
        ? `${know.artifacts.sands[0]} / ${know.artifacts.goblet[0]} / ${know.artifacts.circlet[0]}`
        : 'ATK% / Elemental DMG% / CRIT';
      const artPct = Math.min(
        99,
        Math.round(
          ((char.artifacts.length / 5) * 0.5 + Math.min(1, avgArtLevel / targetArtLevel) * 0.5) * 100,
        ),
      );
      steps.push({
        id: `${char.id}_artifacts`,
        characterId: char.id,
        characterName: char.name,
        element: char.element,
        category: 'artifacts',
        priorityScore: (ar >= 45 ? 60 : 45) + roleWeight,
        title:
          ar >= 45
            ? `Equip ${recommendedSet} on ${char.name}`
            : `Use 4★ main-stat artifacts on ${char.name}`,
        detail:
          ar >= 45
            ? `Target main stats: ${mainStats}. Level correct main stats to +16/+20 before chasing substats.`
            : `Save Fragile Resin until AR 45! For now, equip ${mainStats} at +8/+12.`,
        estimatedResin: ar >= 45 ? 360 : 60,
        farmableToday: true,
        progress: {
          currentLabel: `${char.artifacts.length}/5 equipped (avg +${Math.round(avgArtLevel)})`,
          targetLabel: `5/5 equipped (+${targetArtLevel}+)`,
          percent: artPct,
          notes: [
            `Target Sets: ${know?.artifacts.sets.join(' or ') ?? recommendedSet}`,
            `Main Stats: ${mainStats}`,
          ],
        },
      });
    }
  }

  steps.sort((a, b) => b.priorityScore - a.priorityScore);
  const totalEstimatedResin = steps.reduce((sum, s) => sum + s.estimatedResin, 0);
  const estimatedDays = Math.max(1, Math.ceil(totalEstimatedResin / 180));

  return {
    teamName: team.archetype.name,
    totalEstimatedResin,
    estimatedDays,
    steps,
  };
}
