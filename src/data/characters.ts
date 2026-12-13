import type { CharacterKnowledge } from '../types/knowledge';

/**
 * Minimal offline/starter character fallback bundled in the extension.
 * Full 45+ character guides & future patch updates are fetched from GitHub (public-data/meta.json)
 * and cached locally in chrome.storage.local.
 */
export const CHARACTER_KNOWLEDGE: Record<string, CharacterKnowledge> = {
  bennett: {
    id: 'bennett',
    name: 'Bennett',
    rarity: 4,
    element: 'Pyro',
    weaponType: 'Sword',
    primaryRole: 'buffer',
    secondaryRoles: ['healer'],
    roleSummary:
      'Premier ATK buffer and healer. His Burst creates an Inspiration Field that massively boosts active character ATK and heals.',
    scalingStats: ['ER', 'HP'],
    erRequirement: [200, 240],
    talentPriority: ['burst', 'skill', 'normal'],
    targetTalents: { normal: 1, skill: 6, burst: 9 },
    talentBook: 'Resistance',
    talentDomainDays: 'Tue/Fri',
    bossMaterial: 'Everflame Seed',
    keyConstellations: [
      {
        level: 1,
        summary: 'Removes the HP threshold on his ATK buff and adds 20% Base ATK.',
        impact: 'game_changing',
      },
    ],
    recommendedWeapons: {
      fiveStar: ['Mistsplitter Reforged', 'Aquila Favonia', 'Skyward Blade'],
      fourStar: ['The Alley Flash', 'Sapwood Blade', 'Favonius Sword'],
      f2p: ['Sapwood Blade', 'Prototype Rancour'],
    },
    artifacts: {
      sets: ['4pc Noblesse Oblige', '4pc Instructor'],
      sands: ['Energy Recharge%'],
      goblet: ['HP%'],
      circlet: ['Healing Bonus%', 'HP%'],
      substats: ['Energy Recharge%', 'HP%'],
    },
    synergyTags: ['atk_buffer', 'healer', 'pyro_battery', 'national_core'],
  },
  xiangling: {
    id: 'xiangling',
    name: 'Xiangling',
    rarity: 4,
    element: 'Pyro',
    weaponType: 'Polearm',
    primaryRole: 'off_field_dps',
    secondaryRoles: ['enabler'],
    roleSummary:
      'Top-tier off-field Pyro DPS. Pyronado snapshots ATK buffs and has no ICD, making it ideal for Vaporize and Melt.',
    scalingStats: ['ATK', 'EM', 'ER'],
    erRequirement: [180, 220],
    talentPriority: ['burst', 'skill', 'normal'],
    targetTalents: { normal: 1, skill: 6, burst: 9 },
    talentBook: 'Diligence',
    talentDomainDays: 'Tue/Fri',
    bossMaterial: 'Everflame Seed',
    keyConstellations: [
      {
        level: 4,
        summary: 'Increases Pyronado duration by 40% (massive DPS increase).',
        impact: 'game_changing',
      },
    ],
    recommendedWeapons: {
      fiveStar: ['Engulfing Lightning', 'Staff of the Scarlet Sands', 'Staff of Homa'],
      fourStar: ['The Catch', "Dragon's Bane", 'Favonius Lance'],
      f2p: ['The Catch'],
    },
    artifacts: {
      sets: ['4pc Emblem of Severed Fate', '4pc Crimson Witch of Flames'],
      sands: ['Energy Recharge%', 'Elemental Mastery', 'ATK%'],
      goblet: ['Pyro DMG Bonus%'],
      circlet: ['CRIT Rate%', 'CRIT DMG%'],
      substats: ['Energy Recharge%', 'CRIT Rate%', 'CRIT DMG%', 'Elemental Mastery'],
    },
    synergyTags: ['off_field_pyro', 'vaporize_dps', 'national_core'],
  },
  xingqiu: {
    id: 'xingqiu',
    name: 'Xingqiu',
    rarity: 4,
    element: 'Hydro',
    weaponType: 'Sword',
    primaryRole: 'off_field_dps',
    secondaryRoles: ['enabler', 'shielder'],
    roleSummary:
      'Backbone off-field Hydro applier with damage reduction, interruption resistance, and strong single-target Burst damage.',
    scalingStats: ['ATK', 'ER'],
    erRequirement: [180, 220],
    talentPriority: ['burst', 'skill', 'normal'],
    targetTalents: { normal: 1, skill: 8, burst: 9 },
    talentBook: 'Gold',
    talentDomainDays: 'Wed/Sat',
    bossMaterial: 'Cleansing Heart',
    keyConstellations: [
      {
        level: 6,
        summary: 'Significantly boosts Burst damage and refunds Energy.',
        impact: 'game_changing',
      },
    ],
    recommendedWeapons: {
      fiveStar: ['Primordial Jade Cutter', 'Mistsplitter Reforged'],
      fourStar: ['Sacrificial Sword', 'Favonius Sword', 'Fleuve Cendre Ferryman'],
      f2p: ['Fleuve Cendre Ferryman', 'Amenoma Kageuchi'],
    },
    artifacts: {
      sets: ['4pc Emblem of Severed Fate'],
      sands: ['ATK%', 'Energy Recharge%'],
      goblet: ['Hydro DMG Bonus%'],
      circlet: ['CRIT Rate%', 'CRIT DMG%'],
      substats: ['Energy Recharge%', 'CRIT Rate%', 'CRIT DMG%', 'ATK%'],
    },
    synergyTags: ['off_field_hydro', 'national_core', 'hyperbloom_driver'],
  },
  fischl: {
    id: 'fischl',
    name: 'Fischl',
    rarity: 4,
    element: 'Electro',
    weaponType: 'Bow',
    primaryRole: 'off_field_dps',
    secondaryRoles: ['enabler'],
    roleSummary:
      'High-damage off-field Electro turret and battery. Her A4 passive makes her extraordinary in Aggravate teams.',
    scalingStats: ['ATK', 'EM'],
    erRequirement: [110, 130],
    talentPriority: ['skill', 'burst', 'normal'],
    targetTalents: { normal: 1, skill: 9, burst: 6 },
    talentBook: 'Ballad',
    talentDomainDays: 'Wed/Sat',
    bossMaterial: 'Lightning Prism',
    keyConstellations: [
      {
        level: 6,
        summary: 'Extends Oz duration and adds coordinated attacks with the active character.',
        impact: 'game_changing',
      },
    ],
    recommendedWeapons: {
      fiveStar: ['Aqua Simulacra', 'Polar Star', 'Skyward Harp'],
      fourStar: ['The Stringless', 'Song of Stillness'],
      f2p: ['The Stringless', 'Prototype Crescent'],
    },
    artifacts: {
      sets: ['4pc Golden Troupe', '2pc Thundering Fury + 2pc ATK%'],
      sands: ['ATK%', 'Elemental Mastery'],
      goblet: ['Electro DMG Bonus%'],
      circlet: ['CRIT Rate%', 'CRIT DMG%'],
      substats: ['CRIT Rate%', 'CRIT DMG%', 'ATK%', 'Elemental Mastery'],
    },
    synergyTags: ['off_field_electro', 'aggravate_core'],
  },
  sucrose: {
    id: 'sucrose',
    name: 'Sucrose',
    rarity: 4,
    element: 'Anemo',
    weaponType: 'Catalyst',
    primaryRole: 'buffer',
    secondaryRoles: ['enabler'],
    roleSummary:
      'Anemo grouper, Viridescent Venerer RES shredder, and team-wide Elemental Mastery sharer.',
    scalingStats: ['EM', 'ER'],
    erRequirement: [140, 170],
    talentPriority: ['burst', 'skill', 'normal'],
    targetTalents: { normal: 1, skill: 6, burst: 6 },
    talentBook: 'Freedom',
    talentDomainDays: 'Mon/Thu',
    bossMaterial: 'Hurricane Seed',
    keyConstellations: [
      {
        level: 1,
        summary: 'Grants an extra Skill charge for better grouping and Energy.',
        impact: 'high',
      },
    ],
    recommendedWeapons: {
      fiveStar: ['A Thousand Floating Dreams'],
      fourStar: ['Sacrificial Fragments', 'Wandering Evenstar'],
      f2p: ['Thrilling Tales of Dragon Slayers', 'Magic Guide'],
    },
    artifacts: {
      sets: ['4pc Viridescent Venerer'],
      sands: ['Elemental Mastery'],
      goblet: ['Elemental Mastery'],
      circlet: ['Elemental Mastery'],
      substats: ['Elemental Mastery', 'Energy Recharge%'],
    },
    synergyTags: ['vv_shred', 'em_buffer', 'grouper'],
  },
  kuki_shinobu: {
    id: 'kuki_shinobu',
    name: 'Kuki Shinobu',
    rarity: 4,
    element: 'Electro',
    weaponType: 'Sword',
    primaryRole: 'enabler',
    secondaryRoles: ['healer'],
    roleSummary:
      'Best-in-slot Hyperbloom trigger and reliable Skill-based healer. Only needs Character Level 90 and Elemental Mastery.',
    scalingStats: ['EM', 'HP'],
    erRequirement: [100, 120],
    talentPriority: ['skill', 'burst', 'normal'],
    targetTalents: { normal: 1, skill: 8, burst: 1 },
    talentBook: 'Elegance',
    talentDomainDays: 'Tue/Fri',
    bossMaterial: 'Runic Fang',
    keyConstellations: [
      {
        level: 2,
        summary: 'Gives 100% uptime on her healing & Electro ring.',
        impact: 'high',
      },
    ],
    recommendedWeapons: {
      fiveStar: ['Freedom-Sworn', 'Key of Khaj-Nisut'],
      fourStar: ['Iron Sting', 'Toukabou Shigure'],
      f2p: ['Iron Sting', 'Dark Iron Sword'],
    },
    artifacts: {
      sets: ['4pc Flower of Paradise Lost', '4pc Gilded Dreams'],
      sands: ['Elemental Mastery'],
      goblet: ['Elemental Mastery'],
      circlet: ['Elemental Mastery'],
      substats: ['Elemental Mastery', 'HP%'],
    },
    synergyTags: ['hyperbloom_trigger', 'healer', 'off_field_electro'],
  },
  chevreuse: {
    id: 'chevreuse',
    name: 'Chevreuse',
    rarity: 4,
    element: 'Pyro',
    weaponType: 'Polearm',
    primaryRole: 'buffer',
    secondaryRoles: ['healer'],
    roleSummary:
      'Dedicated Overload buffer who shreds 40% Pyro & Electro RES and grants up to 40% ATK when the team is strictly Pyro + Electro.',
    scalingStats: ['HP'],
    erRequirement: [120, 150],
    talentPriority: ['skill', 'burst', 'normal'],
    targetTalents: { normal: 1, skill: 8, burst: 6 },
    talentBook: 'Order',
    talentDomainDays: 'Wed/Sat',
    bossMaterial: 'Fontemer Unihorn',
    keyConstellations: [
      {
        level: 6,
        summary: 'Grants up to 60% Pyro & Electro DMG Bonus after healing.',
        impact: 'game_changing',
      },
    ],
    recommendedWeapons: {
      fiveStar: ['Staff of Homa'],
      fourStar: ['Dialogues of the Desert Sages', 'Rightful Reward', 'Favonius Lance'],
      f2p: ['Black Tassel', 'Rightful Reward'],
    },
    artifacts: {
      sets: ['4pc Song of Days Past', '4pc Noblesse Oblige'],
      sands: ['HP%'],
      goblet: ['HP%'],
      circlet: ['HP%', 'Healing Bonus%'],
      substats: ['HP%', 'Energy Recharge%'],
    },
    synergyTags: ['overload_core', 'healer', 'atk_buffer'],
  },
  yaoyao: {
    id: 'yaoyao',
    name: 'Yaoyao',
    rarity: 4,
    element: 'Dendro',
    weaponType: 'Polearm',
    primaryRole: 'healer',
    secondaryRoles: ['enabler'],
    roleSummary:
      'Reliable off-field Dendro applier and strong team-wide healer for Aggravate, Spread, and Bloom teams.',
    scalingStats: ['HP', 'ER'],
    erRequirement: [150, 180],
    talentPriority: ['skill', 'burst', 'normal'],
    targetTalents: { normal: 1, skill: 8, burst: 8 },
    talentBook: 'Diligence',
    talentDomainDays: 'Tue/Fri',
    bossMaterial: 'Quelled Creeper',
    keyConstellations: [],
    recommendedWeapons: {
      fiveStar: ['Engulfing Lightning'],
      fourStar: ['Favonius Lance', 'Rightful Reward'],
      f2p: ['Black Tassel', 'Favonius Lance'],
    },
    artifacts: {
      sets: ['4pc Deepwood Memories'],
      sands: ['HP%', 'Energy Recharge%'],
      goblet: ['HP%'],
      circlet: ['Healing Bonus%', 'HP%'],
      substats: ['HP%', 'Energy Recharge%'],
    },
    synergyTags: ['off_field_dendro', 'healer'],
  },
  raiden_shogun: {
    id: 'raiden_shogun',
    name: 'Raiden Shogun',
    rarity: 5,
    element: 'Electro',
    weaponType: 'Polearm',
    primaryRole: 'on_field_dps',
    secondaryRoles: ['buffer', 'enabler'],
    roleSummary:
      'Dual-role Electro powerhouse: on-field Burst carry who restores team Energy, or full-EM Hyperbloom trigger.',
    scalingStats: ['ER', 'ATK', 'EM'],
    erRequirement: [220, 270],
    talentPriority: ['burst', 'skill', 'normal'],
    targetTalents: { normal: 1, skill: 8, burst: 9 },
    talentBook: 'Light',
    talentDomainDays: 'Wed/Sat',
    bossMaterial: 'Storm Beads',
    keyConstellations: [
      {
        level: 2,
        summary: 'Burst ignores 60% of enemy DEF (~40%+ personal DPS gain).',
        impact: 'game_changing',
      },
    ],
    recommendedWeapons: {
      fiveStar: ['Engulfing Lightning', 'Staff of Homa'],
      fourStar: ['The Catch', "Dragon's Bane"],
      f2p: ['The Catch'],
    },
    artifacts: {
      sets: ['4pc Emblem of Severed Fate'],
      sands: ['Energy Recharge%', 'ATK%'],
      goblet: ['Electro DMG Bonus%', 'ATK%'],
      circlet: ['CRIT Rate%', 'CRIT DMG%'],
      substats: ['Energy Recharge%', 'CRIT Rate%', 'CRIT DMG%', 'ATK%'],
    },
    synergyTags: ['electro_dps', 'national_core', 'hyperbloom_trigger'],
  },
  nahida: {
    id: 'nahida',
    name: 'Nahida',
    rarity: 5,
    element: 'Dendro',
    weaponType: 'Catalyst',
    primaryRole: 'enabler',
    secondaryRoles: ['off_field_dps', 'buffer'],
    roleSummary:
      'Best-in-slot Dendro applier and EM buffer. Essential anchor for Hyperbloom, Aggravate, Spread, and Nilou Bloom.',
    scalingStats: ['EM'],
    erRequirement: [110, 130],
    talentPriority: ['skill', 'burst', 'normal'],
    targetTalents: { normal: 1, skill: 9, burst: 8 },
    talentBook: 'Ingenuity',
    talentDomainDays: 'Tue/Fri',
    bossMaterial: 'Quelled Creeper',
    keyConstellations: [
      {
        level: 2,
        summary: 'Allows Bloom/Hyperbloom/Burgeon to CRIT and shreds DEF by 30% on Quicken.',
        impact: 'game_changing',
      },
    ],
    recommendedWeapons: {
      fiveStar: ['A Thousand Floating Dreams', 'Kagura’s Verity'],
      fourStar: ['Sacrificial Fragments', 'Wandering Evenstar', 'The Widsith'],
      f2p: ['Magic Guide', 'Mappa Mare'],
    },
    artifacts: {
      sets: ['4pc Deepwood Memories', '4pc Gilded Dreams'],
      sands: ['Elemental Mastery'],
      goblet: ['Elemental Mastery', 'Dendro DMG Bonus%'],
      circlet: ['Elemental Mastery', 'CRIT Rate%'],
      substats: ['Elemental Mastery', 'CRIT Rate%', 'CRIT DMG%'],
    },
    synergyTags: ['off_field_dendro', 'em_buffer', 'hyperbloom_core'],
  },
};

const DYNAMIC_KNOWLEDGE: Record<string, CharacterKnowledge> = {};

export function registerDynamicKnowledge(entries: Record<string, CharacterKnowledge>): void {
  for (const [k, v] of Object.entries(entries)) {
    DYNAMIC_KNOWLEDGE[k] = v;
  }
}

/**
 * Looks up character knowledge by case-insensitive name or normalized ID.
 * Remote/downloaded GitHub entries take precedence over bundled starter fallbacks.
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
