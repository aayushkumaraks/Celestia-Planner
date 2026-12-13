import { findCharacterKnowledge } from '../data/characters';
import { normalizeCharacterId } from '../engine/normalizer';
import type {
  CharacterKnowledge,
  CharacterRole,
  ConstellationBreakpoint,
  DomainDay,
  ElementType,
  ScalingStat,
  TalentKey,
  TeamArchetype,
  WeaponType,
} from '../types/knowledge';

const REMOTE_PUBLIC_DATA_BASE =
  'https://raw.githubusercontent.com/aayushkumaraks/Celestia-Planner/main/public-data';

const GENSHIN_DB_BASE =
  'https://raw.githubusercontent.com/theBowja/genshin-db/main/src/data/English';

export interface RemoteMetaIndex {
  version: number;
  updatedAt: string;
  teamFile: string;
  elementFiles: Record<string, string>;
  characterIndex: Record<
    string,
    { element: ElementType; file: string; bestTeams: string[] }
  >;
}

export interface RemoteElementFile {
  element: ElementType;
  teamFile: string;
  characters: Record<
    string,
    CharacterKnowledge & { bestTeams?: Array<{ id: string; file: string }> }
  >;
}

export interface RemoteMetaFeed {
  version: number;
  updatedAt: string;
  archetypes: TeamArchetype[];
  artifactConfigs?: Record<
    string,
    Omit<CharacterKnowledge, 'keyConstellations'> & {
      keyConstellations?: ConstellationBreakpoint[];
    }
  >;
  constellationConfigs?: Record<string, ConstellationBreakpoint[]>;
  characters?: Record<string, CharacterKnowledge>;
}

export function mergeMetaFeedToKnowledge(
  meta: RemoteMetaFeed,
): Record<string, CharacterKnowledge> {
  const result: Record<string, CharacterKnowledge> = {};
  const sourceMap = meta.artifactConfigs ?? meta.characters ?? {};
  const constMap = meta.constellationConfigs ?? {};

  for (const [id, entry] of Object.entries(sourceMap)) {
    result[id] = {
      ...entry,
      talentBook: entry.talentBook ?? 'Unknown',
      talentDomainDays: entry.talentDomainDays ?? 'Daily',
      bossMaterial: entry.bossMaterial ?? 'World Boss Material',
      keyConstellations: constMap[id] ?? entry.keyConstellations ?? [],
    };
  }
  return result;
}

/**
 * Fetches sharded meta files from GitHub:
 * 1) index.json (manifest)
 * 2) teams.json + only the needed characters/<element>.json files in parallel.
 */
export async function downloadRemoteMetaFeed(
  ownedElements?: ElementType[],
): Promise<RemoteMetaFeed | null> {
  try {
    const indexRes = await fetch(`${REMOTE_PUBLIC_DATA_BASE}/index.json`, {
      cache: 'no-store',
    });
    if (!indexRes.ok) return null;
    const index = (await indexRes.json()) as RemoteMetaIndex;

    const targetElementKeys =
      ownedElements && ownedElements.length > 0
        ? Array.from(new Set(ownedElements.map((e) => e.toLowerCase())))
        : Object.keys(index.elementFiles);

    const elementUrls = targetElementKeys
      .map((k) => index.elementFiles[k])
      .filter(Boolean)
      .map((relPath) => `${REMOTE_PUBLIC_DATA_BASE}/${relPath}`);

    const [teamsRes, ...elementResults] = await Promise.all([
      fetch(`${REMOTE_PUBLIC_DATA_BASE}/${index.teamFile}`, { cache: 'no-store' }),
      ...elementUrls.map((url) => fetch(url, { cache: 'no-store' })),
    ]);

    const archetypes: TeamArchetype[] = teamsRes.ok
      ? (((await teamsRes.json()) as { archetypes?: TeamArchetype[] }).archetypes ?? [])
      : [];

    const characters: Record<string, CharacterKnowledge> = {};
    for (const elRes of elementResults) {
      if (!elRes.ok) continue;
      const elJson = (await elRes.json()) as RemoteElementFile;
      if (elJson.characters) {
        Object.assign(characters, elJson.characters);
      }
    }

    return {
      version: index.version,
      updatedAt: index.updatedAt,
      archetypes,
      characters,
    };
  } catch {
    return null;
  }
}

