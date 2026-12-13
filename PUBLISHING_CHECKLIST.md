# Publishing Checklist — Celestia Planner

Before submitting **Celestia Planner** to the Chrome Web Store, Microsoft Edge Add-ons, or Firefox Add-ons:

## 1. Assets & Branding (Required by Chrome Web Store)
- [x] Extension icons added in `public/icon/` (`16.png`, `32.png`, `48.png`, `128.png`) and wired in `wxt.config.ts` (original celestial compass artwork, no copyrighted HoYoverse assets).
- [x] 440×280 promo tile generated at `store-assets/promo-tile-440x280.png`.
- [ ] Capture 2–5 live screenshots (1280×800 or 640×400) showing Character Archive, Party Setup, Commissions, and Character Details from the loaded extension.

## 2. Host & Privacy Policy
- [x] [PRIVACY_POLICY.md](PRIVACY_POLICY.md) created in the repository.
- [ ] Make the repository public (or host `PRIVACY_POLICY.md` via GitHub Pages) and paste the public URL into the Chrome Web Store **Privacy** tab.
- [ ] In the Chrome Web Store **Data Usage** questionnaire, declare:
  - Website content (HoYoLAB Battle Chronicle roster/gear) is read **only on user action** and stored **locally**.
  - **No** personal communications, credentials, browsing history, or analytics are collected or sold.

## 3. Permission Justifications (Copy-Paste Ready for Store Review)
- `storage`: Stores the user's synced character roster, downloaded `genshin-db` character guides, 24-hour sync cooldown timestamp, and commission checklist locally in `chrome.storage.local`.
- `sidePanel`: Displays the Celestia Planner Adventurer Handbook in Chrome's Side Panel alongside HoYoLAB.
- `activeTab`: Allows opening the full-tab dashboard view and interacting with the active HoYoLAB tab when requested.
- `https://*.hoyolab.com/*`: Passively captures the user's already-loaded Battle Chronicle character roster when they click Sync on HoYoLAB.
- `https://raw.githubusercontent.com/*`: Downloads public, open-source character metadata from `theBowja/genshin-db` when the user clicks Download/Update Knowledge Base.

## 4. Store Listing Disclaimer
Include this in your store description:
> *Celestia Planner is an unofficial, fan-made tool and is not affiliated with, endorsed by, or sponsored by HoYoverse / Cognosphere Pte. Ltd.*

## 5. Build the Submission Zip
Run:
```bash
npm run compile && npm test && npm run zip
```
This outputs a ready-to-upload `.zip` inside `.output/`.
