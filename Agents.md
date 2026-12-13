# Agents Guide — Maintaining `public-data/`

`public-data/` is the live GitHub-hosted knowledge base for **Celestia Planner**. Keeping all party, artifact, and constellation configs here allows the extension to receive meta updates automatically without waiting for Chrome Web Store or Firefox Add-ons reviews.

At runtime, the extension fetches from:
`https://raw.githubusercontent.com/aayushkumaraks/Celestia-Planner/main/public-data/`

Official base stats, talent books, domain schedules, boss materials, and full C1–C6 descriptions are fetched separately from `theBowja/genshin-db` and merged in `src/services/knowledgeDownloader.ts`.

---

## Directory Structure

```text
public-data/
├── index.json               # Manifest, version number, and character-to-team index
├── teams.json               # All 4-slot party archetypes (BiS + F2P alternatives)
└── characters/
    ├── anemo.json
    ├── cryo.json
    ├── dendro.json
    ├── electro.json
    ├── geo.json
    ├── hydro.json
    └── pyro.json
```

### 1. `public-data/index.json`
Manifest and reverse lookup index:
- `version` *(number)*: Monotonic integer. **Must be incremented whenever `public-data/` changes** so clients detect updates.
- `updatedAt` *(string)*: ISO date (`YYYY-MM-DD`).
- `teamFile` *(string)*: `"teams.json"`.
- `elementFiles` *(Record<string, string>)*: Maps lowercase element (`"pyro"`, `"hydro"`, etc.) to `"characters/<element>.json"`.
- `characterIndex` *(Record<string, { element, file, bestTeams }>)*: Maps each normalized character ID (e.g. `"mavuika"`) to its element file and ordered `bestTeams` IDs.

### 2. `public-data/teams.json`
Contains `{ version, updatedAt, archetypes: TeamArchetype[] }`:
- `id`: Unique `snake_case` team identifier (e.g. `"skirk_freeze"`).
- `name`, `reactionFocus`, `difficulty`, `description`, `metaTierScore` (1–100).
- `slots`: Fixed 4-element tuple `[slot0, slot1, slot2, slot3]`:
  - `label`: Display name for the slot (e.g. `"On-Field Cryo Carry"`).
  - `requiredRoles`: Array from `on_field_dps | off_field_dps | buffer | healer | shielder | enabler`.
  - `allowedElements` *(optional)*: Restricts slot to specific Vision elements.
  - `preferredIds` *(optional)*: Ordered from **Meta BiS** first to **5★/4★/F2P alternatives** after.
  - `bisCount` *(optional, default `1`)*: Number of leading `preferredIds` treated as `BiS` (remaining matches are labeled `Alt`).
  - `strictPreferred` *(optional, boolean)*: Set `true` on anchor/carry slots (e.g. Skirk in `skirk_freeze`, Chevreuse in `chevreuse_overload`) so unrelated units never replace the team's defining character.

### 3. `public-data/characters/<element>.json`
Contains `{ element, teamFile: "teams.json", characters: Record<id, CharacterEntry> }`. Each character entry includes:
- `id` (`snake_case`, matching `normalizeCharacterId`), `name`, `rarity` (`4 | 5`), `element`, `weaponType`.
- `primaryRole`, `secondaryRoles`, `roleSummary`.
- `scalingStats`, `erRequirement` (`[min, max]`), `talentPriority`, `targetTalents`.
- `talentBook`, `talentDomainDays`, `bossMaterial`.
- `recommendedWeapons` (`{ fiveStar, fourStar, f2p }`).
- `artifacts` (`{ sets, sands, goblet, circlet, substats }`).
- `synergyTags` (`string[]`).
- `keyConstellations`: Array of `{ level, summary, impact: "game_changing" | "high" | "moderate" }`.
- `bestTeams`: Array of `{ id: "<team_id>", file: "teams.json" }`.

---

## How to Update `public-data/`

### Adding or Updating a Character
1. Open the matching `public-data/characters/<element>.json` file.
2. Add or update the character under `characters["<snake_case_id>"]` (matching `src/types/knowledge.ts`).
3. Add or update the entry in `public-data/index.json` under `characterIndex["<snake_case_id>"]`.
4. If the character belongs in existing or new teams, update `preferredIds` in `public-data/teams.json` and `bestTeams` in both `index.json` and `characters/<element>.json`.

### Adding or Updating a Team
1. Edit `public-data/teams.json` under `archetypes`.
2. Order each slot's `preferredIds` from BiS to F2P alternatives, set `bisCount`, and set `strictPreferred: true` on any mandatory anchor/carry slot.
3. Add the team ID to `bestTeams` for the relevant characters in `public-data/index.json` and `public-data/characters/<element>.json`.

### Bump Version & Validate
1. Increment `version` and update `updatedAt` in `public-data/index.json` (and `public-data/teams.json` if modified).
2. Run local checks before committing:
   ```bash
   npm run compile && npm test
   ```
   Unit tests in `tests/teamRecommender.test.ts` and `tests/levelUpPlanner.test.ts` load `public-data/` directly, and `.github/workflows/ci.yml` validates all JSON files in `public-data/` on every push to `main`.
