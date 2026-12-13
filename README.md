# Celestia Planner

**Celestia Planner** is a privacy-first Manifest V3 browser extension for **Genshin Impact** players. It analyzes your synced roster, explains character roles and builds, recommends optimal parties from characters you own (plus near-complete teams you are 1 character away from unlocking), and generates a resin-efficient level-up roadmap.

> *Disclaimer: Celestia Planner is an unofficial, fan-made tool and is not affiliated with, endorsed by, or sponsored by HoYoverse / Cognosphere Pte. Ltd.*

---

## Features

- **Zero-Credential HoYoLAB Sync:** Passively captures your Battle Chronicle roster and equipped gear directly from your already-logged-in `hoyolab.com` tab—no passwords or cookies collected, and zero extra background API calls to HoYoVerse.
- **GOOD JSON Import (Optional):** Import exports from Genshin Optimizer or Inventory Kamera to include unequipped weapons and artifacts in your bag.
- **Character Archive & Roles:** Filter owned characters by Vision or role (`Main DPS`, `Sub-DPS`, `Buffer`, `Healer`, `Shielder`, `Enabler`), view build readiness scores, equipped artifacts, recommended weapons/sets, and talent priorities.
- **GitHub-Powered Knowledge Base:** Fetches sharded party configs, artifact/constellation guides (`public-data/`), and official `theBowja/genshin-db` character, talent, and constellation details directly from GitHub—so meta updates roll out without waiting for browser store reviews. Shows an **Update Knowledge Base** notification badge (`!`) when new synced roster data is detected.
- **Party Setup & Unlock Targets:** Generates 4-character parties from your owned roster (or **"Build Around a Companion"**), plus **Other Best Parties to Unlock** when you already own 3 of 4 members.
- **Level-Up Commissions:** Prioritizes upgrades by resin efficiency (Weapon Level → Character Ascension → Artifacts) with Original Resin estimates and expandable current-progress tracking.
- **Local-Only Storage:** All data stays on your device in `chrome.storage.local` with a one-click **Reset** option in **Legal & Privacy**.

---

## Tech Stack

- **Framework:** [WXT](https://wxt.dev/) (Manifest V3 — Chrome, Edge, Firefox)
- **UI:** React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Testing:** Vitest

---

## Getting Started

### Prerequisites
- Node.js 20+ and npm

### Install & Run
```bash
npm install
npm run compile   # TypeScript type-check
npm test          # Run Vitest unit tests
npm run build     # Build production bundle into .output/chrome-mv3/
```

### Load in Chrome / Edge
1. Open `chrome://extensions` (or `edge://extensions`) and enable **Developer mode**.
2. Click **Load unpacked** and select `.output/chrome-mv3/`.
3. Click the **Celestia Planner** toolbar icon to open the Side Panel, or click **Sync** to connect your HoYoLAB Battle Chronicle or import a GOOD JSON file.

### Package for Store Submission
```bash
npm run zip
```

---

## Project Structure

```
├── entrypoints/
│   ├── background.ts                  # Service worker & local storage sync
│   ├── hoyolab-interceptor.content.ts # MAIN-world passive Battle Chronicle capture
│   ├── hoyolab.content.ts             # Isolated content script & floating Sync pill
│   ├── sidepanel/                     # Side Panel entrypoint
│   └── dashboard/                     # Full-tab Dashboard entrypoint
├── public-data/                       # Sharded, interlinked GitHub meta feed
│   ├── index.json                     # Manifest & character-to-team index
│   ├── teams.json                     # Party archetypes (BiS + F2P alternatives)
│   └── characters/                    # Per-element artifact & constellation configs
├── src/
│   ├── data/                          # Runtime registries populated from GitHub
│   ├── engine/                        # Normalizer, team recommender & level-up planner
│   ├── services/                      # Sharded GitHub meta & genshin-db downloader
│   ├── storage/                       # chrome.storage.local persistence & sync fingerprints
│   ├── types/                         # TypeScript definitions
│   └── ui/                            # React components & Genshin-inspired theme
├── tests/                             # Vitest unit tests
├── CONTRIBUTING.md                    # Contributor guidelines
└── PRIVACY_POLICY.md                  # Store-ready privacy policy
```

---

## Documentation

- [Contributing Guide](CONTRIBUTING.md)
- [Privacy Policy](PRIVACY_POLICY.md)
