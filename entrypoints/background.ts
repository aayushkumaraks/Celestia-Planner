import { getExtApi } from '../src/storage/extApi';
import { savePlayerData } from '../src/storage/playerStore';
import type { PlayerData } from '../src/types/player';

export default defineBackground(() => {
  const ext = getExtApi();
  if (!ext) return;

  // Open Side Panel when clicking the extension toolbar icon (Chrome/Edge)
  if (ext.sidePanel?.setPanelBehavior) {
    ext.sidePanel
      .setPanelBehavior({ openPanelOnActionClick: true })
      .catch(() => {});
  }

  ext.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'SYNC_PLAYER_DATA' && message.payload) {
      const data = message.payload as PlayerData;
      savePlayerData(data)
        .then(() => {
          Promise.resolve(
            ext.runtime.sendMessage({ type: 'PLAYER_DATA_UPDATED', payload: data }),
          ).catch(() => {});
          sendResponse({ ok: true, count: data.characters.length });
        })
        .catch((err) => {
          sendResponse({ ok: false, error: String(err) });
        });
      return true;
    }

    if (message?.type === 'OPEN_DASHBOARD') {
      const url = ext.runtime.getURL('/dashboard.html');
      Promise.resolve(ext.tabs.create({ url })).catch(() => {});
      sendResponse({ ok: true });
      return false;
    }

    return false;
  });
});
