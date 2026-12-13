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
      <div className="gs-parchment rounded-xl py-10 text-center text-xs text-[#646c80]">
        Sync your roster or select a party in Party Setup to generate your commissions.
      </div>
    );
  }

  const remainingSteps = plan.steps.filter((s) => !completedStepIds.includes(s.id));
  const remainingResin = remainingSteps.reduce((sum, s) => sum + s.estimatedResin, 0);
  const remainingDays = Math.max(0, Math.ceil(remainingResin / 180));

  return (
    <div className="space-y-3">
      {/* Team Selector + Original Resin Summary */}
      <div className="gs-window rounded-xl p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-[#f4d68c]">
              ✦ Active Party Commission
            </label>
            <select
              value={selectedTeamId}
              onChange={(e) => onSelectTeamId(e.target.value)}
              className="mt-1 block w-full rounded-full border border-[#d3bc8e]/45 bg-[#1e2230] px-3 py-1.5 text-xs font-semibold text-[#f5efe2] focus:border-[#f4d68c] focus:outline-none"
            >
              {teams.map((t) => (
                <option key={t.archetype.id} value={t.archetype.id}>
                  {t.archetype.name} ({t.readinessPercent}% Ready)
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[#d3bc8e]/40 bg-[#1e2230] px-3.5 py-2">
            <div>
              <div className="text-[10px] text-[#d5cbb8]">Original Resin</div>
              <div className="text-sm font-bold text-[#f4d68c]">{remainingResin}</div>
            </div>
            <div className="h-6 w-px bg-[#d3bc8e]/30" />
            <div>
              <div className="text-[10px] text-[#d5cbb8]">Est. Days</div>
              <div className="text-sm font-bold text-[#f5efe2]">
                {remainingDays === 0 ? 'Complete!' : `~${remainingDays}d`}
              </div>
            </div>
          </div>
        </div>

        <p className="mt-2.5 text-[11px] text-[#d5cbb8]">
          Click any commission to view your <span className="font-semibold text-[#f4d68c]">Current Progress</span>.
          Use the circle on the left to mark it complete.
        </p>
      </div>

      {/* Checklist (Adventurer Handbook Parchment Entries) */}
      <div className="space-y-2">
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
              className={`gs-parchment cursor-pointer rounded-xl p-3 transition ${
                isDone ? 'opacity-65' : 'hover:border-[#f4d68c]'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleStep(step.id);
                  }}
                  className="mt-0.5 shrink-0 text-[#8a5b11] hover:text-[#333948] cursor-pointer"
                  aria-label="Mark commission complete"
                >
                  {isDone ? (
                    <CheckCircle2 className="h-4 w-4 text-[#2e7d32]" />
                  ) : (
                    <Circle className="h-4 w-4" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-[#8a5b11]">◆ {index + 1}</span>
                      <span className="text-xs" aria-hidden="true">
                        {elStyle.icon}
                      </span>
                      <h4
                        className={`gs-display text-xs font-bold ${
                          isDone ? 'line-through text-[#646c80]' : 'text-[#333948]'
                        }`}
                      >
                        {step.title}
                      </h4>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {step.farmableToday && step.category === 'talent' && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#2e7d32]/35 bg-[#2e7d32]/15 px-2 py-0.5 text-[10px] font-bold text-[#1f5c22]">
                          <Calendar className="h-2.5 w-2.5" />
                          Open Today
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-full border border-[#c9b58c] bg-[#fffaf0] px-2 py-0.5 text-[10px] font-semibold text-[#4b5367]">
                        <Icon className="h-2.5 w-2.5 text-[#8a5b11]" />
                        {CATEGORY_LABEL[step.category]}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-3.5 w-3.5 text-[#8a5b11]" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 text-[#8a5b11]" />
                      )}
                    </div>
                  </div>

                  <p className="mt-1 text-[11px] leading-relaxed text-[#525a6e]">
                    {step.detail}
                  </p>

                  {step.estimatedResin > 0 && (
                    <div className="mt-1.5 text-[10px] font-bold text-[#8a5b11]">
                      Est. ~{step.estimatedResin} Original Resin
                    </div>
                  )}

                  {/* Expanded Current Progress Panel */}
                  {isExpanded && (
                    <div className="mt-2.5 rounded-lg border border-[#c9b58c] bg-[#fffaf0] p-2.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#333948]">
                        <span>
                          Current: <span className="text-[#8a5b11]">{step.progress.currentLabel}</span>
                        </span>
                        <span>
                          Target: <span className="text-[#1f5c22]">{step.progress.targetLabel}</span>
                        </span>
                      </div>

                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full border border-[#c9b58c] bg-[#e6dcc8]">
                          <div
                            className={`h-full rounded-full transition-all ${
                              isDone
                                ? 'bg-[#2e7d32]'
                                : 'bg-gradient-to-r from-[#b88635] to-[#e0b254]'
                            }`}
                            style={{ width: `${displayPercent}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-bold text-[#8a5b11]">
                          {displayPercent}%
                        </span>
                      </div>

                      {step.progress.notes.length > 0 && (
                        <ul className="mt-2 space-y-0.5 border-t border-[#c9b58c]/50 pt-1.5 text-[10px] text-[#525a6e]">
                          {step.progress.notes.map((note) => (
                            <li key={note}>• {note}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
