import { ArrowRight, Sparkles, ShieldAlert, UserPlus } from 'lucide-react';
import type { PotentialTeam, RecommendedTeam } from '../../engine/teamRecommender';
import type { OwnedCharacter } from '../../types/player';
import { ELEMENT_STYLES, ROLE_LABELS } from '../utils/elementColors';

interface TeamRecommenderViewProps {
  characters: OwnedCharacter[];
  teams: RecommendedTeam[];
  potentialTeams: PotentialTeam[];
  focusCharacterId: string;
  onChangeFocus: (charId: string) => void;
  onSelectPlanTeam: (team: RecommendedTeam) => void;
  onSelectCharacter: (char: OwnedCharacter) => void;
}

export function TeamRecommenderView({
  characters,
  teams,
  potentialTeams,
  focusCharacterId,
  onChangeFocus,
  onSelectPlanTeam,
  onSelectCharacter,
}: TeamRecommenderViewProps) {
  return (
    <div className="space-y-4">
      {/* Party Setup Selector */}
      <div className="gs-window flex flex-wrap items-center justify-between gap-2 rounded-xl p-3">
        <div>
          <h2 className="gs-display text-sm font-bold text-[#f4d68c]">
            ✦ Party Setup — Build Around a Companion
          </h2>
          <p className="text-[11px] text-[#d5cbb8]">
            Recommended parties formed from characters in your Archive
          </p>
        </div>

        <select
          value={focusCharacterId}
          onChange={(e) => onChangeFocus(e.target.value)}
          className="rounded-full border border-[#d3bc8e]/45 bg-[#1e2230] px-3 py-1.5 text-xs text-[#f5efe2] focus:border-[#f4d68c] focus:outline-none"
        >
          <option value="">All Optimal Parties</option>
          {characters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} (Lv. {c.level})
            </option>
          ))}
        </select>
      </div>

      {/* Ready Teams List (Warm Parchment Cards) */}
      <div className="space-y-3">
        {teams.map((team) => (
          <div key={team.archetype.id} className="gs-parchment rounded-xl p-3.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="gs-display text-sm font-bold text-[#333948]">
                    {team.archetype.name}
                  </h3>
                  <span className="rounded-full border border-[#c78b2a]/40 bg-[#c78b2a]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#8a5b11]">
                    {team.archetype.reactionFocus}
                  </span>
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[#525a6e]">
                  {team.archetype.description}
                </p>
              </div>

              <div className="text-right">
                <div className="text-xs font-extrabold text-[#2e7d32]">
                  {team.readinessPercent}% Ready
                </div>
                <div className="text-[10px] font-semibold text-[#7a6b4f]">
                  {team.archetype.difficulty}
                </div>
              </div>
            </div>

            {/* 4-Slot Party Grid */}
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {team.members.map((slot, idx) => {
                const elStyle = ELEMENT_STYLES[slot.character.element];
                return (
                  <button
                    key={`${slot.character.id}_${idx}`}
                    type="button"
                    onClick={() => onSelectCharacter(slot.character)}
                    className={`flex flex-col items-start rounded-xl border-2 bg-[#fffaf0] p-2.5 text-left shadow-xs transition hover:border-[#d3bc8e] hover:bg-white cursor-pointer ${elStyle.border}`}
                  >
                    <span className="text-[10px] font-medium text-[#646c80] line-clamp-1">
                      {slot.slotLabel}
                    </span>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="text-xs" aria-hidden="true">
                        {elStyle.icon}
                      </span>
                      <span className="gs-display text-xs font-bold text-[#333948]">
                        {slot.character.name}
                      </span>
                    </div>
                    <div className="mt-1 flex w-full items-center justify-between text-[10px] text-[#525a6e]">
                      <span>
                        Lv.{slot.character.level} • C{slot.character.constellation}
                      </span>
                      {slot.knowledge && (
                        <span className={`font-bold ${elStyle.text}`}>
                          {ROLE_LABELS[slot.knowledge.primaryRole]}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Highlights & Deploy Action */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#c9b58c]/70 pt-2.5">
              <div className="flex flex-wrap gap-1.5">
                {team.highlights.map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1 rounded-full border border-[#c9b58c] bg-[#fffaf0] px-2.5 py-0.5 text-[10px] font-semibold text-[#4b5367]"
                  >
                    <Sparkles className="h-2.5 w-2.5 text-[#b88635]" />
                    {h}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onSelectPlanTeam(team)}
                className="gs-btn-slate inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs transition cursor-pointer"
              >
                <span>Level-Up Plan</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}

        {teams.length === 0 && (
          <div className="gs-parchment flex flex-col items-center gap-2 rounded-xl py-10 text-center">
            <ShieldAlert className="h-6 w-6 text-[#8a5b11]" />
            <p className="text-xs text-[#525a6e]">
              No complete 4-character party matched this filter yet.
            </p>
            {focusCharacterId && (
              <button
                type="button"
                onClick={() => onChangeFocus('')}
                className="gs-btn-slate rounded-full px-3.5 py-1.5 text-xs cursor-pointer"
              >
                Show All Parties
              </button>
            )}
          </div>
        )}
      </div>

      {/* Other Best Teams (1 Character Away) */}
      {potentialTeams.length > 0 && (
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#f4d68c]">◆</span>
            <div>
              <h3 className="gs-display text-xs font-bold uppercase tracking-wider text-[#f4d68c]">
                Other Best Parties to Unlock (1 Companion Away)
              </h3>
              <p className="text-[11px] text-[#d5cbb8]">
                Top compositions where you already own 3 of 4 members
              </p>
            </div>
          </div>

          {potentialTeams.map((pt) => (
            <div key={pt.archetype.id} className="gs-window rounded-xl p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="gs-display text-sm font-bold text-[#f5efe2]">
                      {pt.archetype.name}
                    </h4>
                    <span className="rounded-full border border-[#d3bc8e]/35 bg-[#1e2230] px-2.5 py-0.5 text-[10px] font-semibold text-[#f4d68c]">
                      {pt.archetype.reactionFocus}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#d5cbb8]">{pt.archetype.description}</p>
                </div>
                <span className="rounded-full border border-[#f4d68c]/50 bg-[#f4d68c]/15 px-2.5 py-0.5 text-[10px] font-bold text-[#f4d68c]">
                  Need: {pt.missingLabel}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {pt.slots.map((slot, idx) => {
                  if (slot.isMissing || !slot.character) {
                    return (
                      <div
                        key={`missing_${idx}`}
                        className="flex flex-col items-start justify-center rounded-xl border-2 border-dashed border-[#f4d68c]/55 bg-[#1e2230]/80 p-2.5 text-left"
                      >
                        <span className="text-[10px] text-[#d5cbb8] line-clamp-1">
                          {slot.slotLabel}
                        </span>
                        <div className="mt-1 flex items-center gap-1 text-xs font-bold text-[#f4d68c]">
                          <UserPlus className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">
                            {slot.suggestedTargets?.join(' / ') || 'Missing'}
                          </span>
                        </div>
                        <span className="mt-0.5 text-[10px] text-[#9ea8bd]">Wish / Unlock Target</span>
                      </div>
                    );
                  }

                  const char = slot.character;
                  const elStyle = ELEMENT_STYLES[char.element];
                  return (
                    <button
                      key={`${char.id}_${idx}`}
                      type="button"
                      onClick={() => onSelectCharacter(char)}
                      className={`flex flex-col items-start rounded-xl border-2 bg-[#fffaf0] p-2.5 text-left transition hover:bg-white cursor-pointer ${elStyle.border}`}
                    >
                      <span className="text-[10px] font-medium text-[#646c80] line-clamp-1">
                        {slot.slotLabel}
                      </span>
                      <div className="mt-1 flex items-center gap-1.5">
                        <span className="text-xs" aria-hidden="true">
                          {elStyle.icon}
                        </span>
                        <span className="gs-display text-xs font-bold text-[#333948]">
                          {char.name}
                        </span>
                      </div>
                      <div className="mt-1 flex w-full items-center justify-between text-[10px] text-[#525a6e]">
                        <span>
                          Lv.{char.level} • C{char.constellation}
                        </span>
                        {slot.knowledge && (
                          <span className={`font-bold ${elStyle.text}`}>
                            {ROLE_LABELS[slot.knowledge.primaryRole]}
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
