import { useState } from 'react';
import { ShieldCheck, Trash2, X } from 'lucide-react';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onClearAllData: () => Promise<void>;
}

export function LegalModal({ isOpen, onClose, onClearAllData }: LegalModalProps) {
  const [cleared, setCleared] = useState(false);

  if (!isOpen) return null;

  const handleClear = async () => {
    await onClearAllData();
    setCleared(true);
    setTimeout(() => setCleared(false), 3500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div className="gs-parchment max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl p-4">
        <div className="flex items-center justify-between border-b border-[#c9b58c] pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#8a5b11]" />
            <h2 className="gs-display text-base font-bold text-[#333948]">
              Legal, Privacy & Credits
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

        <div className="mt-3 space-y-3 text-[11px] leading-relaxed text-[#4b5367]">
          <div className="rounded-xl border border-[#c9b58c] bg-[#fffaf0] p-3">
            <h3 className="font-bold text-[#8a5b11]">Non-Affiliation Disclaimer</h3>
            <p className="mt-1">
              Celestia Planner is an unofficial, fan-made utility and is{' '}
              <strong>not affiliated with, endorsed by, or sponsored by HoYoverse / Cognosphere Pte. Ltd.</strong>{' '}
              &ldquo;Genshin Impact&rdquo; and all related character and item names are trademarks of
              their respective owners.
            </p>
          </div>

          <div className="rounded-xl border border-[#c9b58c] bg-[#fffaf0] p-3">
            <h3 className="font-bold text-[#8a5b11]">Privacy & Local-Only Data</h3>
            <ul className="mt-1 list-inside list-disc space-y-1">
              <li>
                <strong>Zero Credentials:</strong> Celestia Planner never asks for or stores your
                HoYoverse password or cookies.
              </li>
              <li>
                <strong>Local Storage Only:</strong> Synced roster data, equipped gear, downloaded
                knowledge, and commission progress are stored strictly on your device via{' '}
                <code>chrome.storage.local</code> and are never sent to any developer server.
              </li>
              <li>
                <strong>HoYoLAB Sync:</strong> Passively captures Battle Chronicle data already
                loaded in your browser tab and enforces a 24-hour re-sync cooldown.
              </li>
              <li>
                <strong>Knowledge Base:</strong> Clicking Download/Update Knowledge Base fetches
                public JSON files from <code>raw.githubusercontent.com/theBowja/genshin-db</code>.
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-[#c9b58c] bg-[#fffaf0] p-3">
            <h3 className="font-bold text-[#8a5b11]">Open-Source Credits</h3>
            <p className="mt-1">
              Character & material metadata powered by{' '}
              <strong>theBowja/genshin-db</strong>. Built with React, Tailwind CSS, Lucide Icons,
              and WXT.
            </p>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-rose-500/30 bg-rose-50 p-3">
            <div>
              <div className="font-bold text-rose-900">Clear All Local Data</div>
              <div className="text-[10px] text-rose-700">
                Deletes synced roster, downloaded knowledge, and checklist progress.
              </div>
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-rose-600/40 bg-rose-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-rose-700 cursor-pointer"
            >
              <Trash2 className="h-3 w-3" />
              <span>{cleared ? 'Cleared!' : 'Reset'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
