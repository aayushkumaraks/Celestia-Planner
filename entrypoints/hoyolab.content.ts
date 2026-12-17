import { normalizeCharacterId, normalizeHoYoLabData } from '../src/engine/normalizer';
import { getExtApi } from '../src/storage/extApi';
import type { HoYoLabBattleChroniclePayload, HoYoLabRawCharacter } from '../src/types/hoyolab';

const POST_SOURCE = 'GENSHIN_HELPER_INTERCEPT';
const REQUEST_SOURCE = 'GENSHIN_HELPER_REQUEST';

interface CapturedState {
  uid?: string;
  nickname?: string;
  region?: string;
  level?: number;
  avatars?: HoYoLabRawCharacter[];
}

interface CharacterDetailPayload {
  base?: HoYoLabRawCharacter;
  id?: number;
  skills?: HoYoLabRawCharacter['skills'];
  weapon?: HoYoLabRawCharacter['weapon'];
  relics?: HoYoLabRawCharacter['reliquaries'];
}

const captured: CapturedState = {};
const pendingDetails = new Map<number, CharacterDetailPayload>();
const detailedAvatarIds = new Set<number>();
const detailWaiters = new Map<number, Array<() => void>>();

let isBatchFetching = false;
let cancelBatchFetch = false;

function extractUidFromPage(): string | undefined {
  const searchParams = new URLSearchParams(window.location.search);
  const urlUid = searchParams.get('uid') || searchParams.get('role_id');
  if (urlUid && /^\d{6,12}$/.test(urlUid)) return urlUid;

  const bodyText = document.body?.innerText ?? '';
  const uidMatch = bodyText.match(/(?:UID|ID)[:\s]*([16789]\d{8,9})/i);
  return uidMatch?.[1];
}

function getDetailedCountInRoster(): number {
  if (!captured.avatars) return 0;
  return captured.avatars.filter(
    (a) => detailedAvatarIds.has(a.id) || (a.skills && a.skills.length > 0),
  ).length;
}

function updatePillLabel(btn: HTMLButtonElement, fetchAllBtn?: HTMLButtonElement | null) {
  btn.disabled = false;
  btn.style.opacity = '1';
  btn.style.cursor = 'pointer';

  if (captured.avatars?.length) {
    const total = captured.avatars.length;
    const detailed = getDetailedCountInRoster();
    btn.textContent =
      detailed > 0
        ? `✦ Sync ${total} Chars (${detailed} detailed)`
        : `✦ Sync ${total} Chars to Celestia Planner`;

    if (fetchAllBtn) {
      if (isBatchFetching) {
        fetchAllBtn.style.display = 'inline-flex';
      } else if (detailed < total) {
        fetchAllBtn.style.display = 'inline-flex';
        fetchAllBtn.disabled = false;
        fetchAllBtn.textContent = `↻ Fetch All (${total - detailed} left)`;
      } else {
        fetchAllBtn.style.display = 'none';
      }
    }
  } else if (pendingDetails.size > 0) {
    const first = Array.from(pendingDetails.values())[0];
    const name = first?.base?.name;
    btn.textContent = name
      ? `✦ Sync Selected: ${name}`
      : `✦ Sync ${pendingDetails.size} Detailed Char`;
    if (fetchAllBtn) fetchAllBtn.style.display = 'none';
  } else {
    btn.textContent = '✦ Sync to Celestia Planner';
    if (fetchAllBtn) fetchAllBtn.style.display = 'none';
  }
}

function refreshPillUi() {
  const btn = document.getElementById('genshin-helper-sync-pill') as HTMLButtonElement | null;
  const fetchAllBtn = document.getElementById(
    'genshin-helper-fetch-all-btn',
  ) as HTMLButtonElement | null;
  if (btn) updatePillLabel(btn, fetchAllBtn);
}

function applyDetailToAvatar(target: HoYoLabRawCharacter, det: CharacterDetailPayload) {
  if (det.skills && det.skills.length > 0) target.skills = det.skills;
  if (det.weapon) target.weapon = det.weapon;
  if (det.relics && det.relics.length > 0) target.reliquaries = det.relics;
}

