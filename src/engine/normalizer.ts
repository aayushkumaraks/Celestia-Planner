import { findCharacterKnowledge } from '../data/characters';
import type {
  GOODFormat,
  HoYoLabBattleChroniclePayload,
  HoYoLabCalculatorMaterial,
  HoYoLabRawCharacter,
} from '../types/hoyolab';
import type { ElementType, WeaponType } from '../types/knowledge';
import type {
  EquippedArtifact,
  MaterialItem,
  OwnedCharacter,
  OwnedWeapon,
  PlayerData,
} from '../types/player';

const ELEMENT_MAP: Record<string, ElementType> = {
  pyro: 'Pyro',
  hydro: 'Hydro',
  electro: 'Electro',
  cryo: 'Cryo',
  anemo: 'Anemo',
  geo: 'Geo',
  dendro: 'Dendro',
};

const WEAPON_TYPE_MAP: Record<string, WeaponType> = {
  sword: 'Sword',
  claymore: 'Claymore',
  polearm: 'Polearm',
  bow: 'Bow',
  catalyst: 'Catalyst',
};

const POS_TO_SLOT: Record<number, EquippedArtifact['slot']> = {
  1: 'flower',
  2: 'plume',
  3: 'sands',
  4: 'goblet',
  5: 'circlet',
};

/** Returns expected character level cap for a given Adventure Rank */
export function getExpectedLevelCapForAR(ar: number): number {
  if (ar < 25) return 40;
  if (ar < 30) return 50;
  if (ar < 35) return 60;
  if (ar < 40) return 70;
  if (ar < 50) return 80;
  return 90;
}

/**
 * Computes a 0-100 investment readiness score for a character relative to the player's AR.
 */
export function computeInvestmentScore(
  char: Omit<OwnedCharacter, 'investmentScore'>,
  adventureRank: number,
): number {
  const cap = getExpectedLevelCapForAR(adventureRank);
  const targetLevel = Math.min(cap, 80);
  const levelScore = Math.min(1, char.level / Math.max(1, targetLevel)) * 45;

  const weaponTarget = Math.min(cap, 90);
  const weaponScore = char.weapon
    ? Math.min(1, char.weapon.level / Math.max(1, weaponTarget)) * 30
    : 0;

  const artifactSlotsFilled = Math.min(5, char.artifacts.length);
  const avgArtLevel =
    artifactSlotsFilled > 0
      ? char.artifacts.reduce((sum, a) => sum + a.level, 0) / artifactSlotsFilled
      : 0;
  const targetArtLevel = adventureRank >= 45 ? 16 : 8;
  const artifactScore =
    (artifactSlotsFilled / 5) * 0.4 * 25 +
    Math.min(1, avgArtLevel / targetArtLevel) * 0.6 * 25;

  return Math.round(levelScore + weaponScore + artifactScore);
}

export function normalizeCharacterId(name: string): string {
  const known = findCharacterKnowledge(name);
  if (known) return known.id;
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '');
}

