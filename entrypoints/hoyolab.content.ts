import { normalizeHoYoLabData } from '../src/engine/normalizer';
import { formatCooldownDuration, HOYOLAB_SYNC_COOLDOWN_MS } from '../src/storage/playerStore';
import type { HoYoLabBattleChroniclePayload, HoYoLabRawCharacter } from '../src/types/hoyolab';

const POST_SOURCE = 'GENSHIN_HELPER_INTERCEPT';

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
let cooldownUntilMs = 0;

function getCooldownRemaining(): number {
  return Math.max(0, cooldownUntilMs - Date.now());
}

function extractUidFromPage(): string | undefined {
  const searchParams = new URLSearchParams(window.location.search);
  const urlUid = searchParams.get('uid') || searchParams.get('role_id');
  if (urlUid && /^\d{6,12}$/.test(urlUid)) return urlUid;

  const bodyText = document.body?.innerText ?? '';
  const uidMatch = bodyText.match(/(?:UID|ID)[:\s]*([16789]\d{8,9})/i);
  return uidMatch?.[1];
}

function updatePillLabel(btn: HTMLButtonElement) {
  const remaining = getCooldownRemaining();
  if (remaining > 0) {
    btn.textContent = `⏳ Re-sync in ${formatCooldownDuration(remaining)}`;
    btn.disabled = true;
    btn.style.opacity = '0.75';
    btn.style.cursor = 'not-allowed';
    return;
  }

  btn.disabled = false;
  btn.style.opacity = '1';
  btn.style.cursor = 'pointer';
  if (captured.avatars?.length) {
    btn.textContent = `✦ Sync ${captured.avatars.length} Chars to Celestia Planner`;
  } else {
    btn.textContent = '✦ Sync to Celestia Planner';
  }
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

    if (captured.avatars) {
      const target = captured.avatars.find((a) => a.id === detId);
      if (target) {
        applyDetailToAvatar(target, det);
      }
    }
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
  }
}

function injectSyncButton() {
  if (document.getElementById('genshin-helper-sync-pill')) return;

  const btn = document.createElement('button');
  btn.id = 'genshin-helper-sync-pill';
  updatePillLabel(btn);

  Object.assign(btn.style, {
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    zIndex: '999999',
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

  btn.addEventListener('click', async () => {
    if (getCooldownRemaining() > 0) {
      updatePillLabel(btn);
      return;
    }
    if (!captured.avatars || captured.avatars.length === 0) {
      btn.textContent = '⟳ Refresh Battle Chronicle page first';
      setTimeout(() => updatePillLabel(btn), 4500);
      return;
    }

    btn.textContent = '⟳ Saving roster...';
    btn.disabled = true;
    try {
      if (typeof chrome === 'undefined' || !chrome.runtime?.id) {
        btn.textContent = '⟳ Extension reloaded — refresh page';
        return;
      }

      applyVisibleCharacterDomFallback();

      const payload: HoYoLabBattleChroniclePayload = {
        uid: captured.uid ?? extractUidFromPage() ?? 'Unknown',
        nickname: captured.nickname ?? 'Traveler',
        region: captured.region ?? 'Global',
        level: captured.level ?? 55,
        avatars: captured.avatars,
      };
      const normalized = normalizeHoYoLabData(payload);
      const resp = await chrome.runtime.sendMessage({
        type: 'SYNC_PLAYER_DATA',
        payload: normalized,
      });
      if (resp?.ok) {
        cooldownUntilMs = Date.now() + HOYOLAB_SYNC_COOLDOWN_MS;
        btn.textContent = `✓ Synced ${resp.count} characters`;
      } else if (typeof resp?.cooldownRemainingMs === 'number' && resp.cooldownRemainingMs > 0) {
        cooldownUntilMs = Date.now() + resp.cooldownRemainingMs;
        btn.textContent = `⏳ Re-sync in ${formatCooldownDuration(resp.cooldownRemainingMs)}`;
      } else {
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
      setTimeout(() => updatePillLabel(btn), 4500);
    }
  });

  document.body.appendChild(btn);

  if (typeof chrome !== 'undefined' && chrome.runtime?.id) {
    chrome.runtime
      .sendMessage({ type: 'GET_SYNC_STATUS' })
      .then((res) => {
        if (typeof res?.cooldownRemainingMs === 'number' && res.cooldownRemainingMs > 0) {
          cooldownUntilMs = Date.now() + res.cooldownRemainingMs;
          updatePillLabel(btn);
        }
      })
      .catch(() => {});
  }

  window.setInterval(() => {
    if (getCooldownRemaining() > 0 || btn.disabled) {
      updatePillLabel(btn);
    }
  }, 60_000);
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
          const det = pendingDetails.get(avatar.id);
          if (det) applyDetailToAvatar(avatar, det);
        }
        captured.avatars = list;
        const btn = document.getElementById('genshin-helper-sync-pill') as HTMLButtonElement | null;
        if (btn) updatePillLabel(btn);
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
