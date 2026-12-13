import { useMemo, useState } from 'react';
import { Download, RefreshCw, Search, Users } from 'lucide-react';
import { findCharacterKnowledge } from '../../data/characters';
import { downloadCharacterKnowledgeFromGitHub } from '../../services/knowledgeDownloader';
import { saveDownloadedKnowledge } from '../../storage/knowledgeStore';
import type { CharacterRole, ElementType } from '../../types/knowledge';
import type { OwnedCharacter } from '../../types/player';
import { ELEMENT_STYLES, ROLE_LABELS } from '../utils/elementColors';

interface RosterViewProps {
  characters: OwnedCharacter[];
  hasDownloadedKnowledge: boolean;
  hasNewSyncData: boolean;
  onSelectCharacter: (char: OwnedCharacter) => void;
  onBuildAround: (charId: string) => void;
  onKnowledgeUpdated: () => Promise<void> | void;
}

const ELEMENTS: Array<ElementType | 'All'> = [
  'All',
  'Pyro',
  'Hydro',
  'Electro',
  'Cryo',
  'Anemo',
  'Geo',
  'Dendro',
];

const ROLES: Array<CharacterRole | 'All'> = [
  'All',
  'on_field_dps',
  'off_field_dps',
  'buffer',
  'healer',
  'shielder',
  'enabler',
];

