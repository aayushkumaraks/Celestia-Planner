import { useState, type ChangeEvent } from 'react';
import {
  ExternalLink,
  Upload,
  RotateCcw,
  X,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';
import { createDemoPlayerData, normalizeGOODData } from '../../engine/normalizer';
import type { GOODFormat } from '../../types/hoyolab';
import type { PlayerData, PlayerProfile } from '../../types/player';

interface SyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDataImported: (data: PlayerData) => void;
  syncSource?: PlayerProfile['syncSource'];
  characterCount?: number;
  detailedCount?: number;
}

const BATTLE_CHRONICLE_URL =
  'https://act.hoyolab.com/app/community-game-records-sea/index.html';

export function SyncModal({
  isOpen,
  onClose,
  onDataImported,
  syncSource = 'demo',
  characterCount = 0,
  detailedCount = 0,
}: SyncModalProps) {
  const [arInput, setArInput] = useState('55');
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openedChronicle, setOpenedChronicle] = useState(false);
  const [expandedStep, setExpandedStep] = useState<number | null>(
    syncSource === 'hoyolab' && detailedCount < characterCount ? 3 : 1,
  );

  if (!isOpen) return null;

  const isHoyolabLinked = syncSource === 'hoyolab' && characterCount > 0;
  const allDetailsSynced = isHoyolabLinked && detailedCount >= characterCount;
  const detailPercent =
    characterCount > 0 ? Math.round((detailedCount / characterCount) * 100) : 0;

  const step1Done = openedChronicle || isHoyolabLinked;
  const step2Done = isHoyolabLinked;
  const step3Done = allDetailsSynced;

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

  const steps = [
    {
      num: 1,
      title: 'Open HoYoLAB Battle Chronicle & log in',
      done: step1Done,
      summary: 'No HoYoverse password is ever requested by this extension.',
      detail:
        'Open Battle Chronicle in a browser tab and sign in to your HoYoverse account so your Genshin Impact character list loads.',
    },
    {
      num: 2,
      title: isHoyolabLinked
        ? `Roster synced (${characterCount} companions)`
        : 'Click "✦ Sync to Celestia Planner" on Battle Chronicle',
      done: step2Done,
      summary: 'Captures your character list, levels, and constellations.',
      detail:
        'Once your Battle Chronicle page loads, tap the floating "✦ Sync to Celestia Planner" pill in the bottom-right corner to import your roster locally.',
    },
    {
      num: 3,
      title: allDetailsSynced
        ? `All ${characterCount} character details synced`
        : 'Fetch talents, weapons & artifacts (1-click or per character)',
      done: step3Done,
      summary:
        'HoYoLAB only loads gear & talents when a character screen is opened—or via "↻ Fetch All".',
      detail:
        'On the Battle Chronicle roster page, HoYoLAB only loads talents, equipped weapons, and artifacts when you open a character screen. Click "↻ Fetch All" on the floating pill to batch-fetch all remaining characters automatically, or open any individual character screen and click Sync.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="gs-parchment max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl p-4">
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
          {/* Option 1: Interactive HoYoLAB Walkthrough */}
          <div className="rounded-xl border border-[#c9b58c] bg-[#fffaf0]/85 p-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-[#8a5b11]">
                ✦ Sync via HoYoLAB (Interactive Guide)
              </h3>
              {allDetailsSynced && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/35 bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                  <Sparkles className="h-2.5 w-2.5" />
                  Complete
                </span>
              )}
            </div>

            {isHoyolabLinked && (
              <div className="mt-2 rounded-lg border border-[#c9b58c]/70 bg-[#f3ede0] p-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#4b5367]">
                    Detailed Gear &amp; Talents Synced
                  </span>
                  <span className="gs-num font-bold text-[#8a5b11]">
                    {detailedCount} / {characterCount} ({detailPercent}%)
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#d6c7a9]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#c49238] to-[#2e7d32] transition-all duration-300"
                    style={{ width: `${detailPercent}%` }}
                  />
                </div>
              </div>
            )}

            <div className="mt-2.5 space-y-1.5">
              {steps.map((step) => {
                const isExpanded = expandedStep === step.num;
                return (
                  <div
                    key={step.num}
                    className={`rounded-lg border transition ${
                      step.done
                        ? 'border-emerald-600/30 bg-emerald-50/70'
                        : isExpanded
                          ? 'border-[#c49238]/60 bg-[#f8f1e2]'
                          : 'border-[#d6c7a9]/80 bg-[#fffaf0]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedStep(isExpanded ? null : step.num)}
                      className="flex w-full items-start gap-2 p-2 text-left cursor-pointer"
                    >
                      {step.done ? (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                      ) : (
                        <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#a67c37]" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-[11px] font-bold ${
                            step.done ? 'text-emerald-900' : 'text-[#333948]'
                          }`}
                        >
                          {step.num}. {step.title}
                        </div>
                        <div className="mt-0.5 text-[10px] text-[#646c80]">{step.summary}</div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#646c80]" />
                      ) : (
                        <ChevronDown className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#646c80]" />
                      )}
                    </button>

                    {isExpanded && (
                      <div className="border-t border-[#d6c7a9]/60 px-2.5 py-2 text-[11px] leading-relaxed text-[#4b5367]">
                        <p>{step.detail}</p>
                        {step.num === 1 && (
                          <a
                            href={BATTLE_CHRONICLE_URL}
                            target="_blank"
                            rel="noreferrer"
                            onClick={() => {
                              setOpenedChronicle(true);
                              setExpandedStep(2);
                            }}
                            className="gs-btn-slate mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] transition"
                          >
                            <span>Open Battle Chronicle</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {expandedStep !== 1 && (
              <a
                href={BATTLE_CHRONICLE_URL}
                target="_blank"
                rel="noreferrer"
                onClick={() => setOpenedChronicle(true)}
                className="gs-btn-slate mt-2.5 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] transition"
              >
                <span>Open Battle Chronicle</span>
                <ExternalLink className="h-3 w-3" />
              </a>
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