function mergeCharacterDetails(details: CharacterDetailPayload[]) {
  for (const det of details) {
    const detId = det.base?.id ?? det.id;
    if (!detId) continue;
    pendingDetails.set(detId, det);
    detailedAvatarIds.add(detId);

    if (captured.avatars) {
      const target = captured.avatars.find((a) => a.id === detId);
      if (target) {
        applyDetailToAvatar(target, det);
      }
    }

    const waiters = detailWaiters.get(detId);
    if (waiters) {
      detailWaiters.delete(detId);
      waiters.forEach((resolve) => resolve());
    }
  }
  refreshPillUi();
  if (!isBatchFetching) {
    scheduleSilentSync();
  }
}

function applyVisibleCharacterDomFallback() {
  if (!captured.avatars) return;
  const hashQuery = window.location.hash.split('?')[1] ?? '';
  const avatarIdStr =
    new URLSearchParams(window.location.search).get('avatar_id') ||
    new URLSearchParams(hashQuery).get('avatar_id');
  if (!avatarIdStr) return;

  const avatarId = Number(avatarIdStr);
  const target = captured.avatars.find((a) => a.id === avatarId);
  if (!target || (target.skills && target.skills.length >= 3)) return;

  const skillEls = Array.from(document.querySelectorAll('.skill-icon-wrapper'));
  const levels = skillEls
    .map((el) => {
      const m = el.textContent?.trim().match(/\d+/);
      return m ? Number(m[0]) : null;
    })
    .filter((n): n is number => n !== null);

  if (levels.length >= 3) {
    target.skills = [
      { skill_id: 1, name: 'Normal Attack', level: levels[0], skill_type: 0 },
      { skill_id: 2, name: 'Elemental Skill', level: levels[1], skill_type: 1 },
      { skill_id: 3, name: 'Elemental Burst', level: levels[2], skill_type: 2 },
    ];
    detailedAvatarIds.add(target.id);
    refreshPillUi();
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function waitForAvatarDetail(avatarId: number, timeoutMs = 1200): Promise<boolean> {
  if (detailedAvatarIds.has(avatarId)) return Promise.resolve(true);

  return new Promise((resolve) => {
    let settled = false;
    const done = (found: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(found);
    };

    const waiters = detailWaiters.get(avatarId) ?? [];
    waiters.push(() => done(true));
    detailWaiters.set(avatarId, waiters);

    const timer = setTimeout(() => {
      const list = detailWaiters.get(avatarId);
      if (list) {
        const filtered = list.filter((fn) => fn !== done);
        if (filtered.length > 0) detailWaiters.set(avatarId, filtered);
        else detailWaiters.delete(avatarId);
      }
      done(detailedAvatarIds.has(avatarId));
    }, timeoutMs);
  });
}

function findClickableAncestor(el: HTMLElement | null): HTMLElement | null {
  let curr: HTMLElement | null = el;
  let depth = 0;
  while (curr && curr !== document.body && depth < 5) {
    const tag = curr.tagName.toLowerCase();
    if (tag === 'a' || tag === 'button' || curr.getAttribute('role') === 'button') {
      return curr;
    }
    const style = window.getComputedStyle(curr);
    if (style.cursor === 'pointer') {
      return curr;
    }
    curr = curr.parentElement;
    depth++;
  }
  return el;
}

function findCharacterCardElement(avatar: HoYoLabRawCharacter): HTMLElement | null {
  const container = document.getElementById('genshin-helper-sync-container');
  const isOutsidePill = (el: HTMLElement) => !container || !container.contains(el);

  const direct = document.querySelector<HTMLElement>(
    `[data-avatar-id="${avatar.id}"], [data-id="${avatar.id}"], a[href*="avatar_id=${avatar.id}"]`,
  );
  if (direct && isOutsidePill(direct)) {
    return findClickableAncestor(direct);
  }

  const targetName = avatar.name.trim().toLowerCase();
  const imgs = Array.from(document.querySelectorAll<HTMLImageElement>('img[alt]'));
  for (const img of imgs) {
    if (img.alt.trim().toLowerCase() === targetName && isOutsidePill(img)) {
      const clickable = findClickableAncestor(img);
      if (clickable) return clickable;
    }
  }

  const candidates = Array.from(
    document.querySelectorAll<HTMLElement>(
      'a, button, [role="button"], [class*="character"], [class*="avatar"], [class*="role"]',
    ),
  );
  for (const el of candidates) {
    if (!isOutsidePill(el)) continue;
    const text = el.innerText?.trim();
    if (!text || text.length > 60) continue;
    const lines = text.split(/\s*\n\s*/).map((l) => l.trim().toLowerCase());
    if (lines.includes(targetName)) {
      return findClickableAncestor(el);
    }
  }

  return null;
}

function buildSyncPayload(): {
  payload: HoYoLabBattleChroniclePayload;
  detailedCharIds: string[];
  partial: boolean;
} | null {
  applyVisibleCharacterDomFallback();

  let avatars: HoYoLabRawCharacter[] = [];
  let partial = false;

  if (captured.avatars && captured.avatars.length > 0) {
    avatars = captured.avatars;
  } else if (pendingDetails.size > 0) {
    const detailedList: HoYoLabRawCharacter[] = [];
    for (const det of pendingDetails.values()) {
      if (!det.base) continue;
      const merged: HoYoLabRawCharacter = { ...det.base };
      applyDetailToAvatar(merged, det);
      detailedList.push(merged);
    }
    if (detailedList.length > 0) {
      avatars = detailedList;
      partial = true;
    }
  }

  if (avatars.length === 0) return null;

  const detailedCharIds = avatars
    .filter((a) => detailedAvatarIds.has(a.id) || (a.skills && a.skills.length > 0))
    .map((a) => normalizeCharacterId(a.name));

  return {
    payload: {
      uid: captured.uid ?? extractUidFromPage() ?? 'Unknown',
      nickname: captured.nickname ?? 'Traveler',
      region: captured.region ?? 'Global',
      level: captured.level ?? 55,
      avatars,
    },
    detailedCharIds,
    partial,
  };
}

let silentSyncTimer: ReturnType<typeof setTimeout> | null = null;

async function syncCapturedSilently(): Promise<void> {
  const built = buildSyncPayload();
  if (!built) return;
  try {
    const ext = getExtApi();
    if (!ext?.runtime?.id) return;
    const normalized = normalizeHoYoLabData(built.payload);
    await ext.runtime.sendMessage({
      type: 'SYNC_PLAYER_DATA',
      payload: normalized,
      detailedCharIds: built.detailedCharIds,
      partial: built.partial,
    });
  } catch {
    // Ignore silent sync errors; explicit sync button still reports errors
  }
}

function scheduleSilentSync() {
  if (silentSyncTimer) clearTimeout(silentSyncTimer);
  silentSyncTimer = setTimeout(() => {
    silentSyncTimer = null;
    void syncCapturedSilently();
  }, 400);
}

async function syncCapturedToExtension(
  btn: HTMLButtonElement,
  fetchAllBtn: HTMLButtonElement | null,
  successPrefix?: string,
) {
  const built = buildSyncPayload();
  if (!built) {
    btn.textContent = '⟳ Refresh Battle Chronicle page first';
    setTimeout(() => updatePillLabel(btn, fetchAllBtn), 4500);
    return;
  }

  btn.textContent = '⟳ Saving roster...';
  btn.disabled = true;
  try {
    const ext = getExtApi();
    if (!ext?.runtime?.id) {
      btn.textContent = '⟳ Extension reloaded — refresh page';
      return;
    }

    const normalized = normalizeHoYoLabData(built.payload);
    const resp = (await ext.runtime.sendMessage({
      type: 'SYNC_PLAYER_DATA',
      payload: normalized,
      detailedCharIds: built.detailedCharIds,
      partial: built.partial,
    })) as { ok?: boolean; count?: number; detailedCount?: number; error?: string } | undefined;

    if (resp?.ok) {
      const detailText =
        typeof resp.detailedCount === 'number' ? ` (${resp.detailedCount} detailed)` : '';
      btn.textContent = successPrefix
        ? `${successPrefix}${detailText}`
        : built.partial
          ? `✓ Synced ${built.payload.avatars.length} selected${detailText}`
          : `✓ Synced ${resp.count} chars${detailText}`;
    } else {
      console.error('[Celestia Planner] Save failed:', resp?.error);
      btn.textContent = '⚠ Save failed — retry';
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('Extension context invalidated') || msg.includes('context invalidated')) {
      btn.textContent = '⟳ Extension reloaded — refresh page';
    } else {
      console.error('[Celestia Planner] Sync error:', err);
      btn.textContent = '⚠ Sync error — check console';
    }
  } finally {
    setTimeout(() => updatePillLabel(btn, fetchAllBtn), 4500);
  }
}

async function requestCharacterDetailsBatch(
  characterIds: number[],
  timeoutMs = 10000,
): Promise<{ ok: boolean; count?: number; error?: string }> {
  const requestId = `gh_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  return new Promise((resolve) => {
    let settled = false;
    const cleanup = () => {
      window.removeEventListener('message', onMsg);
      clearTimeout(timer);
    };
    const onMsg = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data as {
        source?: string;
        kind?: string;
        requestId?: string;
        ok?: boolean;
        count?: number;
        error?: string;
      };
      if (
        !data ||
        data.source !== POST_SOURCE ||
        data.kind !== 'fetch_character_details_done' ||
        data.requestId !== requestId
      ) {
        return;
      }
      if (settled) return;
      settled = true;
      cleanup();
      resolve({ ok: Boolean(data.ok), count: data.count, error: data.error });
    };

    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve({ ok: false, error: 'Timed out waiting for character detail batch' });
    }, timeoutMs);

    window.addEventListener('message', onMsg);
    window.postMessage(
      {
        source: REQUEST_SOURCE,
        kind: 'fetch_character_details',
        requestId,
        characterIds,
        roleId: captured.uid ?? extractUidFromPage(),
        server: captured.region,
      },
      window.location.origin,
    );
  });
}

async function runBatchDetailWalkthrough(
  syncBtn: HTMLButtonElement,
  fetchAllBtn: HTMLButtonElement,
) {
  if (!captured.avatars || captured.avatars.length === 0) {
    await syncCapturedToExtension(syncBtn, fetchAllBtn);
    return;
  }

  const missing = captured.avatars.filter(
    (a) => !detailedAvatarIds.has(a.id) && !(a.skills && a.skills.length > 0),
  );
  if (missing.length === 0) {
    await syncCapturedToExtension(syncBtn, fetchAllBtn);
    return;
  }

  isBatchFetching = true;
  cancelBatchFetch = false;
  syncBtn.disabled = true;

  let fetchedAny = false;
  let failedAvatarName: string | null = null;
  try {
    // Chain one character detail request after another with a 300ms delay after each success
    for (let i = 0; i < missing.length; i++) {
      if (cancelBatchFetch) break;
      const avatar = missing[i];
      fetchAllBtn.textContent = `✕ Stop (${i + 1}/${missing.length}: ${avatar.name})`;

      const res = await requestCharacterDetailsBatch([avatar.id]);
      if (!res.ok) {
        failedAvatarName = avatar.name;
        break;
      }

      fetchedAny = true;
      if ((i + 1) % 5 === 0) {
        void syncCapturedSilently();
      }
      if (!cancelBatchFetch && i + 1 < missing.length) {
        await sleep(300);
      }
    }
  } finally {
    isBatchFetching = false;
    syncBtn.disabled = false;
  }

  if (failedAvatarName) {
    if (fetchedAny) {
      await syncCapturedToExtension(
        syncBtn,
        fetchAllBtn,
        `⚠ ${failedAvatarName} failed — open manually to sync`,
      );
    } else {
      btnResetWithWarning(
        syncBtn,
        fetchAllBtn,
        `⚠ ${failedAvatarName} failed — open it manually to sync`,
      );
    }
  } else if (cancelBatchFetch) {
    await syncCapturedToExtension(syncBtn, fetchAllBtn, '✓ Stopped & saved progress');
  } else {
    await syncCapturedToExtension(syncBtn, fetchAllBtn);
  }
}

function btnResetWithWarning(
  btn: HTMLButtonElement,
  fetchAllBtn: HTMLButtonElement | null,
  message: string,
) {
  btn.textContent = message;
  setTimeout(() => updatePillLabel(btn, fetchAllBtn), 6000);
}

function injectSyncButton() {
  if (document.getElementById('genshin-helper-sync-container')) return;

  const container = document.createElement('div');
  container.id = 'genshin-helper-sync-container';
  Object.assign(container.style, {
    position: 'fixed',
    bottom: '16px',
    right: '12px',
    zIndex: '999999',
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: '8px',
    maxWidth: 'calc(100vw - 24px)',
  });

  const btn = document.createElement('button');
  btn.id = 'genshin-helper-sync-pill';
  Object.assign(btn.style, {
    padding: '10px 16px',
    borderRadius: '9999px',
    background: 'linear-gradient(135deg, #1e293b, #0f172a)',
    color: '#fbbf24',
    border: '1px solid rgba(251, 191, 36, 0.45)',
    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.15s ease',
  });

  const fetchAllBtn = document.createElement('button');
  fetchAllBtn.id = 'genshin-helper-fetch-all-btn';
  fetchAllBtn.title =
    'HoYoLAB only loads talents, weapons & artifacts when a character screen is opened. Click to batch-fetch all remaining characters automatically.';
  Object.assign(fetchAllBtn.style, {
    display: 'none',
    alignItems: 'center',
    padding: '10px 14px',
    borderRadius: '9999px',
    background: 'linear-gradient(135deg, #334155, #1e293b)',
    color: '#e2e8f0',
    border: '1px solid rgba(148, 163, 184, 0.45)',
    boxShadow: '0 8px 24px rgba(0,0,0,0.4)',
    fontFamily: 'system-ui, -apple-system, sans-serif',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  });

  updatePillLabel(btn, fetchAllBtn);

  btn.addEventListener('click', () => {
    void syncCapturedToExtension(btn, fetchAllBtn);
  });

  fetchAllBtn.addEventListener('click', () => {
    if (isBatchFetching) {
      cancelBatchFetch = true;
      fetchAllBtn.textContent = 'Stopping...';
      return;
    }
    void runBatchDetailWalkthrough(btn, fetchAllBtn);
  });

  container.appendChild(fetchAllBtn);
  container.appendChild(btn);
  document.body.appendChild(container);
}

export default defineContentScript({
  matches: ['https://*.hoyolab.com/*'],
  runAt: 'document_start',
  main() {
    window.addEventListener('message', (event) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || data.source !== POST_SOURCE) return;

      if (data.meta?.role_id) captured.uid = String(data.meta.role_id);
      if (data.meta?.server) captured.region = String(data.meta.server);

      if (data.kind === 'index' && data.role) {
        if (data.role.nickname) captured.nickname = String(data.role.nickname);
        if (typeof data.role.level === 'number') captured.level = data.role.level;
        if (data.role.region) captured.region = String(data.role.region);
        if (data.role.game_role_id) captured.uid = String(data.role.game_role_id);
      }

      if (data.kind === 'character_list' && Array.isArray(data.avatars)) {
        const list = data.avatars as HoYoLabRawCharacter[];
        for (const avatar of list) {
          if (avatar.skills && avatar.skills.length > 0) {
            detailedAvatarIds.add(avatar.id);
          }
          const det = pendingDetails.get(avatar.id);
          if (det) applyDetailToAvatar(avatar, det);
        }
        captured.avatars = list;
        refreshPillUi();
      }

      if (data.kind === 'character_detail' && Array.isArray(data.details)) {
        mergeCharacterDetails(data.details);
      }
    });

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', injectSyncButton);
    } else {
      injectSyncButton();
    }
  },
});
