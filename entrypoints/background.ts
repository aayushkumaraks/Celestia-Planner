import { mergePlayerData } from '../src/engine/normalizer';
import { getExtApi } from '../src/storage/extApi';
import { loadPlayerData, savePlayerData } from '../src/storage/playerStore';
import type { PlayerData } from '../src/types/player';

export default defineBackground(() => {
  const ext = getExtApi();
  if (!ext) return;

  const openDashboardTab = async () => {
    const url = ext.runtime.getURL('/dashboard.html');
    try {
      const existing = await ext.tabs.query({ url });
      if (existing.length > 0 && existing[0].id !== undefined) {
        await ext.tabs.update(existing[0].id, { active: true });
        return;
      }
    } catch {
      // Fallback to creating a new tab if tabs.query is unavailable
    }
    await Promise.resolve(ext.tabs.create({ url })).catch(() => {});
  };

  // Open Side Panel when clicking the extension toolbar icon (Chrome/Edge)
  if (ext.sidePanel?.setPanelBehavior) {
    ext.sidePanel
      .setPanelBehavior({ openPanelOnActionClick: true })
      .catch(() => {});
  } else {
    // Firefox Desktop & Firefox Mobile (where sidePanel is unsupported): open full Dashboard tab
    const actionApi =
      ext.action ??
      (ext as unknown as { browserAction?: typeof chrome.action }).browserAction;
    actionApi?.onClicked?.addListener(() => {
      void openDashboardTab();
    });
  }

  ext.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'SYNC_PLAYER_DATA' && message.payload) {
      const incoming = message.payload as PlayerData;
      const detailedCharIds = Array.isArray(message.detailedCharIds)
        ? new Set(message.detailedCharIds as string[])
        : undefined;
      const partial = Boolean(message.partial);

      loadPlayerData()
        .then((existing) =>
          mergePlayerData(existing, incoming, { detailedCharIds, partial }),
        )
        .then(async (merged) => {
          await savePlayerData(merged);
          Promise.resolve(
            ext.runtime.sendMessage({ type: 'PLAYER_DATA_UPDATED', payload: merged }),
          ).catch(() => {});
          const detailedCount = merged.characters.filter((c) => c.detailsSynced).length;
          sendResponse({ ok: true, count: merged.characters.length, detailedCount });
        })
        .catch((err) => {
          sendResponse({ ok: false, error: String(err) });
        });
      return true;
    }

    if (message?.type === 'OPEN_DASHBOARD') {
      void openDashboardTab();
      sendResponse({ ok: true });
      return false;
    }

    return false;
  });
});