export interface GenshinDbCharacterRaw {
  name: string;
  rarity: number;
  elementText: string;
  weaponText: string;
  substatText?: string;
  description?: string;
  costs?: Record<string, Array<{ name: string; count: number }>>;
}

export interface GenshinDbTalentsRaw {
  name: string;
  combat1?: { name: string; description: string };
  combat2?: { name: string; description: string };
  combat3?: { name: string; description: string };
  costs?: Record<string, Array<{ name: string; count: number }>>;
}

const TALENT_BOOK_DAYS: Record<string, DomainDay> = {
  Freedom: 'Mon/Thu',
  Prosperity: 'Mon/Thu',
  Transience: 'Mon/Thu',
  Admonition: 'Mon/Thu',
  Equity: 'Mon/Thu',
  Contention: 'Mon/Thu',
  Resistance: 'Tue/Fri',
  Diligence: 'Tue/Fri',
  Elegance: 'Tue/Fri',
  Ingenuity: 'Tue/Fri',
  Justice: 'Tue/Fri',
  Kindling: 'Tue/Fri',
  Ballad: 'Wed/Sat',
  Gold: 'Wed/Sat',
  Light: 'Wed/Sat',
  Praxis: 'Wed/Sat',
  Order: 'Wed/Sat',
  Conflict: 'Wed/Sat',
};

const VALID_ELEMENTS: ElementType[] = [
  'Pyro',
  'Hydro',
  'Electro',
  'Cryo',
  'Anemo',
  'Geo',
  'Dendro',
];

const VALID_WEAPONS: WeaponType[] = ['Sword', 'Claymore', 'Polearm', 'Bow', 'Catalyst'];

/**
 * Converts a character name like "Kuki Shinobu" or "Kaedehara Kazuha"
 * into theBowja/genshin-db filename slug ("kukishinobu", "kaedeharakazuha").
 */
export function toGenshinDbSlug(name: string): string {
  const lower = name.toLowerCase().trim();
  if (lower.startsWith('traveler')) return 'aether';
  return lower.replace(/[^a-z0-9]/g, '');
}

function inferRoleFromKit(
  substatText: string,
  talents: GenshinDbTalentsRaw | null,
): {
  primaryRole: CharacterRole;
  secondaryRoles: CharacterRole[];
  scalingStats: ScalingStat[];
  talentPriority: TalentKey[];
} {
  const sub = substatText.toLowerCase();
  const skillDesc = (talents?.combat2?.description ?? '').toLowerCase();
  const burstDesc = (talents?.combat3?.description ?? '').toLowerCase();
  const combined = `${skillDesc} ${burstDesc}`;

  let primaryRole: CharacterRole = 'on_field_dps';
  const secondaryRoles: CharacterRole[] = [];
  const scalingStats: ScalingStat[] = ['ATK'];
  let talentPriority: TalentKey[] = ['burst', 'skill', 'normal'];

  if (
    sub.includes('healing') ||
    combined.includes('regenerate hp') ||
    combined.includes('regenerates hp') ||
    combined.includes('restore hp') ||
    combined.includes('restores hp') ||
    combined.includes('heals')
  ) {
    primaryRole = 'healer';
    scalingStats.splice(0, 1, 'HP', 'ER');
  } else if (combined.includes('shield') && (sub.includes('hp') || sub.includes('def') || combined.includes('creates a shield'))) {
    primaryRole = 'shielder';
    scalingStats.splice(0, 1, sub.includes('def') ? 'DEF' : 'HP');
    talentPriority = ['skill', 'burst', 'normal'];
  } else if (
    combined.includes('even when not on the field') ||
    combined.includes('off-field') ||
    combined.includes('coordinated attack') ||
    combined.includes('follows the active character')
  ) {
    primaryRole = 'off_field_dps';
    talentPriority = ['skill', 'burst', 'normal'];
  } else if (sub.includes('energy recharge')) {
    primaryRole = 'buffer';
    secondaryRoles.push('off_field_dps');
    scalingStats.push('ER');
  } else if (sub.includes('elemental mastery')) {
    primaryRole = 'enabler';
    secondaryRoles.push('off_field_dps');
    scalingStats.splice(0, 1, 'EM');
  } else if (sub.includes('crit') || sub.includes('dmg bonus')) {
    primaryRole = 'on_field_dps';
    talentPriority = ['normal', 'skill', 'burst'];
  }

  if (sub.includes('hp') && !scalingStats.includes('HP')) scalingStats.unshift('HP');
  if (sub.includes('def') && !scalingStats.includes('DEF')) scalingStats.unshift('DEF');

  return { primaryRole, secondaryRoles, scalingStats, talentPriority };
}