export function normalizeHoYoLabData(
  payload: HoYoLabBattleChroniclePayload,
  calculatorMaterials: HoYoLabCalculatorMaterial[] = [],
): PlayerData {
  const adventureRank = payload.level ?? 55;
  const characters: OwnedCharacter[] = [];
  const weapons: OwnedWeapon[] = [];
  const allArtifacts: EquippedArtifact[] = [];

  for (const rawItem of payload.avatars) {
    const wrapped = rawItem as HoYoLabRawCharacter & { base?: HoYoLabRawCharacter };
    const raw: HoYoLabRawCharacter = wrapped.base
      ? { ...wrapped.base, ...wrapped }
      : wrapped;
    const charName = raw.name ?? 'Unknown';
    const id = normalizeCharacterId(charName);
    const element = ELEMENT_MAP[(raw.element ?? 'Pyro').toLowerCase()] ?? 'Pyro';
    const weaponType = raw.weapon?.type_name
      ? (WEAPON_TYPE_MAP[raw.weapon.type_name.toLowerCase()] ?? 'Sword')
      : 'Sword';

    const weapon: OwnedWeapon | undefined = raw.weapon
      ? {
          id: String(raw.weapon.id),
          name: raw.weapon.name,
          type: weaponType,
          rarity: (Math.min(5, Math.max(1, raw.weapon.rarity)) as 1 | 2 | 3 | 4 | 5),
          level: raw.weapon.level,
          maxLevel: raw.weapon.promote_level >= 6 ? 90 : 80,
          refinement: raw.weapon.affix_level ?? 1,
          equippedBy: id,
        }
      : undefined;

    if (weapon) {
      weapons.push(weapon);
    }

    const rawRelics =
      raw.reliquaries ??
      (raw as HoYoLabRawCharacter & { relics?: HoYoLabRawCharacter['reliquaries'] }).relics ??
      [];
    const artifacts: EquippedArtifact[] = rawRelics.map((rel) => ({
      setName: rel.set?.name ?? 'Unknown Set',
      slot: POS_TO_SLOT[rel.pos] ?? 'flower',
      rarity: (Math.min(5, Math.max(1, rel.rarity)) as 1 | 2 | 3 | 4 | 5),
      level: rel.level,
      equippedBy: id,
    }));
    allArtifacts.push(...artifacts);

    const skills = raw.skills ?? [];
    const talents = {
      normal: skills[0]?.level ?? 1,
      skill: skills[1]?.level ?? 1,
      burst: skills[2]?.level ?? 1,
    };

    const baseChar: Omit<OwnedCharacter, 'investmentScore'> = {
      id,
      name: charName,
      element,
      rarity: raw.rarity === 5 ? 5 : 4,
      level: raw.level ?? 1,
      maxLevel: (raw.level ?? 1) > 80 ? 90 : 80,
      constellation: raw.actived_constellation_num ?? 0,
      friendship: raw.fetter ?? 1,
      talents,
      weapon,
      artifacts,
      detailsSynced: skills.length > 0,
    };

    characters.push({
      ...baseChar,
      investmentScore: computeInvestmentScore(baseChar, adventureRank),
    });
  }

  const materials: Record<string, MaterialItem> = {};
  for (const mat of calculatorMaterials) {
    const key = mat.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    materials[key] = {
      id: String(mat.id),
      name: mat.name,
      count: mat.num,
      category: 'common',
    };
  }

  return {
    profile: {
      uid: payload.uid ?? 'Unknown',
      nickname: payload.nickname ?? 'Traveler',
      server: payload.region ?? 'Global',
      adventureRank,
      lastSyncedAt: new Date().toISOString(),
      syncSource: 'hoyolab',
    },
    characters,
    weapons,
    artifacts: allArtifacts,
    materials,
  };
}

function splitPascalCase(input: string): string {
  return input.replace(/([a-z])([A-Z])/g, '$1 $2').trim();
}

export function normalizeGOODData(good: GOODFormat, adventureRank = 55): PlayerData {
  const weaponsByLocation = new Map<string, OwnedWeapon>();
  const allWeapons: OwnedWeapon[] = [];

  for (const w of good.weapons ?? []) {
    const readableName = splitPascalCase(w.key);
    const weapon: OwnedWeapon = {
      name: readableName,
      type: 'Sword',
      rarity: 4,
      level: w.level,
      maxLevel: w.ascension >= 6 ? 90 : 80,
      refinement: w.refinement,
      equippedBy: w.location ? normalizeCharacterId(splitPascalCase(w.location)) : undefined,
    };
    allWeapons.push(weapon);
    if (w.location) {
      weaponsByLocation.set(w.location.toLowerCase(), weapon);
    }
  }

  const artifactsByLocation = new Map<string, EquippedArtifact[]>();
  const allArtifacts: EquippedArtifact[] = [];
  for (const art of good.artifacts ?? []) {
    const equippedId = art.location ? normalizeCharacterId(splitPascalCase(art.location)) : undefined;
    const normalizedArt: EquippedArtifact = {
      setName: splitPascalCase(art.setKey),
      slot: art.slotKey,
      rarity: (Math.min(5, Math.max(1, art.rarity)) as 1 | 2 | 3 | 4 | 5),
      level: art.level,
      mainStat: art.mainStatKey,
      equippedBy: equippedId,
    };
    allArtifacts.push(normalizedArt);
    if (!art.location) continue;
    const key = art.location.toLowerCase();
    const list = artifactsByLocation.get(key) ?? [];
    list.push(normalizedArt);
    artifactsByLocation.set(key, list);
  }

  const characters: OwnedCharacter[] = (good.characters ?? []).map((c) => {
    const readableName = splitPascalCase(c.key);
    const id = normalizeCharacterId(readableName);
    const known = findCharacterKnowledge(id);
    const locKey = c.key.toLowerCase();
    const weapon = weaponsByLocation.get(locKey);
    if (weapon && known) {
      weapon.type = known.weaponType;
    }

    const baseChar: Omit<OwnedCharacter, 'investmentScore'> = {
      id,
      name: known?.name ?? readableName,
      element: known?.element ?? 'Pyro',
      rarity: known?.rarity ?? 4,
      level: c.level,
      maxLevel: c.ascension >= 6 ? 90 : 80,
      constellation: c.constellation,
      friendship: 10,
      talents: {
        normal: c.talent.auto,
        skill: c.talent.skill,
        burst: c.talent.burst,
      },
      weapon,
      artifacts: artifactsByLocation.get(locKey) ?? [],
      detailsSynced: true,
    };

    return {
      ...baseChar,
      investmentScore: computeInvestmentScore(baseChar, adventureRank),
    };
  });

  const materials: Record<string, MaterialItem> = {};
  for (const [k, count] of Object.entries(good.materials ?? {})) {
    materials[k.toLowerCase()] = {
      id: k,
      name: splitPascalCase(k),
      count,
      category: 'common',
    };
  }

  return {
    profile: {
      uid: 'GOOD-Import',
      nickname: good.source ? `Imported (${good.source})` : 'GOOD Import',
      server: 'Local',
      adventureRank,
      lastSyncedAt: new Date().toISOString(),
      syncSource: 'good_json',
    },
    characters,
    weapons: allWeapons,
    artifacts: allArtifacts,
    materials,
  };
}

