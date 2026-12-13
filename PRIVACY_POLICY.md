# Privacy Policy — Celestia Planner

**Last Updated:** December 13, 2026

Celestia Planner is an unofficial, fan-made browser extension for Genshin Impact players. It is **not affiliated with, endorsed by, or sponsored by HoYoverse / Cognosphere Pte. Ltd.**

## 1. Data We Read
- **HoYoLAB Battle Chronicle (On-Demand Passive Capture):** When you visit `act.hoyolab.com` and click **Sync to Celestia Planner**, the extension reads the Genshin Impact character roster, levels, constellations, equipped weapons, and equipped artifacts already loaded by your browser session.
- **GOOD JSON Import (Optional):** If you choose to import a GOOD-format JSON file, it is parsed locally in your browser.
- **No Credentials Collected:** Celestia Planner never asks for, reads, or stores your HoYoverse username, password, or authentication cookies.

## 2. Where Data Is Stored
- **100% Local Storage:** All synced roster data, downloaded character guides, and level-up checklist progress are stored locally on your device using `chrome.storage.local`.
- **No Developer Servers or Analytics:** Celestia Planner does not operate any backend server, telemetry, crash reporting, or third-party analytics. Your data is never transmitted to the developer or sold to third parties.

## 3. External Network Requests
- **GitHub Raw CDN (`raw.githubusercontent.com`):**
  - The extension fetches public, static JSON party and build metadata (`public-data/index.json`, `public-data/teams.json`, and `public-data/characters/<element>.json`) from `https://raw.githubusercontent.com/aayushkumaraks/Celestia-Planner` (auto-refreshed up to once every 12 hours or on demand).
  - When you click **Download Knowledge** or **Update Knowledge Base**, the extension also fetches public character, talent, and constellation JSON files from `https://raw.githubusercontent.com/theBowja/genshin-db`.
- **HoYoLAB:** Celestia Planner does not make background API requests to HoYoLAB.

## 4. Data Deletion
You can delete all stored data at any time by clicking the **ⓘ (Legal & Privacy)** button in the extension header and selecting **Reset**, or by uninstalling the extension.
