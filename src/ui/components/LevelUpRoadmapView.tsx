import { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Flame,
  Swords,
  Sparkles,
  Shield,
} from 'lucide-react';
import type { LevelUpPlan, UpgradeCategory } from '../../engine/levelUpPlanner';
import type { RecommendedTeam } from '../../engine/teamRecommender';
import { ELEMENT_STYLES } from '../utils/elementColors';

interface LevelUpRoadmapViewProps {
  teams: RecommendedTeam[];
  selectedTeamId: string;
  onSelectTeamId: (id: string) => void;
  plan: LevelUpPlan | null;
  completedStepIds: string[];
  onToggleStep: (stepId: string) => void;
}

const CATEGORY_ICON: Record<UpgradeCategory, typeof Swords> = {
  weapon: Swords,
  ascension: Flame,
  talent: Sparkles,
  artifacts: Shield,
};

const CATEGORY_LABEL: Record<UpgradeCategory, string> = {
  weapon: 'Weapon',
  ascension: 'Ascension',
  talent: 'Talent',
  artifacts: 'Artifacts',
};

export function LevelUpRoadmapView({
  teams,
  selectedTeamId,
  onSelectTeamId,
  plan,
  completedStepIds,
  onToggleStep,
}: LevelUpRoadmapViewProps) {
  const [expandedStepId, setExpandedStepId] = useState<string | null>(null);

  if (!plan) {
    return (
      <div className="gs-parchment rounded-xl py-10 text-center text-sm text-[#5c6478]">
        Sync your roster or select a party in Party Setup to generate your commissions.
      </div>
    );
  }

  const remainingSteps = plan.steps.filter((s) => !completedStepIds.includes(s.id));
  const remainingResin = remainingSteps.reduce((sum, s) => sum + s.estimatedResin, 0);
  const remainingDays = Math.max(0, Math.ceil(remainingResin / 180));

  return (
    <div className="space-y-4">
      {/* Team Selector + Original Resin Summary */}
      <div className="gs-window rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-[220px] flex-1">
            <label className="text-[11px] font-bold uppercase tracking-wider text-[#f4d68c]">
              Active Party Commission
            </label>
            <select
              value={selectedTeamId}
              onChange={(e) => onSelectTeamId(e.target.value)}
              className="mt-1.5 block w-full rounded-lg border border-[#d3bc8e]/40 bg-[#1b1f2c] px-3 py-2 text-[13px] font-semibold text-[#f5efe2] focus:border-[#f4d68c] focus:outline-none"
            >
              {teams.map((t) => (
                <option key={t.archetype.id} value={t.archetype.id}>
                  {t.archetype.name} ({t.readinessPercent}% Ready)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-[#d3bc8e]/35 bg-[#1b1f2c] px-4 py-2.5">
            <div>
              <div className="text-[11px] text-[#b9c0d1]">Original Resin</div>
              <div className="gs-num text-lg font-bold text-[#f4d68c]">{remainingResin}</div>
            </div>
            <div className="h-7 w-px bg-[#d3bc8e]/25" />
            <div>
              <div className="text-[11px] text-[#b9c0d1]">Est. Time</div>
              <div className="gs-num text-lg font-bold text-[#f5efe2]">
                {remainingDays === 0 ? 'Complete!' : `~${remainingDays}d`}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs text-[#b9c0d1]">
          Ordered by <span className="font-semibold text-[#f4d68c]">Resin Efficiency</span>: Weapon
          Level → Character Ascension → Artifacts. Click any row to inspect current progress.
        </p>
      </div>

      {/* Unified Scannable Commission List (Eliminates card-in-card clutter) */}
      <div className="gs-parchment overflow-hidden rounded-xl">
        <div className="grid grid-cols-12 items-center border-b border-[#d5c5a3] bg-[#ebe2cf] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#5c6478]">
          <div className="col-span-7">Commission</div>
          <div className="col-span-3 text-right">Category</div>
          <div className="col-span-2 text-right">Resin</div>
        </div>

        <div className="divide-y divide-[#e4d9c3]">
          {plan.steps.map((step, index) => {
            const isDone = completedStepIds.includes(step.id);
            const isExpanded = expandedStepId === step.id;
            const Icon = CATEGORY_ICON[step.category];
            const elStyle = ELEMENT_STYLES[step.element];
            const displayPercent = isDone ? 100 : step.progress.percent;

            return (
              <div
                key={step.id}
                onClick={() => setExpandedStepId(isExpanded ? null : step.id)}
                className={`cursor-pointer px-4 py-3 transition ${
                  isDone ? 'bg-[#ebe2cf]/50 opacity-65' : 'hover:bg-[#fffaf0]'
                }`}
              >
                <div className="grid grid-cols-12 items-center gap-2">
                  {/* Left: Checkbox + Rank + Element + Title */}
                  <div className="col-span-7 flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleStep(step.id);
                      }}
                      className="shrink-0 text-[#8a5b11] hover:text-[#2c3242] cursor-pointer"
                      aria-label="Mark commission complete"
                    >
                      {isDone ? (
                        <CheckCircle2 className="h-4 w-4 text-[#1f6e33]" />
                      ) : (
                        <Circle className="h-4 w-4" />
                      )}
                    </button>

                    <span className="gs-num shrink-0 text-xs font-bold text-[#8a5b11]">
                      #{index + 1}
                    </span>
                    <span className="shrink-0 text-xs" aria-hidden="true">
                      {elStyle.icon}
                    </span>
                    <span
                      className={`truncate text-[13px] font-semibold ${
                        isDone ? 'line-through text-[#646c80]' : 'text-[#2c3242]'
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>

                  {/* Middle: Category & Today Badge */}
                  <div className="col-span-3 flex items-center justify-end gap-1.5">
                    {step.farmableToday && step.category === 'talent' && (
                      <span className="inline-flex items-center gap-1 rounded-md border border-[#1f6e33]/30 bg-[#1f6e33]/10 px-1.5 py-0.5 text-[11px] font-semibold text-[#1f6e33]">
                        <Calendar className="h-3 w-3" />
                        Today
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 rounded-md border border-[#d5c5a3] bg-[#fcf9f2] px-2 py-0.5 text-[11px] font-medium text-[#4b5367]">
                      <Icon className="h-3 w-3 text-[#8a5b11]" />
                      {CATEGORY_LABEL[step.category]}
                    </span>
                  </div>

                  {/* Right: Resin + Chevron */}
                  <div className="col-span-2 flex items-center justify-end gap-1.5">
                    <span className="gs-num text-xs font-bold text-[#8a5b11]">
                      {step.estimatedResin > 0 ? step.estimatedResin : '—'}
                    </span>
                    {isExpanded ? (
                      <ChevronUp className="h-4 w-4 text-[#8a5b11]" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-[#8a5b11]" />
                    )}
                  </div>
                </div>

                {/* Expanded Current Progress Panel */}
                {isExpanded && (
                  <div className="mt-3 ml-6 rounded-xl border border-[#d5c5a3] bg-[#fcf9f2] p-3">
                    <p className="text-xs leading-relaxed text-[#4b5367]">{step.detail}</p>

                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-[#2c3242]">
                      <span>
                        Current: <span className="text-[#8a5b11]">{step.progress.currentLabel}</span>
                      </span>
                      <span>
                        Target: <span className="text-[#1f6e33]">{step.progress.targetLabel}</span>
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#e2d7c2]">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isDone
                              ? 'bg-[#1f6e33]'
                              : 'bg-gradient-to-r from-[#b88635] to-[#dca94a]'
                          }`}
                          style={{ width: `${displayPercent}%` }}
                        />
                      </div>
                      <span className="gs-num text-xs font-bold text-[#8a5b11]">
                        {displayPercent}%
                      </span>
                    </div>

                    {step.progress.notes.length > 0 && (
                      <ul className="mt-2 space-y-0.5 border-t border-[#e4d9c3] pt-2 text-xs text-[#525a6e]">
                        {step.progress.notes.map((note) => (
                          <li key={note}>• {note}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