function extractTalentBookAndBoss(
  charRaw: GenshinDbCharacterRaw,
  talentsRaw: GenshinDbTalentsRaw | null,
): { talentBook: string; domainDays: DomainDay; bossMaterial: string } {
  let talentBook = 'Unknown';
  let domainDays: DomainDay = 'Daily';
  let bossMaterial = 'World Boss Material';

  // Extract talent book from talent lvl2 cost ("Teachings of <Book>")
  const lvl2 = talentsRaw?.costs?.lvl2 ?? [];
  for (const item of lvl2) {
    const match = item.name.match(/Teachings of ([A-Za-z]+)/i);
    if (match?.[1]) {
      talentBook = match[1];
      domainDays = TALENT_BOOK_DAYS[talentBook] ?? 'Daily';
      break;
    }
  }

  // Extract world boss material from character ascend4 cost
  const asc4 = charRaw.costs?.ascend4 ?? [];
  if (asc4.length >= 2) {
    bossMaterial = asc4[1].name;
  }

  return { talentBook, domainDays, bossMaterial };
}

export function parseGenshinDbToKnowledge(
  charRaw: GenshinDbCharacterRaw,
  talentsRaw: GenshinDbTalentsRaw | null,
): CharacterKnowledge {
  const id = normalizeCharacterId(charRaw.name);
  const element: ElementType = VALID_ELEMENTS.includes(charRaw.elementText as ElementType)
    ? (charRaw.elementText as ElementType)
    : 'Pyro';
  const weaponType: WeaponType = VALID_WEAPONS.includes(charRaw.weaponText as WeaponType)
    ? (charRaw.weaponText as WeaponType)
    : 'Sword';

  const { primaryRole, secondaryRoles, scalingStats, talentPriority } = inferRoleFromKit(
    charRaw.substatText ?? '',
    talentsRaw,
  );
  const { talentBook, domainDays, bossMaterial } = extractTalentBookAndBoss(charRaw, talentsRaw);

  const mainStatSands = scalingStats.includes('EM')
    ? ['Elemental Mastery']
    : scalingStats.includes('ER')
      ? ['Energy Recharge%']
      : scalingStats.includes('HP')
        ? ['HP%']
        : scalingStats.includes('DEF')
          ? ['DEF%']
          : ['ATK%'];

  return {
    id,
    name: charRaw.name,
    rarity: charRaw.rarity === 5 ? 5 : 4,
    element,
    weaponType,
    primaryRole,
    secondaryRoles,
    roleSummary:
      charRaw.description ||
      `${element} ${weaponType} unit (${primaryRole.replace('_', ' ')}). Downloaded from genshin-db.`,
    scalingStats,
    erRequirement: primaryRole === 'buffer' || primaryRole === 'healer' ? [160, 200] : [120, 150],
    talentPriority,
    targetTalents: { normal: 6, skill: 8, burst: 8 },
    talentBook,
    talentDomainDays: domainDays,
    bossMaterial,
    keyConstellations: [],
    recommendedWeapons: {
      fiveStar: [],
      fourStar: ['Favonius Series', 'Sacrificial Series'],
      f2p: ['Craftable / Favonius'],
    },
    artifacts: {
      sets:
        element === 'Anemo'
          ? ['4pc Viridescent Venerer']
          : primaryRole === 'buffer'
            ? ['4pc Noblesse Oblige']
            : ['4pc Emblem of Severed Fate', '2pc + 2pc ATK%/Elemental DMG%'],
      sands: mainStatSands,
      goblet:
        primaryRole === 'healer' || primaryRole === 'shielder'
          ? mainStatSands
          : [`${element} DMG Bonus%`],
      circlet:
        primaryRole === 'healer'
          ? ['Healing Bonus%', 'HP%']
          : primaryRole === 'shielder'
            ? mainStatSands
            : ['CRIT Rate%', 'CRIT DMG%'],
      substats: ['CRIT Rate%', 'CRIT DMG%', 'Energy Recharge%', ...scalingStats],
    },
    synergyTags: [`${element.toLowerCase()}_${primaryRole}`],
  };
}

