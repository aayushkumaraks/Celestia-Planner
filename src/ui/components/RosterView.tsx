import { useMemo, useState } from 'react';
import { Download, LayoutGrid, List, RefreshCw, Search, Users } from 'lucide-react';
import { findCharacterKnowledge } from '../../data/characters';
import {
  downloadCharacterKnowledgeFromGitHub,
  downloadRemoteMetaFeed,
  mergeMetaFeedToKnowledge,
} from '../../services/knowledgeDownloader';
import {
  saveDownloadedArchetypes,
  saveDownloadedKnowledge,
} from '../../storage/knowledgeStore';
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
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [batchProgress, setBatchProgress] = useState<string | null>(null);

  const missingChars = useMemo(
    () => characters.filter((c) => !findCharacterKnowledge(c.id)),
    [characters],
  );

  const readyCount = useMemo(
    () => characters.filter((c) => (c.investmentScore ?? 0) >= 75).length,
    [characters],
  );

  const avgReadiness = useMemo(() => {
    if (characters.length === 0) return 0;
    const sum = characters.reduce((acc, c) => acc + (c.investmentScore ?? 0), 0);
    return Math.round(sum / characters.length);
  }, [characters]);

  const isInitialDownload = !hasDownloadedKnowledge;
  const canUpdateKnowledge = isInitialDownload || hasNewSyncData;

  const handleKnowledgeSync = async () => {
    if (!canUpdateKnowledge || batchProgress) return;
    setBatchProgress('Fetching latest meta teams...');

    const ownedElements = Array.from(new Set(characters.map((c) => c.element)));
    const remoteMeta = await downloadRemoteMetaFeed(ownedElements);
    const downloadedMap: Record<
      string,
      Awaited<ReturnType<typeof downloadCharacterKnowledgeFromGitHub>>
    > = remoteMeta ? mergeMetaFeedToKnowledge(remoteMeta) : {};

    if (remoteMeta?.archetypes?.length) {
      await saveDownloadedArchetypes(remoteMeta.archetypes);
    }

    const targets = characters.filter(
      (c) => !findCharacterKnowledge(c.id) && !downloadedMap[c.id],
    );
    let done = 0;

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
    <div className="space-y-4">
      {/* Top KPI Summary Strip (F-Pattern Scannability) */}
      <div className="grid grid-cols-3 gap-3">
        <div className="gs-window rounded-xl px-4 py-3">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#b9c0d1]">
            Companions
          </div>
          <div className="gs-num mt-0.5 text-xl font-bold text-[#f5efe2]">
            {characters.length}
          </div>
        </div>
        <div className="gs-window rounded-xl px-4 py-3">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#b9c0d1]">
            Abyss-Ready (75%+)
          </div>
          <div className="gs-num mt-0.5 text-xl font-bold text-emerald-300">
            {readyCount}
          </div>
        </div>
        <div className="gs-window rounded-xl px-4 py-3">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[#b9c0d1]">
            Avg Readiness
          </div>
          <div className="gs-num mt-0.5 text-xl font-bold text-[#f4d68c]">
            {avgReadiness}%
          </div>
        </div>
      </div>

      {/* Search, Filters & View Controls */}
      <div className="gs-window space-y-3 rounded-xl p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[#d3bc8e]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Character Archive..."
              className="w-full rounded-lg border border-[#d3bc8e]/35 bg-[#1b1f2c] py-2 pl-9 pr-3 text-[13px] text-[#f5efe2] placeholder:text-[#9ea8bd]/70 focus:border-[#f4d68c] focus:outline-none"
            />
          </div>

          <div className="flex items-center rounded-lg border border-[#d3bc8e]/30 bg-[#1b1f2c] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`rounded-md p-1.5 transition cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#363d54] text-[#f4d68c]'
                  : 'text-[#9ea8bd] hover:text-[#f5efe2]'
              }`}
              title="Card Grid View"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`rounded-md p-1.5 transition cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-[#363d54] text-[#f4d68c]'
                  : 'text-[#9ea8bd] hover:text-[#f5efe2]'
              }`}
              title="Compact List View"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={elementFilter}
            onChange={(e) => setElementFilter(e.target.value as ElementType | 'All')}
            className="rounded-lg border border-[#d3bc8e]/30 bg-[#1b1f2c] px-3 py-1.5 text-xs font-medium text-[#f5efe2] focus:border-[#f4d68c] focus:outline-none"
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
            className="rounded-lg border border-[#d3bc8e]/30 bg-[#1b1f2c] px-3 py-1.5 text-xs font-medium text-[#f5efe2] focus:border-[#f4d68c] focus:outline-none"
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
              } inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs transition cursor-pointer`}
            >
              {isInitialDownload ? (
                <Download className="h-3.5 w-3.5" />
              ) : (
                <RefreshCw className={`h-3.5 w-3.5 ${batchProgress ? 'animate-spin' : ''}`} />
              )}
              <span>
                {batchProgress ??
                  (isInitialDownload ? 'Download Knowledge Base' : 'Update Knowledge Base')}
              </span>
            </button>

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

      {/* Grid View */}
      {viewMode === 'grid' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                {/* Rarity Header */}
                <div
                  className={`flex items-center justify-between px-4 py-2.5 ${
                    char.rarity === 5 ? 'gs-portrait-5' : 'gs-portrait-4'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs" aria-hidden="true">
                        {elStyle.icon}
                      </span>
                      <h3 className="truncate text-sm font-bold text-[#fffaf0]">
                        {char.name}
                      </h3>
                    </div>
                    <div className="text-[11px] tracking-wider text-[#fff2cc]">
                      {'★'.repeat(char.rarity)}
                    </div>
                  </div>

                  <span className="gs-num shrink-0 rounded-md bg-black/30 px-2 py-0.5 text-xs font-semibold text-[#fffaf0]">
                    Lv.{char.level} • C{char.constellation}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold ${elStyle.text}`}>
                        {char.element}
                      </span>
                      {know && (
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${elStyle.badge}`}
                        >
                          {ROLE_LABELS[know.primaryRole]}
                        </span>
                      )}
                    </div>

                    {know && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#525a6e]">
                        {know.roleSummary}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 space-y-3">
                    <div>
                      <div className="mb-1 flex items-center justify-between text-xs font-medium text-[#525a6e]">
                        <span>Readiness</span>
                        <span className="gs-num font-bold text-[#8a5b11]">{readiness}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#e2d7c2]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#b88635] to-[#dca94a] transition-all"
                          style={{ width: `${readiness}%` }}
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-[#dfd3bc] pt-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="gs-num truncate text-xs text-[#5c6478]">
                          {char.weapon ? `${char.weapon.name} (Lv.${char.weapon.level})` : 'No weapon'}
                        </div>
                        <div className="gs-num truncate text-[11px] text-[#7a6b52]">
                          {char.artifacts.length > 0
                            ? `${char.artifacts.length}/5 Artifacts`
                            : 'No artifacts'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onBuildAround(char.id);
                        }}
                        className="gs-btn-slate inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 text-xs transition cursor-pointer"
                      >
                        <Users className="h-3.5 w-3.5" />
                        <span>Party</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Compact Scannable List View */}
      {viewMode === 'list' && (
        <div className="gs-parchment overflow-hidden rounded-xl">
          <div className="grid grid-cols-12 items-center border-b border-[#d5c5a3] bg-[#ebe2cf] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#5c6478]">
            <div className="col-span-5">Companion</div>
            <div className="col-span-3">Weapon</div>
            <div className="col-span-2 text-right">Lv / Con</div>
            <div className="col-span-2 text-right">Ready</div>
          </div>
          <div className="divide-y divide-[#e4d9c3]">
            {filtered.map((char) => {
              const know = findCharacterKnowledge(char.id);
              const elStyle = ELEMENT_STYLES[char.element];
              const readiness = char.investmentScore ?? 0;

              return (
                <div
                  key={char.id}
                  onClick={() => onSelectCharacter(char)}
                  className="grid cursor-pointer grid-cols-12 items-center gap-2 px-4 py-2.5 transition hover:bg-[#fffaf0]"
                >
                  <div className="col-span-5 flex items-center gap-2 min-w-0">
                    <span className="text-sm shrink-0" aria-hidden="true">
                      {elStyle.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-bold text-[#2c3242]">
                        {char.name}
                      </div>
                      <div className="text-[11px] text-[#5c6478]">
                        {char.rarity}★ {char.element}
                        {know ? ` • ${ROLE_LABELS[know.primaryRole]}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="col-span-3 truncate text-xs text-[#4b5367]">
                    {char.weapon ? `${char.weapon.name}` : '—'}
                  </div>

                  <div className="gs-num col-span-2 text-right text-xs font-semibold text-[#2c3242]">
                    Lv.{char.level} • C{char.constellation}
                  </div>

                  <div className="col-span-2 flex items-center justify-end gap-2">
                    <span className="gs-num text-xs font-bold text-[#8a5b11]">{readiness}%</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onBuildAround(char.id);
                      }}
                      className="rounded-md border border-[#cdb484] bg-[#fffaf0] p-1 text-[#2c3242] hover:border-[#8a5b11] cursor-pointer"
                      title={`Build party around ${char.name}`}
                    >
                      <Users className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="gs-parchment rounded-xl py-10 text-center text-sm text-[#5c6478]">
          No companions match your Archive filters.
        </div>
      )}
    </div>
  );
}