export function RosterView({
  characters,
  hasDownloadedKnowledge,
  hasNewSyncData,
  onSelectCharacter,
  onBuildAround,
  onKnowledgeUpdated,
}: RosterViewProps) {
  const [query, setQuery] = useState('');
  const [elementFilter, setElementFilter] = useState<ElementType | 'All'>('All');
  const [roleFilter, setRoleFilter] = useState<CharacterRole | 'All'>('All');
  const [batchProgress, setBatchProgress] = useState<string | null>(null);

  const missingChars = useMemo(
    () => characters.filter((c) => !findCharacterKnowledge(c.id)),
    [characters],
  );

  // If knowledge base has not been downloaded yet (or there are missing characters and never downloaded),
  // allow "Download Knowledge Base". Once downloaded, show "Update Knowledge Base", which is ONLY
  // enabled when the user has re-synced new/updated character data!
  const isInitialDownload = !hasDownloadedKnowledge;
  const canUpdateKnowledge = isInitialDownload || hasNewSyncData;

  const handleKnowledgeSync = async () => {
    if (!canUpdateKnowledge || batchProgress) return;
    const targets = isInitialDownload && missingChars.length > 0 ? missingChars : characters;
    let done = 0;
    const downloadedMap: Record<
      string,
      Awaited<ReturnType<typeof downloadCharacterKnowledgeFromGitHub>>
    > = {};

    for (const c of targets) {
      setBatchProgress(`Fetching ${done + 1}/${targets.length}: ${c.name}`);
      try {
        const know = await downloadCharacterKnowledgeFromGitHub(c.name);
        downloadedMap[know.id] = know;
      } catch {
        // Skip characters not found on genshin-db
      }
      done++;
    }
    if (Object.keys(downloadedMap).length > 0) {
      await saveDownloadedKnowledge(downloadedMap);
    }
    await onKnowledgeUpdated();
    setBatchProgress(null);
  };

  const filtered = useMemo(() => {
    return characters
      .filter((c) => {
        if (query && !c.name.toLowerCase().includes(query.toLowerCase())) {
          return false;
        }
        if (elementFilter !== 'All' && c.element !== elementFilter) {
          return false;
        }
        if (roleFilter !== 'All') {
          const know = findCharacterKnowledge(c.id);
          if (!know) return false;
          const matchesRole =
            know.primaryRole === roleFilter || know.secondaryRoles.includes(roleFilter);
          if (!matchesRole) return false;
        }
        return true;
      })
      .sort((a, b) => (b.investmentScore ?? 0) - (a.investmentScore ?? 0));
  }, [characters, query, elementFilter, roleFilter]);

  return (
    <div className="space-y-3">
      {/* Search, Filters & Knowledge Base Control */}
      <div className="gs-window space-y-2.5 rounded-xl p-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#d3bc8e]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Character Archive..."
            className="w-full rounded-full border border-[#d3bc8e]/40 bg-[#1e2230] py-1.5 pl-8 pr-3 text-xs text-[#f5efe2] placeholder:text-[#9ea8bd]/70 focus:border-[#f4d68c] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={elementFilter}
            onChange={(e) => setElementFilter(e.target.value as ElementType | 'All')}
            className="rounded-full border border-[#d3bc8e]/35 bg-[#1e2230] px-2.5 py-1 text-[11px] text-[#f5efe2] focus:border-[#f4d68c] focus:outline-none"
          >
            {ELEMENTS.map((el) => (
              <option key={el} value={el}>
                {el === 'All' ? 'All Visions' : el}
              </option>
            ))}
          </select>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as CharacterRole | 'All')}
            className="rounded-full border border-[#d3bc8e]/35 bg-[#1e2230] px-2.5 py-1 text-[11px] text-[#f5efe2] focus:border-[#f4d68c] focus:outline-none"
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {r === 'All' ? 'All Roles' : ROLE_LABELS[r]}
              </option>
            ))}
          </select>

          <div className="relative ml-auto">
            <button
              type="button"
              disabled={!canUpdateKnowledge || Boolean(batchProgress)}
              onClick={handleKnowledgeSync}
              title={
                isInitialDownload
                  ? 'Download character knowledge from GitHub'
                  : hasNewSyncData
                    ? 'New synced account data detected — click to update knowledge base'
                    : 'Knowledge base is up to date. Re-sync your account with new/updated characters to update.'
              }
              className={`${
                isInitialDownload || hasNewSyncData ? 'gs-btn-confirm' : 'gs-btn-slate'
              } inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] transition cursor-pointer`}
            >
              {isInitialDownload ? (
                <Download className="h-3 w-3" />
              ) : (
                <RefreshCw className={`h-3 w-3 ${batchProgress ? 'animate-spin' : ''}`} />
              )}
              <span>
                {batchProgress ??
                  (isInitialDownload ? 'Download Knowledge Base' : 'Update Knowledge Base')}
              </span>
            </button>

            {/* Genshin Red Exclamation Notification Pip when new sync data is available */}
            {!isInitialDownload && hasNewSyncData && !batchProgress && (
              <span
                className="gs-notif-pip absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-extrabold animate-bounce"
                title="New sync data available"
              >
                !
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Character Archive Cards (Parchment + 5★/4★ Portrait Header) */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((char) => {
          const know = findCharacterKnowledge(char.id);
          const elStyle = ELEMENT_STYLES[char.element];
          const readiness = char.investmentScore ?? 0;

          return (
            <div
              key={char.id}
              onClick={() => onSelectCharacter(char)}
              className="gs-char-card group flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl"
            >
              {/* Rarity Top Banner */}
              <div
                className={`flex items-center justify-between px-3 py-2 ${
                  char.rarity === 5 ? 'gs-portrait-5' : 'gs-portrait-4'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs" aria-hidden="true">
                      {elStyle.icon}
                    </span>
                    <h3 className="gs-display truncate text-sm font-bold text-[#fffaf0] drop-shadow-xs">
                      {char.name}
                    </h3>
                  </div>
                  <div className="text-[10px] tracking-wider text-[#fff2cc]">
                    {'★'.repeat(char.rarity)}
                  </div>
                </div>

                <span className="shrink-0 rounded-full border border-[#fff2cc]/40 bg-black/30 px-2 py-0.5 text-[10px] font-bold text-[#fffaf0]">
                  Lv.{char.level} • C{char.constellation}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-3">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[11px] font-bold ${elStyle.text}`}>
                      {char.element}
                    </span>
                    {know && (
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${elStyle.badge}`}
                      >
                        {ROLE_LABELS[know.primaryRole]}
                      </span>
                    )}
                  </div>

                  {know && (
                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-relaxed text-[#525a6e]">
                      {know.roleSummary}
                    </p>
                  )}
                </div>

                <div className="mt-3 space-y-2">
                  <div>
                    <div className="mb-1 flex items-center justify-between text-[10px] font-semibold text-[#525a6e]">
                      <span>Build Readiness</span>
                      <span className="text-[#8a5b11]">{readiness}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full border border-[#c9b58c] bg-[#dfd3bc]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#b88635] to-[#e0b254] transition-all"
                        style={{ width: `${readiness}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-[#c9b58c]/60 pt-2">
                    <span className="truncate text-[10px] font-medium text-[#5e667a]">
                      {char.weapon ? `${char.weapon.name} (Lv.${char.weapon.level})` : 'No weapon'}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onBuildAround(char.id);
                      }}
                      className="gs-btn-slate inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[10px] transition cursor-pointer"
                    >
                      <Users className="h-3 w-3" />
                      <span>Party</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="gs-parchment rounded-xl py-10 text-center text-xs text-[#646c80]">
          No companions match your Archive filters.
        </div>
      )}
    </div>
  );
}