export interface GenshinDbConstellationsRaw {
  name: string;
  c1?: { name: string; description: string };
  c2?: { name: string; description: string };
  c3?: { name: string; description: string };
  c4?: { name: string; description: string };
  c5?: { name: string; description: string };
  c6?: { name: string; description: string };
}

export async function downloadCharacterKnowledgeFromGitHub(
  characterName: string,
): Promise<CharacterKnowledge> {
  const slug = toGenshinDbSlug(characterName);
  const charUrl = `${GENSHIN_DB_BASE}/characters/${slug}.json`;
  const talentUrl = `${GENSHIN_DB_BASE}/talents/${slug}.json`;
  const constUrl = `${GENSHIN_DB_BASE}/constellations/${slug}.json`;

  const charRes = await fetch(charUrl);
  if (!charRes.ok) {
    throw new Error(`Could not find "${characterName}" (${slug}.json) on genshin-db.`);
  }
  const charRaw = (await charRes.json()) as GenshinDbCharacterRaw;

  let talentsRaw: GenshinDbTalentsRaw | null = null;
  try {
    const talentRes = await fetch(talentUrl);
    if (talentRes.ok) {
      talentsRaw = (await talentRes.json()) as GenshinDbTalentsRaw;
    }
  } catch {
    // Talents file optional
  }

  let constRaw: GenshinDbConstellationsRaw | null = null;
  try {
    const constRes = await fetch(constUrl);
    if (constRes.ok) {
      constRaw = (await constRes.json()) as GenshinDbConstellationsRaw;
    }
  } catch {
    // Constellations file optional
  }

  const parsed = parseGenshinDbToKnowledge(charRaw, talentsRaw);
  const existingMeta = findCharacterKnowledge(parsed.id);

  // Merge official genshin-db details (books, boss, C1-C6) with curated meta.json configs if present
  const dbConstellations: ConstellationBreakpoint[] = [];
  if (constRaw) {
    for (const [idx, key] of (['c1', 'c2', 'c4', 'c6'] as const).entries()) {
      const level = key === 'c1' ? 1 : key === 'c2' ? 2 : key === 'c4' ? 4 : 6;
      const c = constRaw[key];
      if (c && idx >= 0) {
        dbConstellations.push({
          level,
          summary: `${c.name}: ${c.description.slice(0, 120)}${c.description.length > 120 ? '…' : ''}`,
          impact: level === 2 || level === 6 ? 'high' : 'moderate',
        });
      }
    }
  }

  if (existingMeta) {
    return {
      ...existingMeta,
      talentBook: parsed.talentBook !== 'Unknown' ? parsed.talentBook : existingMeta.talentBook,
      talentDomainDays:
        parsed.talentBook !== 'Unknown' ? parsed.talentDomainDays : existingMeta.talentDomainDays,
      bossMaterial:
        parsed.bossMaterial !== 'World Boss Material'
          ? parsed.bossMaterial
          : existingMeta.bossMaterial,
      keyConstellations:
        existingMeta.keyConstellations.length > 0
          ? existingMeta.keyConstellations
          : dbConstellations,
    };
  }

  return {
    ...parsed,
    keyConstellations: dbConstellations,
  };
}
