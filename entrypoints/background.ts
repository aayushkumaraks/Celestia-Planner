import { savePlayerData } from '../src/storage/playerStore';
import type { PlayerData } from '../src/types/player';

export default defineBackground(() => {
  // Open Side Panel when clicking the extension toolbar icon
  if (chrome.sidePanel?.setPanelBehavior) {
    chrome.sidePanel
      .setPanelBehavior({ openPanelOnActionClick: true })
      .catch(() => {
        // Ignore on browsers that don't support setPanelBehavior
      });
  }

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'SYNC_PLAYER_DATA' && message.payload) {
      const data = message.payload as PlayerData;
      savePlayerData(data)
        .then(() => {
          chrome.runtime.sendMessage({ type: 'PLAYER_DATA_UPDATED', payload: data }).catch(() => {});
          sendResponse({ ok: true, count: data.characters.length });
        })
        .catch((err) => {
          sendResponse({ ok: false, error: String(err) });
        });
      return true;
    }

    if (message?.type === 'OPEN_DASHBOARD') {
      const url = chrome.runtime.getURL('/dashboard.html');
      chrome.tabs.create({ url }).catch(() => {});
      sendResponse({ ok: true });
      return false;
    }

    return false;
  });
});
