import { useEffect, useState, type ChangeEvent } from 'react';
import { ExternalLink, Upload, RotateCcw, X, CheckCircle2, Clock } from 'lucide-react';
import { createDemoPlayerData, normalizeGOODData } from '../../engine/normalizer';
import { formatCooldownDuration, getHoYoLabCooldownRemainingMs } from '../../storage/playerStore';
import type { GOODFormat } from '../../types/hoyolab';
import type { PlayerData } from '../../types/player';

interface SyncModalProps {
  isOpen: boolean;
  playerData: PlayerData;
  onClose: () => void;
  onDataImported: (data: PlayerData) => void;
}

export function SyncModal({ isOpen, playerData, onClose, onDataImported }: SyncModalProps) {
  const [arInput, setArInput] = useState('55');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cooldownMs, setCooldownMs] = useState(() =>
    getHoYoLabCooldownRemainingMs(playerData),
  );

  useEffect(() => {
    setCooldownMs(getHoYoLabCooldownRemainingMs(playerData));
    if (!isOpen) return;
    const id = window.setInterval(() => {
      setCooldownMs(getHoYoLabCooldownRemainingMs(playerData));
    }, 60_000);
    return () => window.clearInterval(id);
  }, [isOpen, playerData]);

  if (!isOpen) return null;

  const handleGoodUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setStatus(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as GOODFormat;
      if (parsed.format !== 'GOOD') {
        throw new Error('Invalid file: expected format "GOOD" JSON.');
      }
      const ar = Math.min(60, Math.max(1, Number(arInput) || 55));
      const normalized = normalizeGOODData(parsed, ar);
      onDataImported(normalized);
      setStatus(`Imported ${normalized.characters.length} companions from GOOD JSON.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to parse JSON file.');
    }
  };

  const handleLoadDemo = () => {
    const demo = createDemoPlayerData();
    onDataImported(demo);
    setStatus('Loaded Demo AR 52 Roster.');
    setError(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="gs-parchment w-full max-w-md rounded-2xl p-4">
        <div className="flex items-center justify-between border-b border-[#c9b58c] pb-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#a67c37]">◆</span>
            <h2 className="gs-display text-base font-bold text-[#333948]">
              Sync Traveler Account
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-[#646c80] hover:bg-[#d3bc8e]/30 hover:text-[#333948] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-3 space-y-3 text-xs">
          {/* Option 1: HoYoLAB */}
          <div className="rounded-xl border border-[#c9b58c] bg-[#fffaf0]/80 p-3">
            <h3 className="font-bold text-[#8a5b11]">
              ✦ Sync via HoYoLAB (Recommended)
            </h3>
            <ol className="mt-1.5 list-inside list-decimal space-y-1 text-[11px] text-[#4b5367]">
              <li>Open HoYoLAB Battle Chronicle and log in to your HoYoverse account.</li>
              <li>
                Click the floating <strong className="text-[#8a5b11]">✦ Sync to Celestia Planner</strong>{' '}
                button in the bottom-right corner.
              </li>
              <li>Your roster updates locally—no password is ever requested.</li>
            </ol>
            <a
              href="https://act.hoyolab.com/app/community-game-records-sea/index.html"
              target="_blank"
              rel="noreferrer"
              className="gs-btn-slate mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] transition"
            >
              <span>Open Battle Chronicle</span>
              <ExternalLink className="h-3 w-3" />
            </a>
            {cooldownMs > 0 && (
              <div className="mt-2 flex items-center gap-1.5 rounded-lg border border-[#c78b2a]/40 bg-[#c78b2a]/10 px-2.5 py-1.5 text-[11px] font-semibold text-[#8a5b11]">
                <Clock className="h-3.5 w-3.5 shrink-0" />
                <span>Next HoYoLAB re-sync available in {formatCooldownDuration(cooldownMs)}</span>
              </div>
            )}
          </div>

          {/* Option 2: GOOD JSON */}
          <div className="rounded-xl border border-[#d6c7a9] bg-[#ebe2cf]/70 p-3">
            <h3 className="font-bold text-[#333948]">Import GOOD JSON (Full Bag)</h3>
            <p className="mt-1 text-[11px] text-[#646c80]">
              Import an export from Genshin Optimizer or Inventory Kamera to include unequipped
              weapons and artifacts.
            </p>
            <div className="mt-2 flex items-center gap-2">
              <label className="text-[11px] font-medium text-[#4b5367]">AR:</label>
              <input
                type="number"
                min={1}
                max={60}
                value={arInput}
                onChange={(e) => setArInput(e.target.value)}
                className="w-16 rounded-lg border border-[#c9b58c] bg-[#fffaf0] px-2 py-1 text-[11px] text-[#333948]"
              />
              <label className="gs-btn-confirm inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] transition">
                <Upload className="h-3 w-3" />
                <span>Choose JSON</span>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleGoodUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Option 3: Demo */}
          <div className="flex items-center justify-between rounded-xl border border-[#d6c7a9] bg-[#ebe2cf]/50 px-3 py-2">
            <span className="text-[11px] text-[#646c80]">Preview with sample roster?</span>
            <button
              type="button"
              onClick={handleLoadDemo}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-[#8a5b11] hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Load Demo Roster</span>
            </button>
          </div>

          {status && (
            <div className="flex items-center gap-1.5 rounded-lg border border-emerald-600/35 bg-emerald-100 px-3 py-2 text-[11px] font-medium text-emerald-900">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>{status}</span>
            </div>
          )}

          {error && (
            <div className="rounded-lg border border-rose-600/35 bg-rose-100 px-3 py-2 text-[11px] font-medium text-rose-900">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
