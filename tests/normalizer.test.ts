import { describe, expect, it } from 'vitest';
import {
  createDemoPlayerData,
  mergePlayerData,
  normalizeGOODData,
  normalizeHoYoLabData,
} from '../src/engine/normalizer';

describe('normalizer', () => {
  it('normalizes HoYoLAB Battle Chronicle payload into PlayerData', () => {
    const data = normalizeHoYoLabData({
      uid: '800123456',
      nickname: 'Aether',
      region: 'os_asia',
      level: 56,
      avatars: [
        {
          id: 10000032,
          name: 'Bennett',
          element: 'Pyro',
          fetter: 10,
          level: 80,
          rarity: 4,
          actived_constellation_num: 1,
          weapon: {
            id: 11417,
            name: 'Sapwood Blade',
            rarity: 4,
            type: 1,
            type_name: 'Sword',
            level: 90,
            promote_level: 6,
            affix_level: 1,
          },
          skills: [
            { skill_id: 1, name: 'Strike of Fortune', level: 1, skill_type: 0 },
            { skill_id: 2, name: 'Passion Overload', level: 6, skill_type: 1 },
            { skill_id: 3, name: 'Fantastic Voyage', level: 9, skill_type: 2 },
          ],
          reliquaries: [
            { id: 1, name: 'Royal Flora', pos: 1, pos_name: 'Flower', rarity: 5, level: 20 },
          ],
        },
      ],
    });

    expect(data.profile.uid).toBe('800123456');
    expect(data.profile.syncSource).toBe('hoyolab');
    expect(data.characters).toHaveLength(1);
    expect(data.characters[0].id).toBe('bennett');
    expect(data.characters[0].constellation).toBe(1);
    expect(data.characters[0].talents.burst).toBe(9);
    expect(data.characters[0].investmentScore).toBeGreaterThan(70);
  });

  it('normalizes GOOD JSON format into PlayerData', () => {
    const data = normalizeGOODData(
      {
        format: 'GOOD',
        version: 2,
        source: 'InventoryKamera',
        characters: [
          {
            key: 'KukiShinobu',
            level: 90,
            constellation: 2,
            ascension: 6,
            talent: { auto: 1, skill: 8, burst: 1 },
          },
        ],
        weapons: [
          {
            key: 'IronSting',
            level: 90,
            ascension: 6,
            refinement: 1,
            location: 'KukiShinobu',
          },
        ],
      },
      55,
    );

    expect(data.profile.syncSource).toBe('good_json');
    expect(data.characters[0].id).toBe('kuki_shinobu');
    expect(data.characters[0].weapon?.name).toBe('Iron Sting');
  });

  it('creates a valid demo roster with computed investment scores', () => {
    const demo = createDemoPlayerData();
    expect(demo.characters.length).toBeGreaterThanOrEqual(8);
    expect(demo.characters.every((c) => typeof c.investmentScore === 'number')).toBe(true);
  });

  it('preserves existing character details when merging summary-only HoYoLAB sync', () => {
    const firstSync = normalizeHoYoLabData({
      uid: '800123456',
      nickname: 'Aether',
      region: 'os_asia',
      level: 56,
      avatars: [
        {
          id: 10000032,
          name: 'Bennett',
          element: 'Pyro',
          fetter: 10,
          level: 80,
          rarity: 4,
          actived_constellation_num: 1,
          skills: [
            { skill_id: 1, name: 'Strike of Fortune', level: 1, skill_type: 0 },
            { skill_id: 2, name: 'Passion Overload', level: 6, skill_type: 1 },
            { skill_id: 3, name: 'Fantastic Voyage', level: 9, skill_type: 2 },
          ],
          reliquaries: [
            { id: 1, name: 'Royal Flora', pos: 1, pos_name: 'Flower', rarity: 5, level: 20 },
          ],
        },
      ],
    });

    const summaryOnlySync = normalizeHoYoLabData({
      uid: '800123456',
      nickname: 'Aether',
      region: 'os_asia',
      level: 57,
      avatars: [
        {
          id: 10000032,
          name: 'Bennett',
          element: 'Pyro',
          fetter: 10,
          level: 90,
          rarity: 4,
          actived_constellation_num: 5,
        },
      ],
    });

    const merged = mergePlayerData(firstSync, summaryOnlySync);
    expect(merged.characters[0].level).toBe(90);
    expect(merged.characters[0].constellation).toBe(5);
    expect(merged.characters[0].talents.burst).toBe(9);
    expect(merged.characters[0].artifacts).toHaveLength(1);
    expect(merged.characters[0].detailsSynced).toBe(true);
  });

  it('upserts partial single-character sync without removing other roster characters', () => {
    const existing = normalizeHoYoLabData({
      uid: '800123456',
      nickname: 'Aether',
      region: 'os_asia',
      level: 56,
      avatars: [
        {
          id: 10000032,
          name: 'Bennett',
          element: 'Pyro',
          fetter: 10,
          level: 80,
          rarity: 4,
          actived_constellation_num: 1,
        },
      ],
    });

    const singleChar = normalizeHoYoLabData({
      uid: '800123456',
      nickname: 'Aether',
      region: 'os_asia',
      level: 56,
      avatars: [
        {
          id: 10000089,
          name: 'Furina',
          element: 'Hydro',
          fetter: 10,
          level: 90,
          rarity: 5,
          actived_constellation_num: 0,
          skills: [
            { skill_id: 1, name: 'Soloist', level: 1, skill_type: 0 },
            { skill_id: 2, name: 'Salon Solitaire', level: 10, skill_type: 1 },
            { skill_id: 3, name: 'Let the People Rejoice', level: 10, skill_type: 2 },
          ],
        },
      ],
    });

    const merged = mergePlayerData(existing, singleChar, {
      detailedCharIds: new Set(['furina']),
      partial: true,
    });
    expect(merged.characters).toHaveLength(2);
    expect(merged.characters.find((c) => c.id === 'bennett')).toBeDefined();
    expect(merged.characters.find((c) => c.id === 'furina')?.talents.burst).toBe(10);
    expect(merged.characters.find((c) => c.id === 'furina')?.detailsSynced).toBe(true);
  });
});
