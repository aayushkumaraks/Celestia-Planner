import { describe, expect, it } from 'vitest';
import { createDemoPlayerData } from '../src/engine/normalizer';
import {
  parseGenshinDbToKnowledge,
  toGenshinDbSlug,
} from '../src/services/knowledgeDownloader';
import { computeRosterFingerprint } from '../src/storage/knowledgeStore';

describe('knowledgeDownloader', () => {
  it('converts character names to genshin-db slugs', () => {
    expect(toGenshinDbSlug('Kuki Shinobu')).toBe('kukishinobu');
    expect(toGenshinDbSlug('Kaedehara Kazuha')).toBe('kaedeharakazuha');
    expect(toGenshinDbSlug('Hu Tao')).toBe('hutao');
    expect(toGenshinDbSlug('Traveler (Dendro)')).toBe('aether');
  });

  it('parses genshin-db character and talent JSON into CharacterKnowledge', () => {
    const knowledge = parseGenshinDbToKnowledge(
      {
        name: 'Navia',
        rarity: 5,
        elementText: 'Geo',
        weaponText: 'Claymore',
        substatText: 'CRIT DMG',
        description: 'President of the Spina di Rosula.',
        costs: {
          ascend4: [
            { name: 'Prithiva Topaz Chunk', count: 3 },
            { name: 'Artificed Spare Clockwork Component — Coppelius', count: 8 },
          ],
        },
      },
      {
        name: 'Navia',
        combat2: { name: 'Ceremonial Crystalshot', description: 'Fires Rosula Shardshots.' },
        costs: {
          lvl2: [{ name: 'Teachings of Equity', count: 3 }],
        },
      },
    );

    expect(knowledge.id).toBe('navia');
    expect(knowledge.element).toBe('Geo');
    expect(knowledge.weaponType).toBe('Claymore');
    expect(knowledge.primaryRole).toBe('on_field_dps');
    expect(knowledge.talentBook).toBe('Equity');
    expect(knowledge.talentDomainDays).toBe('Mon/Thu');
    expect(knowledge.bossMaterial).toBe('Artificed Spare Clockwork Component — Coppelius');
  });

  it('detects roster changes via computeRosterFingerprint', () => {
    const demo1 = createDemoPlayerData();
    const demo2 = createDemoPlayerData();
    expect(computeRosterFingerprint(demo1)).toBe(computeRosterFingerprint(demo2));

    demo2.characters[0].level += 1;
    expect(computeRosterFingerprint(demo1)).not.toBe(computeRosterFingerprint(demo2));
  });
});
