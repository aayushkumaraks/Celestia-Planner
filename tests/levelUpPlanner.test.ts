import fs from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { registerDynamicArchetypes } from '../src/data/archetypes';
import { registerDynamicKnowledge } from '../src/data/characters';
import { generateLevelUpPlan, getTodayDomainSchedule } from '../src/engine/levelUpPlanner';
import { createDemoPlayerData } from '../src/engine/normalizer';
import { recommendTeams } from '../src/engine/teamRecommender';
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

describe('levelUpPlanner', () => {
  it('generates a prioritized level-up plan for a recommended team', () => {
    const demo = createDemoPlayerData();
    const hyperbloom = recommendTeams(demo, { focusCharacterId: 'kuki_shinobu' })[0];
    expect(hyperbloom).toBeDefined();

    // Use a Tuesday date (Tue/Fri schedule)
    const tuesday = new Date('2026-12-15T12:00:00Z');
    const plan = generateLevelUpPlan(demo, hyperbloom, tuesday);

    expect(plan.steps.length).toBeGreaterThan(0);
    expect(plan.totalEstimatedResin).toBeGreaterThan(0);
    // Kuki Shinobu is Lv. 50 in demo, so she should have an ascension step to Lv. 90
    const kukiAscend = plan.steps.find(
      (s) => s.characterId === 'kuki_shinobu' && s.category === 'ascension',
    );
    expect(kukiAscend).toBeDefined();
    expect(kukiAscend?.title).toContain('Lv. 90');
  });

  it('maps days of week to Genshin domain schedules accurately', () => {
    expect(getTodayDomainSchedule(new Date('2026-12-13T12:00:00Z'))).toBe('Daily'); // Sunday
    expect(getTodayDomainSchedule(new Date('2026-12-14T12:00:00Z'))).toBe('Mon/Thu');
    expect(getTodayDomainSchedule(new Date('2026-12-15T12:00:00Z'))).toBe('Tue/Fri');
    expect(getTodayDomainSchedule(new Date('2026-12-16T12:00:00Z'))).toBe('Wed/Sat');
  });
});
