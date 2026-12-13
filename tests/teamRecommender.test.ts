import { describe, expect, it } from 'vitest';
import { createDemoPlayerData } from '../src/engine/normalizer';
import { recommendPotentialTeams, recommendTeams } from '../src/engine/teamRecommender';

describe('teamRecommender', () => {
  it('recommends valid 4-character teams without duplicating characters', () => {
    const demo = createDemoPlayerData();
    const teams = recommendTeams(demo);

    expect(teams.length).toBeGreaterThan(0);
    for (const team of teams) {
      expect(team.members).toHaveLength(4);
      const ids = team.members.map((m) => m.character.id);
      expect(new Set(ids).size).toBe(4);
    }
  });

  it('supports "Build Around" focusCharacterId filtering', () => {
    const demo = createDemoPlayerData();
    const teams = recommendTeams(demo, { focusCharacterId: 'kuki_shinobu' });

    expect(teams.length).toBeGreaterThan(0);
    for (const team of teams) {
      const ids = team.members.map((m) => m.character.id);
      expect(ids).toContain('kuki_shinobu');
    }
  });

  it('recommends 3/4 potential teams with 1 missing target slot', () => {
    const demo = createDemoPlayerData();
    const potential = recommendPotentialTeams(demo);

    expect(potential.length).toBeGreaterThan(0);
    for (const pt of potential) {
      const missingSlots = pt.slots.filter((s) => s.isMissing);
      expect(missingSlots).toHaveLength(1);
      expect(pt.missingLabel.length).toBeGreaterThan(0);
    }
  });
});
