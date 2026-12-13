export type ElementType =
  | 'Pyro'
  | 'Hydro'
  | 'Electro'
  | 'Cryo'
  | 'Anemo'
  | 'Geo'
  | 'Dendro';

export type WeaponType =
  | 'Sword'
  | 'Claymore'
  | 'Polearm'
  | 'Bow'
  | 'Catalyst';

export type CharacterRole =
  | 'on_field_dps'
  | 'off_field_dps'
  | 'buffer'
  | 'healer'
  | 'shielder'
  | 'enabler';

export type ScalingStat = 'ATK' | 'HP' | 'DEF' | 'EM' | 'ER';

export type TalentKey = 'normal' | 'skill' | 'burst';

export type DomainDay = 'Mon/Thu' | 'Tue/Fri' | 'Wed/Sat' | 'Daily';

export interface ArtifactBuildGuide {
  /** e.g. ["4pc Emblem of Severed Fate", "2pc Crimson Witch + 2pc Noblesse"] */
  sets: string[];
  sands: string[];
  goblet: string[];
  circlet: string[];
  substats: string[];
}

export interface ConstellationBreakpoint {
  level: number;
  summary: string;
  impact: 'game_changing' | 'high' | 'moderate';
}

export interface CharacterKnowledge {
  id: string;
  name: string;
  rarity: 4 | 5;
  element: ElementType;
  weaponType: WeaponType;
  primaryRole: CharacterRole;
  secondaryRoles: CharacterRole[];
  roleSummary: string;
  scalingStats: ScalingStat[];
  /** Recommended Energy Recharge range, e.g. [180, 220] */
  erRequirement: [number, number];
  /** Ordered from highest to lowest priority */
  talentPriority: TalentKey[];
  /** Target talent levels for endgame readiness, e.g. { normal: 1, skill: 8, burst: 9 } */
  targetTalents: Record<TalentKey, number>;
  talentBook: string;
  talentDomainDays: DomainDay;
  bossMaterial: string;
  keyConstellations: ConstellationBreakpoint[];
  recommendedWeapons: {
    fiveStar: string[];
    fourStar: string[];
    f2p: string[];
  };
  artifacts: ArtifactBuildGuide;
  /** Tags used for team archetype matching, e.g. ["pyro_dps", "off_field_pyro", "atk_buffer"] */
  synergyTags: string[];
}

export interface ArchetypeSlot {
  label: string;
  requiredRoles: CharacterRole[];
  allowedElements?: ElementType[];
  preferredTags?: string[];
  /** Specific character IDs ordered from Meta BiS to Alternatives */
  preferredIds?: string[];
  /** Number of leading preferredIds considered Meta Best-in-Slot (default 1) */
  bisCount?: number;
  /** If true, only characters in preferredIds are allowed in this slot */
  strictPreferred?: boolean;
}

export interface TeamArchetype {
  id: string;
  name: string;
  reactionFocus: string;
  difficulty: 'Beginner-Friendly' | 'Intermediate' | 'Advanced';
  description: string;
  slots: [ArchetypeSlot, ArchetypeSlot, ArchetypeSlot, ArchetypeSlot];
  /** Bonus weight for meta strength (1-100) */
  metaTierScore: number;
}
