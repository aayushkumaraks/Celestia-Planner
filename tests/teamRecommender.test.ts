import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { registerDynamicArchetypes } from '../src/data/archetypes';
import { registerDynamicKnowledge } from '../src/data/characters';
import { createDemoPlayerData } from '../src/engine/normalizer';
import { recommendPotentialTeams, recommendTeams } from '../src/engine/teamRecommender';
import type { RemoteElementFile, RemoteMetaIndex } from '../src/services/knowledgeDownloader';
import type { TeamArchetype } from '../src/types/knowledge';

beforeAll(() => {
  const index = JSON.parse(fs.readFileSync('public-data/index.json', 'utf8')) as RemoteMetaIndex;
  const teams = JSON.parse(
    fs.readFileSync(`public-data/${index.teamFile}`, 'utf8'),
  ) as { archetypes: TeamArchetype[] };
  registerDynamicArchetypes(teams.archetypes);

  for (const relPath of Object.values(index.elementFiles)) {
    const elFile = JSON.parse(
      fs.readFileSync(`public-data/${relPath}`, 'utf8'),
    ) as RemoteElementFile;
    registerDynamicKnowledge(elFile.characters);
  }
});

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

  it('enforces strictPreferred anchor slots (e.g. Chevreuse Overload requires Chevreuse)', () => {
    const demo = createDemoPlayerData();
    // Remove Chevreuse from demo roster
    demo.characters = demo.characters.filter((c) => c.id !== 'chevreuse');
    const teams = recommendTeams(demo);
    expect(teams.some((t) => t.archetype.id === 'chevreuse_overload')).toBe(false);
  });
});
