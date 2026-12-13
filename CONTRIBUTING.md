# Contributing to Celestia Planner

Thank you for your interest in contributing to **Celestia Planner**!

## Local Development

1. **Clone & Install**
   ```bash
   git clone https://github.com/aayushkumaraks/Celestia-Planner.git
   cd Celestia-Planner
   npm install
   ```

2. **Run in Dev Mode**
   ```bash
   npm run dev          # Chrome / Edge MV3 with hot reload
   npm run dev:firefox  # Firefox MV2/MV3
   ```

3. **Run Checks Before Opening a PR**
   ```bash
   npm run compile      # TypeScript type-check (tsc --noEmit)
   npm test             # Run Vitest unit tests
   npm run build        # Verify production extension bundle
   ```

---

## Adding or Updating Character & Team Guides

- **Curated Character Guides:** Edit [src/data/characters.ts](src/data/characters.ts) to add or refine roles (`on_field_dps`, `off_field_dps`, `buffer`, `healer`, `shielder`, `enabler`), talent priorities, recommended weapons, artifact sets, and constellation breakpoints.
- **Team Archetypes:** Edit [src/data/archetypes.ts](src/data/archetypes.ts) to add new 4-slot team templates.
- **Tests:** Add or update tests in `tests/` when changing normalization, team scoring, or level-up planning logic.

---

## Project & Safety Rules

- **No Credential Collection:** Never ask for HoYoverse passwords, tokens, or raw cookies.
- **No Background HoYoLAB API Scraping:** HoYoLAB sync must remain passive (capturing already-loaded Battle Chronicle responses) and respect the 24-hour re-sync cooldown.
- **No Copyrighted Game Assets:** Do not commit ripped in-game portraits, splash art, or trademarked HoYoverse icons.
- **Minimal Permissions:** Keep `host_permissions` and browser permissions in [wxt.config.ts](wxt.config.ts) strictly scoped to what is actively used.

---

## Submitting a Pull Request

1. Create a feature branch from `main`.
2. Make focused changes and keep commits clean.
3. Ensure `npm run compile`, `npm test`, and `npm run build` all pass with zero errors.
4. Open a Pull Request describing what changed and why.
