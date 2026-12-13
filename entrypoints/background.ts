import {
  getHoYoLabCooldownRemainingMs,
  loadPlayerData,
  savePlayerData,
} from '../src/storage/playerStore';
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
    if (message?.type === 'GET_SYNC_STATUS') {
      loadPlayerData()
        .then((current) => {
          sendResponse({
            ok: true,
            cooldownRemainingMs: getHoYoLabCooldownRemainingMs(current),
          });
        })
        .catch((err) => {
          sendResponse({ ok: false, error: String(err) });
        });
      return true;
    }

    if (message?.type === 'SYNC_PLAYER_DATA' && message.payload) {
      const data = message.payload as PlayerData;
      loadPlayerData()
        .then(async (current) => {
          if (data.profile.syncSource === 'hoyolab') {
            const remainingMs = getHoYoLabCooldownRemainingMs(current);
            if (remainingMs > 0) {
              sendResponse({
                ok: false,
                cooldownRemainingMs: remainingMs,
                error: 'HoYoLAB re-sync is on a 24-hour cooldown.',
              });
              return;
            }
          }

          await savePlayerData(data);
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
