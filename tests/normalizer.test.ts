import { describe, expect, it } from 'vitest';
import {
  createDemoPlayerData,
  normalizeGOODData,
  normalizeHoYoLabData,
} from '../src/engine/normalizer';
import {
  formatCooldownDuration,
  getHoYoLabCooldownRemainingMs,
  HOYOLAB_SYNC_COOLDOWN_MS,
} from '../src/storage/playerStore';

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

  it('enforces 24h cooldown only after a HoYoLAB sync', () => {
    const demo = createDemoPlayerData();
    expect(getHoYoLabCooldownRemainingMs(demo)).toBe(0);

    const hoyo = normalizeHoYoLabData({
      uid: '900553919',
      avatars: [],
    });
    const syncedAt = Date.parse(hoyo.profile.lastSyncedAt);
    expect(getHoYoLabCooldownRemainingMs(hoyo, syncedAt + 60_000)).toBe(
      HOYOLAB_SYNC_COOLDOWN_MS - 60_000,
    );
    expect(formatCooldownDuration(HOYOLAB_SYNC_COOLDOWN_MS - 60_000)).toBe('23h 59m');
    expect(getHoYoLabCooldownRemainingMs(hoyo, syncedAt + HOYOLAB_SYNC_COOLDOWN_MS)).toBe(0);
  });
});
