import type { TeamArchetype } from '../types/knowledge';

/**
 * Minimal offline/starter team archetypes bundled in the extension.
 * Full 14+ meta archetypes & future patch updates are fetched from GitHub (public-data/meta.json)
 * and cached locally in chrome.storage.local.
 */
export const TEAM_ARCHETYPES: TeamArchetype[] = [
  {
    id: 'rational',
    name: 'Raiden National (Rational)',
    reactionFocus: 'Overload + Vaporize',
    difficulty: 'Beginner-Friendly',
    description:
      'One of the easiest, highest-value teams in Genshin. Raiden fuels everyone’s Bursts while Xiangling and Xingqiu trigger nonstop Vaporize/Overload.',
    metaTierScore: 92,
    slots: [
      {
        label: 'On-Field Driver / Battery',
        requiredRoles: ['on_field_dps'],
        preferredIds: ['raiden_shogun'],
        bisCount: 1,
        allowedElements: ['Electro'],
      },
      {
        label: 'Off-Field Pyro DPS',
        requiredRoles: ['off_field_dps'],
        preferredIds: ['xiangling'],
        bisCount: 1,
        allowedElements: ['Pyro'],
      },
      {
        label: 'Off-Field Hydro Applier',
        requiredRoles: ['off_field_dps', 'enabler'],
        preferredIds: ['xingqiu', 'yelan'],
        bisCount: 1,
        allowedElements: ['Hydro'],
      },
      {
        label: 'ATK Buffer & Healer',
        requiredRoles: ['buffer', 'healer'],
        preferredIds: ['bennett'],
        bisCount: 1,
        allowedElements: ['Pyro'],
      },
    ],
  },
  {
    id: 'classic_national',
    name: 'Classic National (Sucrose/Kazuha)',
    reactionFocus: 'Vaporize + Swirl',
    difficulty: 'Intermediate',
    description:
      'Fully 4-star accessible powerhouse. Sucrose swirls Pyro/Hydro and shares EM to supercharge Xiangling’s Vaporize damage.',
    metaTierScore: 88,
    slots: [
      {
        label: 'Anemo VV Grouper / Driver',
        requiredRoles: ['buffer', 'enabler'],
        preferredIds: ['kazuha', 'sucrose'],
        bisCount: 1,
        allowedElements: ['Anemo'],
      },
      {
        label: 'Off-Field Pyro DPS',
        requiredRoles: ['off_field_dps'],
        preferredIds: ['xiangling'],
        bisCount: 1,
        allowedElements: ['Pyro'],
      },
      {
        label: 'Off-Field Hydro Applier',
        requiredRoles: ['off_field_dps', 'enabler'],
        preferredIds: ['xingqiu', 'yelan'],
        bisCount: 1,
        allowedElements: ['Hydro'],
      },
      {
        label: 'ATK Buffer & Healer',
        requiredRoles: ['buffer', 'healer'],
        preferredIds: ['bennett'],
        bisCount: 1,
        allowedElements: ['Pyro'],
      },
    ],
  },
  {
    id: 'hyperbloom',
    name: 'Hyperbloom Core',
    reactionFocus: 'Hyperbloom',
    difficulty: 'Beginner-Friendly',
    description:
      'Extremely resin-efficient team. Kuki Shinobu (or full-EM Raiden) only needs Level 90 and Elemental Mastery to deal massive homing Dendro damage.',
    metaTierScore: 95,
    slots: [
      {
        label: 'Dendro Enabler',
        requiredRoles: ['enabler', 'on_field_dps', 'healer'],
        preferredIds: ['nahida', 'alhaitham', 'yaoyao'],
        bisCount: 1,
        allowedElements: ['Dendro'],
      },
      {
        label: 'Hydro Applier',
        requiredRoles: ['off_field_dps', 'enabler', 'on_field_dps'],
        preferredIds: ['xingqiu', 'yelan', 'kokomi', 'furina'],
        bisCount: 1,
        allowedElements: ['Hydro'],
      },
      {
        label: 'Electro Hyperbloom Trigger',
        requiredRoles: ['enabler', 'on_field_dps'],
        preferredIds: ['kuki_shinobu', 'raiden_shogun'],
        bisCount: 1,
        preferredTags: ['hyperbloom_trigger'],
        allowedElements: ['Electro'],
      },
      {
        label: 'Flex (Sub-DPS / Sustain / Dendro)',
        requiredRoles: ['off_field_dps', 'healer', 'shielder', 'on_field_dps', 'enabler'],
        preferredIds: ['yelan', 'xingqiu', 'alhaitham', 'zhongli', 'fischl', 'yaoyao'],
        bisCount: 2,
      },
    ],
  },
  {
    id: 'aggravate',
    name: 'Keqing / Clorinde Aggravate',
    reactionFocus: 'Quicken / Aggravate',
    difficulty: 'Intermediate',
    description:
      'Fast, low-Energy quick-swap team. Fischl’s A4 passive triggers on every Aggravate, multiplying team DPS.',
    metaTierScore: 89,
    slots: [
      {
        label: 'On-Field Electro DPS',
        requiredRoles: ['on_field_dps'],
        preferredIds: ['clorinde', 'keqing'],
        bisCount: 2,
        allowedElements: ['Electro'],
      },
      {
        label: 'Off-Field Electro Battery',
        requiredRoles: ['off_field_dps'],
        preferredIds: ['fischl', 'beidou'],
        bisCount: 1,
        allowedElements: ['Electro'],
      },
      {
        label: 'Dendro Enabler',
        requiredRoles: ['enabler', 'healer'],
        preferredIds: ['nahida', 'yaoyao'],
        bisCount: 1,
        allowedElements: ['Dendro'],
      },
      {
        label: 'Anemo VV / Geo Buffer',
        requiredRoles: ['buffer', 'healer', 'shielder'],
        preferredIds: ['kazuha', 'sucrose', 'xilonen', 'zhongli', 'jean'],
        bisCount: 1,
        allowedElements: ['Anemo', 'Geo'],
      },
    ],
  },
  {
    id: 'pyro_vape',
    name: 'Pyro Vaporize Carry',
    reactionFocus: 'Vaporize',
    difficulty: 'Intermediate',
    description:
      'Classic single-target boss melter. Pair a Pyro Carry with Hydro application and RES shred/shielding.',
    metaTierScore: 91,
    slots: [
      {
        label: 'On-Field Pyro DPS',
        requiredRoles: ['on_field_dps'],
        preferredIds: ['arlecchino', 'hu_tao', 'mavuika', 'gaming'],
        bisCount: 2,
        allowedElements: ['Pyro'],
      },
      {
        label: 'Off-Field Hydro Applier',
        requiredRoles: ['off_field_dps', 'enabler'],
        preferredIds: ['xingqiu', 'yelan', 'furina'],
        bisCount: 1,
        allowedElements: ['Hydro'],
      },
      {
        label: 'Buffer / Shredder',
        requiredRoles: ['buffer', 'healer'],
        preferredIds: ['bennett', 'kazuha', 'xilonen', 'sucrose'],
        bisCount: 1,
      },
      {
        label: 'Shielder / 2nd Hydro',
        requiredRoles: ['shielder', 'off_field_dps', 'healer'],
        preferredIds: ['zhongli', 'layla', 'citlali', 'yelan', 'xingqiu'],
        bisCount: 1,
      },
    ],
  },
];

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