/** Realistic sample AR 52 roster so new users can explore the planner before syncing */
export function createDemoPlayerData(): PlayerData {
  const ar = 52;
  const rawChars: Array<Omit<OwnedCharacter, 'investmentScore'>> = [
    {
      id: 'raiden_shogun',
      name: 'Raiden Shogun',
      element: 'Electro',
      rarity: 5,
      level: 80,
      maxLevel: 90,
      constellation: 0,
      friendship: 10,
      talents: { normal: 1, skill: 7, burst: 8 },
      weapon: {
        name: 'The Catch',
        type: 'Polearm',
        rarity: 4,
        level: 80,
        maxLevel: 90,
        refinement: 5,
        equippedBy: 'raiden_shogun',
      },
      artifacts: [
        { setName: 'Emblem of Severed Fate', slot: 'flower', rarity: 5, level: 20 },
        { setName: 'Emblem of Severed Fate', slot: 'plume', rarity: 5, level: 20 },
        { setName: 'Emblem of Severed Fate', slot: 'sands', rarity: 5, level: 16 },
        { setName: 'Emblem of Severed Fate', slot: 'goblet', rarity: 5, level: 16 },
        { setName: 'Emblem of Severed Fate', slot: 'circlet', rarity: 5, level: 16 },
      ],
    },
    {
      id: 'bennett',
      name: 'Bennett',
      element: 'Pyro',
      rarity: 4,
      level: 70,
      maxLevel: 80,
      constellation: 2,
      friendship: 9,
      talents: { normal: 1, skill: 4, burst: 6 },
      weapon: {
        name: 'Sapwood Blade',
        type: 'Sword',
        rarity: 4,
        level: 70,
        maxLevel: 80,
        refinement: 1,
        equippedBy: 'bennett',
      },
      artifacts: [
        { setName: 'Noblesse Oblige', slot: 'flower', rarity: 5, level: 16 },
        { setName: 'Noblesse Oblige', slot: 'plume', rarity: 5, level: 12 },
        { setName: 'Noblesse Oblige', slot: 'sands', rarity: 5, level: 16 },
        { setName: 'Noblesse Oblige', slot: 'goblet', rarity: 4, level: 12 },
      ],
    },
    {
      id: 'xiangling',
      name: 'Xiangling',
      element: 'Pyro',
      rarity: 4,
      level: 70,
      maxLevel: 80,
      constellation: 4,
      friendship: 8,
      talents: { normal: 1, skill: 5, burst: 7 },
      weapon: {
        name: "Dragon's Bane",
        type: 'Polearm',
        rarity: 4,
        level: 70,
        maxLevel: 80,
        refinement: 3,
        equippedBy: 'xiangling',
      },
      artifacts: [
        { setName: 'Emblem of Severed Fate', slot: 'flower', rarity: 5, level: 16 },
        { setName: 'Emblem of Severed Fate', slot: 'plume', rarity: 5, level: 16 },
        { setName: 'Emblem of Severed Fate', slot: 'sands', rarity: 5, level: 12 },
      ],
    },
    {
      id: 'xingqiu',
      name: 'Xingqiu',
      element: 'Hydro',
      rarity: 4,
      level: 60,
      maxLevel: 70,
      constellation: 3,
      friendship: 7,
      talents: { normal: 1, skill: 4, burst: 5 },
      weapon: {
        name: 'Sacrificial Sword',
        type: 'Sword',
        rarity: 4,
        level: 60,
        maxLevel: 70,
        refinement: 2,
        equippedBy: 'xingqiu',
      },
      artifacts: [
        { setName: 'Emblem of Severed Fate', slot: 'flower', rarity: 4, level: 12 },
        { setName: 'Emblem of Severed Fate', slot: 'plume', rarity: 4, level: 12 },
      ],
    },
    {
      id: 'nahida',
      name: 'Nahida',
      element: 'Dendro',
      rarity: 5,
      level: 80,
      maxLevel: 80,
      constellation: 0,
      friendship: 8,
      talents: { normal: 1, skill: 8, burst: 6 },
      weapon: {
        name: 'Sacrificial Fragments',
        type: 'Catalyst',
        rarity: 4,
        level: 80,
        maxLevel: 80,
        refinement: 2,
        equippedBy: 'nahida',
      },
      artifacts: [
        { setName: 'Deepwood Memories', slot: 'flower', rarity: 5, level: 16 },
        { setName: 'Deepwood Memories', slot: 'plume', rarity: 5, level: 16 },
        { setName: 'Deepwood Memories', slot: 'sands', rarity: 5, level: 16 },
        { setName: 'Deepwood Memories', slot: 'goblet', rarity: 5, level: 16 },
        { setName: 'Deepwood Memories', slot: 'circlet', rarity: 5, level: 16 },
      ],
    },
    {
      id: 'kuki_shinobu',
      name: 'Kuki Shinobu',
      element: 'Electro',
      rarity: 4,
      level: 50,
      maxLevel: 60,
      constellation: 2,
      friendship: 3,
      talents: { normal: 1, skill: 4, burst: 1 },
      weapon: {
        name: 'Iron Sting',
        type: 'Sword',
        rarity: 4,
        level: 40,
        maxLevel: 50,
        refinement: 1,
        equippedBy: 'kuki_shinobu',
      },
      artifacts: [],
    },
    {
      id: 'fischl',
      name: 'Fischl',
      element: 'Electro',
      rarity: 4,
      level: 40,
      maxLevel: 50,
      constellation: 1,
      friendship: 2,
      talents: { normal: 1, skill: 2, burst: 1 },
      weapon: {
        name: 'The Stringless',
        type: 'Bow',
        rarity: 4,
        level: 40,
        maxLevel: 50,
        refinement: 1,
        equippedBy: 'fischl',
      },
      artifacts: [],
    },
    {
      id: 'sucrose',
      name: 'Sucrose',
      element: 'Anemo',
      rarity: 4,
      level: 60,
      maxLevel: 70,
      constellation: 1,
      friendship: 5,
      talents: { normal: 1, skill: 3, burst: 4 },
      weapon: {
        name: 'Thrilling Tales of Dragon Slayers',
        type: 'Catalyst',
        rarity: 3,
        level: 40,
        maxLevel: 50,
        refinement: 5,
        equippedBy: 'sucrose',
      },
      artifacts: [
        { setName: 'Viridescent Venerer', slot: 'flower', rarity: 4, level: 8 },
        { setName: 'Viridescent Venerer', slot: 'plume', rarity: 4, level: 8 },
        { setName: 'Viridescent Venerer', slot: 'sands', rarity: 4, level: 8 },
        { setName: 'Viridescent Venerer', slot: 'circlet', rarity: 4, level: 8 },
      ],
    },
    {
      id: 'chevreuse',
      name: 'Chevreuse',
      element: 'Pyro',
      rarity: 4,
      level: 20,
      maxLevel: 40,
      constellation: 0,
      friendship: 1,
      talents: { normal: 1, skill: 1, burst: 1 },
      artifacts: [],
    },
    {
      id: 'yaoyao',
      name: 'Yaoyao',
      element: 'Dendro',
      rarity: 4,
      level: 20,
      maxLevel: 40,
      constellation: 1,
      friendship: 1,
      talents: { normal: 1, skill: 1, burst: 1 },
      artifacts: [],
    },
  ];

  const characters: OwnedCharacter[] = rawChars.map((c) => ({
    ...c,
    investmentScore: computeInvestmentScore(c, ar),
  }));

  return {
    profile: {
      uid: '600123456',
      nickname: 'Demo Traveler',
      server: 'America',
      adventureRank: ar,
      lastSyncedAt: new Date().toISOString(),
      syncSource: 'demo',
    },
    characters,
    weapons: characters.flatMap((c) => (c.weapon ? [c.weapon] : [])),
    materials: {
      hero_s_wit: { id: '104003', name: "Hero's Wit", count: 145, category: 'xp' },
      mora: { id: '202', name: 'Mora', count: 2450000, category: 'mora' },
    },
  };
}

