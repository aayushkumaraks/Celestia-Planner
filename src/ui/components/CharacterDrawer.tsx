import { X, Users, Sparkles, Shield, Swords, Download } from 'lucide-react';
import { useState } from 'react';
import { findCharacterKnowledge } from '../../data/characters';
import { downloadCharacterKnowledgeFromGitHub } from '../../services/knowledgeDownloader';
import { saveDownloadedKnowledge } from '../../storage/knowledgeStore';
import type { EquippedArtifact, OwnedCharacter, OwnedWeapon } from '../../types/player';
import { ELEMENT_STYLES, ROLE_LABELS } from '../utils/elementColors';

interface CharacterDrawerProps {
  character: OwnedCharacter | null;
  inventoryWeapons: OwnedWeapon[];
  inventoryArtifacts: EquippedArtifact[];
  syncSource: 'hoyolab' | 'good_json' | 'demo';
  onClose: () => void;
  onBuildAround: (charId: string) => void;
  onKnowledgeUpdated: () => Promise<void> | void;
}

export function CharacterDrawer({
  character,
  inventoryWeapons,
  inventoryArtifacts,
  syncSource,
  onClose,
  onBuildAround,
  onKnowledgeUpdated,
}: CharacterDrawerProps) {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  if (!character) return null;

  const know = findCharacterKnowledge(character.id);
  const elStyle = ELEMENT_STYLES[character.element];

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadError(null);
    try {
      const downloaded = await downloadCharacterKnowledgeFromGitHub(character.name);
      await saveDownloadedKnowledge({ [downloaded.id]: downloaded });
      await onKnowledgeUpdated();
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : 'Download failed');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col border-l-2 border-[#d3bc8e]/50 bg-[#232838] shadow-2xl">
        {/* Rarity Banner Header */}
        <div
          className={`flex items-center justify-between px-4 py-3.5 ${
            character.rarity === 5 ? 'gs-portrait-5' : 'gs-portrait-4'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-lg" aria-hidden="true">
              {elStyle.icon}
            </span>
            <div>
              <h2 className="gs-display text-base font-bold text-[#fffaf0]">
                {character.name}
              </h2>
              <p className="text-[11px] font-medium text-[#fff2cc]">
                Lv. {character.level} • C{character.constellation} • {'★'.repeat(character.rarity)}{' '}
                {character.element}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-black/30 p-1.5 text-[#fffaf0] hover:bg-black/50 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Parchment Body */}
        <div className="flex-1 space-y-3 overflow-y-auto bg-[#e8dfd0] p-4 text-xs text-[#333948]">
          {know ? (
            <>
              {/* Role & Summary */}
              <div className="rounded-xl border border-[#c9b58c] bg-[#fbf7ee] p-3 shadow-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${elStyle.badge}`}>
                    {ROLE_LABELS[know.primaryRole]}
                  </span>
                  {know.secondaryRoles.map((r) => (
                    <span
                      key={r}
                      className="rounded-full border border-[#c9b58c] bg-[#f3ede0] px-2.5 py-0.5 text-[11px] font-semibold text-[#525a6e]"
                    >
                      {ROLE_LABELS[r]}
                    </span>
                  ))}
                </div>
                <p className="mt-2 leading-relaxed text-[#4b5367]">{know.roleSummary}</p>
                <div className="mt-2.5 flex flex-wrap gap-3 border-t border-[#c9b58c]/60 pt-2 text-[11px] text-[#5e667a]">
                  <span>
                    Scales on: <strong className="text-[#8a5b11]">{know.scalingStats.join(', ')}</strong>
                  </span>
                  <span>
                    Target ER: <strong className="text-[#8a5b11]">{know.erRequirement[0]}–{know.erRequirement[1]}%</strong>
                  </span>
                </div>
              </div>

              {/* Talents */}
              <div className="rounded-xl border border-[#c9b58c] bg-[#fbf7ee] p-3 shadow-xs">
                <div className="flex items-center gap-1.5 font-bold text-[#8a5b11]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Talent Priority</span>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-bold text-[#8a5b11]">
                    Priority: {know.talentPriority.map((t) => t.toUpperCase()).join(' > ')}
                  </span>
                </div>
                <p className="mt-1.5 text-[11px] text-[#5e667a]">
                  Books: {know.talentBook} ({know.talentDomainDays}) • Boss: {know.bossMaterial}
                </p>
              </div>

              {/* Weapons */}
              <div className="rounded-xl border border-[#c9b58c] bg-[#fbf7ee] p-3 shadow-xs">
                <div className="flex items-center gap-1.5 font-bold text-[#8a5b11]">
                  <Swords className="h-3.5 w-3.5" />
                  <span>Weapons</span>
                </div>
                {character.weapon && (
                  <p className="mt-1.5 rounded-lg border border-[#2e7d32]/30 bg-[#2e7d32]/10 px-2.5 py-1 text-[11px] text-[#1f5c22]">
                    Equipped: <strong>{character.weapon.name}</strong> (Lv. {character.weapon.level}, R{character.weapon.refinement})
                  </p>
                )}
                <ul className="mt-2 space-y-1 text-[11px] text-[#4b5367]">
                  <li>
                    <span className="font-bold text-[#8a5b11]">5★:</span> {know.recommendedWeapons.fiveStar.join(', ') || '—'}
                  </li>
                  <li>
                    <span className="font-bold text-[#67349c]">4★:</span> {know.recommendedWeapons.fourStar.join(', ')}
                  </li>
                  <li>
                    <span className="font-bold text-[#2264a8]">F2P:</span> {know.recommendedWeapons.f2p.join(', ')}
                  </li>
                </ul>
              </div>

              {/* Artifacts */}
              <div className="rounded-xl border border-[#c9b58c] bg-[#fbf7ee] p-3 shadow-xs">
                <div className="flex items-center gap-1.5 font-bold text-[#8a5b11]">
                  <Shield className="h-3.5 w-3.5" />
                  <span>Equipped & Recommended Artifacts</span>
                </div>

                {character.artifacts.length > 0 ? (
                  <div className="mt-2 rounded-lg border border-[#c9b58c]/70 bg-[#f3ede0] p-2.5">
                    <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-[#1f5c22]">
                      Currently Equipped ({character.artifacts.length}/5)
                    </div>
                    <div className="grid grid-cols-1 gap-1 text-[11px]">
                      {character.artifacts.map((art, i) => (
                        <div key={`${art.slot}_${i}`} className="flex items-center justify-between text-[#4b5367]">
                          <span className="capitalize text-[#646c80]">{art.slot}:</span>
                          <span className="truncate px-2 font-semibold text-[#333948]">
                            {art.setName} {art.mainStat ? `(${art.mainStat})` : ''}
                          </span>
                          <span className="shrink-0 font-bold text-[#8a5b11]">
                            {art.rarity}★ +{art.level}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="mt-1.5 text-[11px] text-[#646c80]">No artifacts currently equipped.</p>
                )}

                {(() => {
                  const unequippedWeapons = inventoryWeapons.filter(
                    (w) =>
                      w.type === know.weaponType &&
                      !w.equippedBy &&
                      w.name !== character.weapon?.name,
                  );
                  const unequippedArtSets = Array.from(
                    new Set(
                      inventoryArtifacts
                        .filter((a) => !a.equippedBy)
                        .map((a) => a.setName),
                    ),
                  ).slice(0, 4);

                  if (unequippedWeapons.length > 0 || unequippedArtSets.length > 0) {
                    return (
                      <div className="mt-2 rounded-lg border border-[#2264a8]/30 bg-[#368ce2]/10 p-2 text-[11px] text-[#1f4f82]">
                        <div className="font-bold">Available in Your Bag</div>
                        {unequippedWeapons.length > 0 && (
                          <div className="mt-0.5">
                            Weapons: {unequippedWeapons.map((w) => `${w.name} (Lv.${w.level})`).join(', ')}
                          </div>
                        )}
                        {unequippedArtSets.length > 0 && (
                          <div className="mt-0.5">Artifact Sets: {unequippedArtSets.join(', ')}</div>
                        )}
                      </div>
                    );
                  }
                  if (syncSource === 'hoyolab') {
                    return (
                      <p className="mt-1.5 text-[10px] text-[#646c80]">
                        Note: HoYoLAB only exposes equipped gear. Import GOOD JSON in Sync to see unequipped bag items.
                      </p>
                    );
                  }
                  return null;
                })()}

                <ul className="mt-2 space-y-1 text-[11px] text-[#4b5367]">
                  <li>
                    <span className="font-semibold text-[#646c80]">Best Sets:</span> {know.artifacts.sets.join(' or ')}
                  </li>
                  <li>
                    <span className="font-semibold text-[#646c80]">Sands:</span> {know.artifacts.sands.join(' / ')}
                  </li>
                  <li>
                    <span className="font-semibold text-[#646c80]">Goblet:</span> {know.artifacts.goblet.join(' / ')}
                  </li>
                  <li>
                    <span className="font-semibold text-[#646c80]">Circlet:</span> {know.artifacts.circlet.join(' / ')}
                  </li>
                  <li>
                    <span className="font-semibold text-[#646c80]">Substats:</span> {know.artifacts.substats.join(' > ')}
                  </li>
                </ul>
              </div>

              {/* Key Constellations */}
              {know.keyConstellations.length > 0 && (
                <div className="rounded-xl border border-[#c9b58c] bg-[#fbf7ee] p-3 shadow-xs">
                  <div className="font-bold text-[#8a5b11]">Key Constellations</div>
                  <div className="mt-2 space-y-1.5">
                    {know.keyConstellations.map((bp) => {
                      const unlocked = character.constellation >= bp.level;
                      return (
                        <div
                          key={bp.level}
                          className={`rounded-lg border px-2.5 py-1.5 text-[11px] ${
                            unlocked
                              ? 'border-[#2e7d32]/35 bg-[#2e7d32]/10 text-[#1f5c22]'
                              : 'border-[#c9b58c]/60 bg-[#f3ede0] text-[#646c80]'
                          }`}
                        >
                          <strong>C{bp.level}</strong> {unlocked ? '✦ Unlocked' : '(Locked)'}: {bp.summary}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-3 rounded-xl border border-[#c9b58c] bg-[#fbf7ee] p-4 text-[#525a6e]">
              <p>
                Detailed build guide for <strong className="text-[#333948]">{character.name}</strong>{' '}
                is not in the local archive yet.
              </p>
              <button
                type="button"
                disabled={downloading}
                onClick={handleDownload}
                className="gs-btn-slate inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs transition disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{downloading ? 'Downloading from GitHub...' : 'Download Knowledge'}</span>
              </button>
              {downloadError && <p className="text-[11px] text-rose-700">{downloadError}</p>}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-[#d3bc8e]/40 bg-[#232838] p-3">
          <button
            type="button"
            onClick={() => {
              onBuildAround(character.id);
              onClose();
            }}
            className="gs-btn-confirm flex w-full items-center justify-center gap-2 rounded-full py-2 text-xs transition cursor-pointer"
          >
            <Users className="h-4 w-4" />
            <span>Deploy Party Around {character.name}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
