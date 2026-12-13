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
    <div className="space-y-6">
      {/* Party Setup Selector */}
      <div className="gs-window flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
        <div>
          <h2 className="text-sm font-bold text-[#f4d68c]">
            Party Setup — Build Around a Companion
          </h2>
          <p className="mt-0.5 text-xs text-[#d5cbb8]">
            Recommended 4-unit parties formed strictly from companions you own
          </p>
        </div>

        <select
          value={focusCharacterId}
          onChange={(e) => onChangeFocus(e.target.value)}
          className="rounded-lg border border-[#d3bc8e]/40 bg-[#1b1f2c] px-3 py-2 text-xs font-medium text-[#f5efe2] focus:border-[#f4d68c] focus:outline-none"
        >
          <option value="">All Optimal Parties</option>
          {characters.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} (Lv. {c.level})
            </option>
          ))}
        </select>
      </div>

      {/* Ready Teams List */}
      <div className="space-y-4">
        {teams.map((team) => (
          <div key={team.archetype.id} className="gs-parchment rounded-xl p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-bold text-[#2c3242]">
                    {team.archetype.name}
                  </h3>
                  <span className="rounded-md border border-[#c78b2a]/35 bg-[#c78b2a]/10 px-2 py-0.5 text-[11px] font-semibold text-[#8a5b11]">
                    {team.archetype.reactionFocus}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#525a6e]">
                  {team.archetype.description}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <div className="gs-num text-sm font-bold text-[#1f6e33]">
                  {team.readinessPercent}% Ready
                </div>
                <div className="text-[11px] font-medium text-[#646c80]">
                  {team.archetype.difficulty}
                </div>
              </div>
            </div>

            {/* 4-Slot Party Grid */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {team.members.map((slot, idx) => {
                const elStyle = ELEMENT_STYLES[slot.character.element];
                return (
                  <button
                    key={`${slot.character.id}_${idx}`}
                    type="button"
                    onClick={() => onSelectCharacter(slot.character)}
                    className={`flex flex-col items-start rounded-xl border bg-[#fcf9f2] p-3 text-left transition hover:border-[#b89554] hover:bg-white cursor-pointer ${elStyle.border}`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="text-[11px] font-medium text-[#5c6478] line-clamp-1">
                        {slot.slotLabel}
                      </span>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${
                          slot.slotTier === 'BiS'
                            ? 'bg-[#c78b2a]/15 text-[#8a5b11]'
                            : 'bg-[#368ce2]/15 text-[#2264a8]'
                        }`}
                        title={slot.bisHint ?? 'Meta Best-in-Slot'}
                      >
                        {slot.slotTier}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <span className="text-xs" aria-hidden="true">
                        {elStyle.icon}
                      </span>
                      <span className="text-[13px] font-bold text-[#2c3242]">
                        {slot.character.name}
                      </span>
                    </div>
                    <div className="mt-1.5 flex w-full items-center justify-between text-[11px] text-[#5c6478]">
                      <span className="gs-num font-medium">
                        Lv.{slot.character.level} • C{slot.character.constellation}
                      </span>
                      {slot.knowledge && (
                        <span className={`font-semibold ${elStyle.text}`}>
                          {ROLE_LABELS[slot.knowledge.primaryRole]}
                        </span>
                      )}
                    </div>
                    {slot.bisHint && (
                      <div className="mt-1 truncate text-[10px] font-medium text-[#646c80]">
                        {slot.bisHint}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Highlights & Deploy Action */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#dfd3bc] pt-3">
              <div className="flex flex-wrap gap-1.5">
                {team.highlights.map((h) => (
                  <span
                    key={h}
                    className="inline-flex items-center gap-1 rounded-md border border-[#d5c5a3] bg-[#fcf9f2] px-2.5 py-1 text-[11px] font-medium text-[#4b5367]"
                  >
                    <Sparkles className="h-3 w-3 text-[#b88635]" />
                    {h}
                  </span>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onSelectPlanTeam(team)}
                className="gs-btn-slate inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs transition cursor-pointer"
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
                className="gs-btn-slate rounded-lg px-3.5 py-1.5 text-xs cursor-pointer"
              >
                Show All Parties
              </button>
            )}
          </div>
        )}
      </div>

      {/* Other Best Teams (1 Character Away) */}
      {potentialTeams.length > 0 && (
        <div className="space-y-3">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#f4d68c]">
              Other Best Parties to Unlock (1 Companion Away)
            </h3>
            <p className="text-xs text-[#b9c0d1]">
              Top compositions where you already own 3 of 4 members
            </p>
          </div>

          <div className="space-y-4">
            {potentialTeams.map((pt) => (
              <div key={pt.archetype.id} className="gs-window rounded-xl p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-[#f5efe2]">
                        {pt.archetype.name}
                      </h4>
                      <span className="rounded-md border border-[#d3bc8e]/30 bg-[#1b1f2c] px-2 py-0.5 text-[11px] font-medium text-[#f4d68c]">
                        {pt.archetype.reactionFocus}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#b9c0d1]">{pt.archetype.description}</p>
                  </div>
                  <span className="rounded-md border border-[#f4d68c]/40 bg-[#f4d68c]/10 px-2.5 py-1 text-xs font-semibold text-[#f4d68c]">
                    Need: {pt.missingLabel}
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {pt.slots.map((slot, idx) => {
                    if (slot.isMissing || !slot.character) {
                      return (
                        <div
                          key={`missing_${idx}`}
                          className="flex flex-col items-start justify-center rounded-xl border border-dashed border-[#f4d68c]/50 bg-[#1b1f2c]/70 p-3 text-left"
                        >
                          <span className="text-[11px] text-[#b9c0d1] line-clamp-1">
                            {slot.slotLabel}
                          </span>
                          <div className="mt-1 flex items-center gap-1 text-[13px] font-bold text-[#f4d68c]">
                            <UserPlus className="h-3.5 w-3.5 shrink-0" />
                            <span className="truncate">
                              {slot.suggestedTargets?.join(' / ') || 'Missing'}
                            </span>
                          </div>
                          <span className="mt-1 text-[11px] text-[#9ea8bd]">Unlock Target</span>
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
                        className={`flex flex-col items-start rounded-xl border bg-[#fcf9f2] p-3 text-left transition hover:bg-white cursor-pointer ${elStyle.border}`}
                      >
                        <span className="text-[11px] font-medium text-[#5c6478] line-clamp-1">
                          {slot.slotLabel}
                        </span>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="text-xs" aria-hidden="true">
                            {elStyle.icon}
                          </span>
                          <span className="text-[13px] font-bold text-[#2c3242]">{char.name}</span>
                        </div>
                        <div className="mt-1.5 flex w-full items-center justify-between text-[11px] text-[#5c6478]">
                          <span className="gs-num font-medium">
                            Lv.{char.level} • C{char.constellation}
                          </span>
                          {slot.knowledge && (
                            <span className={`font-semibold ${elStyle.text}`}>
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
        </div>
      )}
    </div>
  );
}
