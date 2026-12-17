import type { ElementType, WeaponType, TalentKey } from './knowledge';

export interface OwnedWeapon {
  id?: string;
  name: string;
  type: WeaponType;
  rarity: 1 | 2 | 3 | 4 | 5;
  level: number;
  maxLevel: number;
  refinement: number;
  equippedBy?: string;
}

export interface EquippedArtifact {
  setName: string;
  slot: 'flower' | 'plume' | 'sands' | 'goblet' | 'circlet';
  rarity: 1 | 2 | 3 | 4 | 5;
  level: number;
  mainStat?: string;
  equippedBy?: string;
}

export interface OwnedCharacter {
  id: string;
  name: string;
  element: ElementType;
  rarity: 4 | 5;
  level: number;
  maxLevel: number;
  constellation: number;
  friendship: number;
  talents: Record<TalentKey, number>;
  weapon?: OwnedWeapon;
  artifacts: EquippedArtifact[];
  /** True when full talent/gear details were synced (character_detail, GOOD, or demo) */
  detailsSynced?: boolean;
  /** Computed 0-100 readiness score for current AR */
  investmentScore?: number;
}

export interface MaterialItem {
  id: string;
  name: string;
  count: number;
  category: 'xp' | 'mora' | 'talent' | 'boss' | 'gem' | 'weapon' | 'common';
}

export interface PlayerProfile {
  uid: string;
  nickname: string;
  server: string;
  adventureRank: number;
  lastSyncedAt: string;
  syncSource: 'hoyolab' | 'good_json' | 'demo';
}

export interface PlayerData {
  profile: PlayerProfile;
  characters: OwnedCharacter[];
  /** Unequipped or all known weapons (populated from GOOD JSON or equipped gear) */
  weapons: OwnedWeapon[];
  /** Unequipped or all known artifacts (populated from GOOD JSON or equipped gear) */
  artifacts?: EquippedArtifact[];
  /** Material counts from HoYoLAB Enhancement Calculator or GOOD JSON */
  materials: Record<string, MaterialItem>;
}
