import { Info, Maximize2, RefreshCw } from 'lucide-react';
import { getExtApi } from '../../storage/extApi';
import type { PlayerProfile } from '../../types/player';

interface ProfileHeaderProps {
  profile: PlayerProfile;
  characterCount: number;
  isSidePanel: boolean;
  onOpenSync: () => void;
  onOpenLegal: () => void;
}

export function ProfileHeader({
  profile,
  characterCount,
  isSidePanel,
  onOpenSync,
  onOpenLegal,
}: ProfileHeaderProps) {
  const openFullDashboard = () => {
    const ext = getExtApi();
    if (ext?.runtime?.sendMessage) {
      Promise.resolve(ext.runtime.sendMessage({ type: 'OPEN_DASHBOARD' })).catch(() => {});
    }
  };

  const sourceLabel =
    profile.syncSource === 'hoyolab'
      ? 'HoYoLAB Linked'
      : profile.syncSource === 'good_json'
        ? 'GOOD Archive'
        : 'Demo Traveler';

  return (
    <header className="border-b-2 border-[#d3bc8e]/50 bg-gradient-to-b from-[#2f364b] to-[#24293a] px-4 py-3 shadow-md">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          {/* Paimon / Primogem Crest */}
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#d3bc8e] bg-gradient-to-b from-[#454e6b] to-[#292f42] shadow-inner">
            <span className="text-lg text-[#f4d68c]">✦</span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-tight text-[#f5efe2]">
                Celestia Planner
              </h1>
              <span className="rounded-md border border-[#d3bc8e]/35 bg-[#1b1f2c]/80 px-2 py-0.5 text-[11px] font-medium text-[#f4d68c]">
                {sourceLabel}
              </span>
            </div>
            <p className="gs-num text-xs text-[#b9c0d1]">
              <span className="font-semibold text-[#f5efe2]">{profile.nickname}</span>
              {' • '}
              <span className="font-semibold text-[#f4d68c]">AR {profile.adventureRank}</span>
              {' • '}
              <span>{characterCount} Companions</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpenSync}
            className="gs-btn-confirm inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs transition cursor-pointer"
            title="Sync HoYoLAB or Import GOOD JSON"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Sync</span>
          </button>

          <button
            onClick={onOpenLegal}
            className="gs-btn-slate inline-flex items-center justify-center rounded-full p-1.5 transition cursor-pointer"
            title="Legal, Privacy & Data Reset"
          >
            <Info className="h-3.5 w-3.5" />
          </button>

          {isSidePanel && (
            <button
              onClick={openFullDashboard}
              className="gs-btn-slate inline-flex items-center justify-center rounded-full p-1.5 transition cursor-pointer"
              title="Open Full Handbook Tab"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
