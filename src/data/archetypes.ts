import type { TeamArchetype } from '../types/knowledge';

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
        allowedElements: ['Electro'],
      },
      {
        label: 'Off-Field Pyro DPS',
        requiredRoles: ['off_field_dps'],
        preferredIds: ['xiangling'],
        allowedElements: ['Pyro'],
      },
      {
        label: 'Off-Field Hydro Applier',
        requiredRoles: ['off_field_dps', 'enabler'],
        preferredIds: ['xingqiu', 'yelan'],
        allowedElements: ['Hydro'],
      },
      {
        label: 'ATK Buffer & Healer',
        requiredRoles: ['buffer', 'healer'],
        preferredIds: ['bennett'],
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
        preferredIds: ['sucrose', 'kazuha'],
        allowedElements: ['Anemo'],
      },
      {
        label: 'Off-Field Pyro DPS',
        requiredRoles: ['off_field_dps'],
        preferredIds: ['xiangling'],
        allowedElements: ['Pyro'],
      },
      {
        label: 'Off-Field Hydro Applier',
        requiredRoles: ['off_field_dps', 'enabler'],
        preferredIds: ['xingqiu', 'yelan'],
        allowedElements: ['Hydro'],
      },
      {
        label: 'ATK Buffer & Healer',
        requiredRoles: ['buffer', 'healer'],
        preferredIds: ['bennett'],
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
        allowedElements: ['Dendro'],
      },
      {
        label: 'Hydro Applier',
        requiredRoles: ['off_field_dps', 'enabler', 'on_field_dps'],
        preferredIds: ['xingqiu', 'yelan', 'kokomi', 'furina'],
        allowedElements: ['Hydro'],
      },
      {
        label: 'Electro Hyperbloom Trigger',
        requiredRoles: ['enabler', 'on_field_dps'],
        preferredIds: ['kuki_shinobu', 'raiden_shogun'],
        preferredTags: ['hyperbloom_trigger'],
        allowedElements: ['Electro'],
      },
      {
        label: 'Flex (Sub-DPS / Sustain / Dendro)',
        requiredRoles: ['off_field_dps', 'healer', 'shielder', 'on_field_dps', 'enabler'],
        preferredIds: ['yelan', 'xingqiu', 'alhaitham', 'zhongli', 'fischl', 'yaoyao'],
      },
    ],
  },
  {
    id: 'neuvillette_hyper',
    name: 'Neuvillette Furina Hypercarry',
    reactionFocus: 'Hydro Resonance + Swirl/Cinder',
    difficulty: 'Beginner-Friendly',
    description:
      'Unmatched AoE comfort and damage. Furina + Xilonen/Kazuha stack massive DMG% and RES shred for Neuvillette.',
    metaTierScore: 98,
    slots: [
      {
        label: 'Hydro Hypercarry',
        requiredRoles: ['on_field_dps'],
        preferredIds: ['neuvillette'],
        allowedElements: ['Hydro'],
      },
      {
        label: 'Hydro Buffer / Sub-DPS',
        requiredRoles: ['buffer', 'off_field_dps'],
        preferredIds: ['furina', 'yelan'],
        allowedElements: ['Hydro'],
      },
      {
        label: 'RES Shredder / Buffer',
        requiredRoles: ['buffer', 'healer'],
        preferredIds: ['xilonen', 'kazuha', 'jean', 'sucrose'],
        allowedElements: ['Geo', 'Anemo'],
      },
      {
        label: 'Shielder / Sustain / Flex',
        requiredRoles: ['shielder', 'healer', 'buffer', 'off_field_dps'],
        preferredIds: ['zhongli', 'citlali', 'layla', 'fischl', 'xiangling'],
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
        allowedElements: ['Pyro'],
      },
      {
        label: 'Off-Field Hydro Applier',
        requiredRoles: ['off_field_dps', 'enabler'],
        preferredIds: ['xingqiu', 'yelan', 'furina'],
        allowedElements: ['Hydro'],
      },
      {
        label: 'Buffer / Shredder',
        requiredRoles: ['buffer', 'healer'],
        preferredIds: ['bennett', 'kazuha', 'xilonen', 'sucrose'],
      },
      {
        label: 'Shielder / 2nd Hydro',
        requiredRoles: ['shielder', 'off_field_dps', 'healer'],
        preferredIds: ['zhongli', 'layla', 'citlali', 'yelan', 'xingqiu'],
      },
    ],
  },
  {
    id: 'mavuika_melt',
    name: 'Mavuika Melt / Vape Carry',
    reactionFocus: 'Melt / Vaporize',
    difficulty: 'Intermediate',
    description:
      'High-multiplier Pyro carry team. BiS uses Citlali + Xilonen + Bennett, with Rosaria/Kaeya/Furina and Kachina/Sucrose/Kazuha as strong alternatives.',
    metaTierScore: 96,
    slots: [
      {
        label: 'On-Field Pyro DPS',
        requiredRoles: ['on_field_dps'],
        preferredIds: ['mavuika', 'arlecchino', 'gaming', 'hu_tao'],
        bisCount: 1,
        allowedElements: ['Pyro'],
      },
      {
        label: 'Melt / Vape Enabler',
        requiredRoles: ['shielder', 'off_field_dps', 'enabler', 'healer'],
        preferredIds: ['citlali', 'furina', 'rosaria', 'kaeya', 'layla', 'charlotte', 'xingqiu', 'yelan'],
        bisCount: 1,
        allowedElements: ['Cryo', 'Hydro'],
      },
      {
        label: 'RES Shredder / Cinder City',
        requiredRoles: ['buffer', 'healer'],
        preferredIds: ['xilonen', 'kazuha', 'sucrose', 'kachina', 'lynette', 'jean'],
        bisCount: 1,
        allowedElements: ['Geo', 'Anemo'],
      },
      {
        label: 'ATK Buffer & Healer',
        requiredRoles: ['buffer', 'healer', 'shielder'],
        preferredIds: ['bennett', 'chevreuse', 'zhongli', 'yaoyao'],
        bisCount: 1,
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
        allowedElements: ['Electro'],
      },
      {
        label: 'Off-Field Electro Battery',
        requiredRoles: ['off_field_dps'],
        preferredIds: ['fischl', 'beidou'],
        allowedElements: ['Electro'],
      },
      {
        label: 'Dendro Enabler',
        requiredRoles: ['enabler', 'healer'],
        preferredIds: ['nahida', 'yaoyao'],
        allowedElements: ['Dendro'],
      },
      {
        label: 'Anemo VV / Geo Buffer',
        requiredRoles: ['buffer', 'healer', 'shielder'],
        preferredIds: ['kazuha', 'sucrose', 'xilonen', 'zhongli', 'jean'],
        allowedElements: ['Anemo', 'Geo'],
      },
    ],
  },
  {
    id: 'chevreuse_overload',
    name: 'Chevreuse Overload',
    reactionFocus: 'Overload (Pyro + Electro Only)',
    difficulty: 'Beginner-Friendly',
    description:
      'Restricts the team to Pyro + Electro so Chevreuse provides permanent 40% Pyro/Electro RES shred, healing, and ATK buffs.',
    metaTierScore: 90,
    slots: [
      {
        label: 'On-Field Pyro/Electro DPS',
        requiredRoles: ['on_field_dps'],
        preferredIds: ['arlecchino', 'clorinde', 'raiden_shogun', 'mavuika'],
        allowedElements: ['Pyro', 'Electro'],
      },
      {
        label: 'Chevreuse (Overload Anchor)',
        requiredRoles: ['buffer', 'healer'],
        preferredIds: ['chevreuse'],
        allowedElements: ['Pyro'],
      },
      {
        label: 'Off-Field Pyro/Electro',
        requiredRoles: ['off_field_dps'],
        preferredIds: ['fischl', 'xiangling', 'beidou', 'mavuika'],
        allowedElements: ['Pyro', 'Electro'],
      },
      {
        label: 'ATK Buffer / Sub-DPS',
        requiredRoles: ['buffer', 'off_field_dps', 'healer'],
        preferredIds: ['bennett', 'fischl', 'beidou', 'xiangling'],
        allowedElements: ['Pyro', 'Electro'],
      },
    ],
  },
  {
    id: 'ayaka_freeze',
    name: 'Ayaka Freeze',
    reactionFocus: 'Freeze',
    difficulty: 'Intermediate',
    description:
      'Freezes enemies in place so Ayaka’s Burst lands every tick and Blizzard Strayer grants +40% free CRIT Rate.',
    metaTierScore: 84,
    slots: [
      {
        label: 'On-Field Cryo DPS',
        requiredRoles: ['on_field_dps'],
        preferredIds: ['ayaka'],
        allowedElements: ['Cryo'],
      },
      {
        label: 'Hydro Freeze Enabler',
        requiredRoles: ['healer', 'buffer', 'off_field_dps'],
        preferredIds: ['kokomi', 'furina', 'xingqiu', 'yelan'],
        allowedElements: ['Hydro'],
      },
      {
        label: 'Anemo VV Grouper',
        requiredRoles: ['buffer', 'healer'],
        preferredIds: ['kazuha', 'sucrose', 'jean'],
        allowedElements: ['Anemo'],
      },
      {
        label: 'Cryo Battery / Sub-DPS',
        requiredRoles: ['off_field_dps', 'shielder'],
        preferredIds: ['rosaria', 'layla', 'citlali'],
        allowedElements: ['Cryo'],
      },
    ],
  },
  {
    id: 'lunar_crystallize',
    name: 'Lunar-Crystallize (Zibai Carry)',
    reactionFocus: 'Lunar-Crystallize',
    difficulty: 'Intermediate',
    description:
      'Top-tier Geo/Hydro reaction team pairing Zibai’s DEF-scaling AoE damage with Columbina and Linnea/Xilonen.',
    metaTierScore: 98,
    slots: [
      {
        label: 'On-Field Geo Carry',
        requiredRoles: ['on_field_dps'],
        preferredIds: ['zibai'],
        bisCount: 1,
        allowedElements: ['Geo'],
      },
      {
        label: 'Lunar Hydro Enabler',
        requiredRoles: ['enabler', 'buffer', 'off_field_dps'],
        preferredIds: ['columbina', 'furina', 'yelan', 'xingqiu'],
        bisCount: 1,
        allowedElements: ['Hydro'],
      },
      {
        label: 'Geo Support / Buffer',
        requiredRoles: ['buffer', 'shielder', 'healer'],
        preferredIds: ['linnea', 'xilonen', 'kachina', 'zhongli'],
        bisCount: 2,
        allowedElements: ['Geo'],
      },
      {
        label: 'Flex Buffer / Sustain',
        requiredRoles: ['buffer', 'healer', 'shielder', 'off_field_dps'],
        preferredIds: ['xilonen', 'bennett', 'furina', 'zhongli', 'fischl'],
        bisCount: 1,
      },
    ],
  },
  {
    id: 'lunar_bloom',
    name: 'Lunar-Bloom (Nefer Carry)',
    reactionFocus: 'Lunar-Bloom',
    difficulty: 'Intermediate',
    description:
      'Premier Dendro-Hydro Lunar-Bloom composition combining Nefer, Columbina, and Nilou/Nahida.',
    metaTierScore: 97,
    slots: [
      {
        label: 'On-Field Dendro Carry',
        requiredRoles: ['on_field_dps'],
        preferredIds: ['nefer', 'alhaitham'],
        allowedElements: ['Dendro'],
      },
      {
        label: 'Lunar Hydro Enabler',
        requiredRoles: ['enabler', 'buffer', 'off_field_dps'],
        preferredIds: ['columbina', 'furina', 'kokomi', 'xingqiu'],
        allowedElements: ['Hydro'],
      },
      {
        label: 'Bloom / Dendro Buffer',
        requiredRoles: ['enabler', 'buffer', 'healer'],
        preferredIds: ['nilou', 'nahida', 'yaoyao'],
        allowedElements: ['Hydro', 'Dendro'],
      },
      {
        label: 'Dendro / Sustain Flex',
        requiredRoles: ['enabler', 'healer', 'shielder', 'buffer'],
        preferredIds: ['nahida', 'yaoyao', 'kokomi', 'zhongli'],
        allowedElements: ['Dendro', 'Hydro', 'Geo'],
      },
    ],
  },
  {
    id: 'lunar_charged',
    name: 'Lunar-Charged (Flins + Ineffa)',
    reactionFocus: 'Lunar-Charged (Electro-Charged)',
    difficulty: 'Beginner-Friendly',
    description:
      'Continuous Electro-Charged AoE team leveraging Flins, Ineffa, Columbina, and Anemo VV shred.',
    metaTierScore: 95,
    slots: [
      {
        label: 'On-Field Electro Carry',
        requiredRoles: ['on_field_dps'],
        preferredIds: ['flins', 'clorinde', 'raiden_shogun'],
        allowedElements: ['Electro'],
      },
      {
        label: 'Off-Field Electro Enabler',
        requiredRoles: ['off_field_dps', 'enabler'],
        preferredIds: ['ineffa', 'fischl', 'beidou', 'yae_miko'],
        allowedElements: ['Electro'],
      },
      {
        label: 'Lunar Hydro Enabler',
        requiredRoles: ['enabler', 'buffer', 'off_field_dps', 'healer'],
        preferredIds: ['columbina', 'furina', 'xingqiu', 'yelan', 'kokomi'],
        allowedElements: ['Hydro'],
      },
      {
        label: 'Anemo VV Shredder',
        requiredRoles: ['buffer', 'healer'],
        preferredIds: ['sucrose', 'kazuha', 'jean'],
        allowedElements: ['Anemo'],
      },
    ],
  },
  {
    id: 'skirk_freeze',
    name: 'Skirk Cryo Freeze',
    reactionFocus: 'Freeze',
    difficulty: 'Intermediate',
    description:
      'High-damage Cryo hypercarry composition pairing Skirk with Hydro application and RES shred.',
    metaTierScore: 94,
    slots: [
      {
        label: 'On-Field Cryo Carry',
        requiredRoles: ['on_field_dps'],
        preferredIds: ['skirk', 'ayaka'],
        allowedElements: ['Cryo'],
      },
      {
        label: 'Hydro Buffer / Enabler',
        requiredRoles: ['buffer', 'off_field_dps', 'healer', 'enabler'],
        preferredIds: ['furina', 'columbina', 'kokomi', 'yelan', 'xingqiu'],
        allowedElements: ['Hydro'],
      },
      {
        label: 'RES Shredder / Healer',
        requiredRoles: ['buffer', 'healer'],
        preferredIds: ['xilonen', 'kazuha', 'jean', 'sucrose'],
        allowedElements: ['Geo', 'Anemo'],
      },
      {
        label: 'Cryo Sub-DPS / Shielder',
        requiredRoles: ['off_field_dps', 'shielder', 'buffer'],
        preferredIds: ['citlali', 'rosaria', 'layla', 'charlotte', 'kaeya'],
        bisCount: 1,
        allowedElements: ['Cryo'],
      },
    ],
  },
  {
    id: 'stellar_conduct',
    name: 'Stellar-Conduct (Mitya Core)',
    reactionFocus: 'Stellar-Conduct (Cryo + Electro)',
    difficulty: 'Intermediate',
    description:
      'Version 7.2 reaction powerhouse. Mitya converts Superconduct into high-damage Stellar-Conduct bursts alongside Valeriy and off-field Cryo.',
    metaTierScore: 97,
    slots: [
      {
        label: 'On-Field Electro Carry',
        requiredRoles: ['on_field_dps'],
        preferredIds: ['mitya', 'clorinde', 'raiden_shogun'],
        bisCount: 1,
        allowedElements: ['Electro'],
      },
      {
        label: 'Electro Shield / Sub-DPS',
        requiredRoles: ['shielder', 'off_field_dps', 'buffer', 'enabler'],
        preferredIds: ['valeriy', 'yae_miko', 'fischl', 'ineffa', 'beidou'],
        bisCount: 1,
        allowedElements: ['Electro'],
      },
      {
        label: 'Off-Field Cryo Enabler',
        requiredRoles: ['enabler', 'off_field_dps', 'healer', 'shielder'],
        preferredIds: ['citlali', 'charlotte', 'rosaria', 'kaeya', 'layla'],
        bisCount: 1,
        allowedElements: ['Cryo'],
      },
      {
        label: 'EM / RES Shred Buffer',
        requiredRoles: ['buffer', 'healer'],
        preferredIds: ['sucrose', 'kazuha', 'xilonen', 'jean', 'lynette'],
        bisCount: 1,
        allowedElements: ['Anemo', 'Geo'],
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