export interface MergePlayerDataOptions {
  detailedCharIds?: Set<string>;
  partial?: boolean;
}

function hasExistingCharacterDetails(c: OwnedCharacter): boolean {
  return (
    Boolean(c.detailsSynced) ||
    c.talents.normal > 1 ||
    c.talents.skill > 1 ||
    c.talents.burst > 1 ||
    c.artifacts.length > 0
  );
}

/**
 * Merges an incoming HoYoLAB sync with previously stored PlayerData for the same account,
 * preserving detailed talents/artifacts for characters that were only captured as summary items.
 */
export function mergePlayerData(
  existing: PlayerData,
  incoming: PlayerData,
  options: MergePlayerDataOptions = {},
): PlayerData {
  if (existing.profile.syncSource !== 'hoyolab' || incoming.profile.syncSource !== 'hoyolab') {
    return incoming;
  }

  const sameUid =
    existing.profile.uid === 'Unknown' ||
    incoming.profile.uid === 'Unknown' ||
    existing.profile.uid === incoming.profile.uid;
  if (!sameUid) {
    return incoming;
  }

  const adventureRank =
    incoming.profile.adventureRank || existing.profile.adventureRank || 55;
  const existingById = new Map(existing.characters.map((c) => [c.id, c]));
  const detailedIds = options.detailedCharIds;

  const mergeOne = (char: OwnedCharacter): OwnedCharacter => {
    const isFreshDetail = Boolean(char.detailsSynced) || Boolean(detailedIds?.has(char.id));
    if (isFreshDetail) {
      return { ...char, detailsSynced: true };
    }

    const prev = existingById.get(char.id);
    if (!prev || !hasExistingCharacterDetails(prev)) {
      return char;
    }

    const mergedBase: Omit<OwnedCharacter, 'investmentScore'> = {
      ...char,
      talents: prev.talents,
      weapon: char.weapon ?? prev.weapon,
      artifacts: char.artifacts.length > 0 ? char.artifacts : prev.artifacts,
      detailsSynced: prev.detailsSynced ?? true,
    };

    return {
      ...mergedBase,
      investmentScore: computeInvestmentScore(mergedBase, adventureRank),
    };
  };

  let characters: OwnedCharacter[];
  if (options.partial) {
    const byId = new Map(existing.characters.map((c) => [c.id, c]));
    for (const char of incoming.characters) {
      byId.set(char.id, mergeOne(char));
    }
    characters = Array.from(byId.values());
  } else {
    characters = incoming.characters.map(mergeOne);
  }

  const weapons = characters.flatMap((c) => (c.weapon ? [c.weapon] : []));
  const artifacts = characters.flatMap((c) => c.artifacts);

  return {
    profile: {
      uid: incoming.profile.uid !== 'Unknown' ? incoming.profile.uid : existing.profile.uid,
      nickname:
        incoming.profile.nickname !== 'Traveler'
          ? incoming.profile.nickname
          : existing.profile.nickname,
      server:
        incoming.profile.server !== 'Global' ? incoming.profile.server : existing.profile.server,
      adventureRank,
      lastSyncedAt: incoming.profile.lastSyncedAt,
      syncSource: 'hoyolab',
    },
    characters,
    weapons,
    artifacts,
    materials:
      Object.keys(incoming.materials).length > 0 ? incoming.materials : existing.materials,
  };
}
