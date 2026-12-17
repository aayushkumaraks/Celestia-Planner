import { useEffect, useMemo, useState } from 'react';
import { ListChecks, Users, LayoutGrid } from 'lucide-react';
import { generateLevelUpPlan } from '../engine/levelUpPlanner';
import {
  recommendPotentialTeams,
  recommendTeams,
  type RecommendedTeam,
} from '../engine/teamRecommender';
import {
  clearAllLocalData,
  loadCompletedSteps,
  loadPlayerData,
  saveCompletedSteps,
  savePlayerData,
} from '../storage/playerStore';
import { createDemoPlayerData } from '../engine/normalizer';
import {
  computeRosterFingerprint,
  loadDownloadedArchetypes,
  loadDownloadedKnowledge,
  loadKnowledgeFingerprint,
  markMetaRefreshed,
  saveDownloadedArchetypes,
  saveDownloadedKnowledge,
  saveKnowledgeFingerprint,
  shouldAutoRefreshMeta,
} from '../storage/knowledgeStore';
import {
  downloadRemoteMetaFeed,
  mergeMetaFeedToKnowledge,
} from '../services/knowledgeDownloader';
import { getExtApi } from '../storage/extApi';
import type { OwnedCharacter, PlayerData } from '../types/player';
import { CharacterDrawer } from './components/CharacterDrawer';
import { LegalModal } from './components/LegalModal';
import { LevelUpRoadmapView } from './components/LevelUpRoadmapView';
import { ProfileHeader } from './components/ProfileHeader';
import { RosterView } from './components/RosterView';
import { SyncModal } from './components/SyncModal';
import { TeamRecommenderView } from './components/TeamRecommenderView';

type ActiveTab = 'roster' | 'teams' | 'plan';

interface AppProps {
  mode: 'sidepanel' | 'dashboard';
}

export function App({ mode }: AppProps) {
  const [playerData, setPlayerData] = useState<PlayerData | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('roster');
  const [focusCharId, setFocusCharId] = useState<string>('');
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [selectedChar, setSelectedChar] = useState<OwnedCharacter | null>(null);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [isSyncOpen, setIsSyncOpen] = useState(false);
  const [isLegalOpen, setIsLegalOpen] = useState(false);
  const [knowledgeVersion, setKnowledgeVersion] = useState(0);
  const [lastKnowledgeFingerprint, setLastKnowledgeFingerprint] = useState<string | null>(null);
  const [hasDownloadedAnyKnowledge, setHasDownloadedAnyKnowledge] = useState(false);

  useEffect(() => {
    Promise.all([
      loadDownloadedKnowledge(),
      loadDownloadedArchetypes(),
      loadKnowledgeFingerprint(),
      shouldAutoRefreshMeta(),
    ]).then(([downloaded, _archetypes, fp, needsMetaRefresh]) => {
      setHasDownloadedAnyKnowledge(Object.keys(downloaded).length > 0 || fp !== null);
      setLastKnowledgeFingerprint(fp);
      setKnowledgeVersion((v) => v + 1);
      loadPlayerData().then(setPlayerData);

      if (needsMetaRefresh) {
        downloadRemoteMetaFeed().then(async (meta) => {
          if (!meta) return;
          const mergedChars = mergeMetaFeedToKnowledge(meta);
          if (Object.keys(mergedChars).length > 0) {
            await saveDownloadedKnowledge(mergedChars);
          }
          if (meta.archetypes?.length) {
            await saveDownloadedArchetypes(meta.archetypes);
          }
          await markMetaRefreshed();
          setKnowledgeVersion((v) => v + 1);
        });
      }
    });
    loadCompletedSteps().then(setCompletedSteps);

    const ext = getExtApi();
    const handleMessage = (msg: { type?: string; payload?: PlayerData }) => {
      if (msg?.type === 'PLAYER_DATA_UPDATED' && msg.payload) {
        setPlayerData(msg.payload);
      }
    };
    const handleStorageChange = (
      changes: Record<string, { newValue?: unknown }>,
      areaName: string,
    ) => {
      if (areaName === 'local' && changes.genshin_helper_player_data?.newValue) {
        setPlayerData(changes.genshin_helper_player_data.newValue as PlayerData);
      }
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        loadPlayerData().then(setPlayerData);
      }
    };

    if (ext?.runtime?.onMessage) {
      ext.runtime.onMessage.addListener(handleMessage);
    }
    if (ext?.storage?.onChanged) {
      ext.storage.onChanged.addListener(handleStorageChange);
    }
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (ext?.runtime?.onMessage) {
        ext.runtime.onMessage.removeListener(handleMessage);
      }
      if (ext?.storage?.onChanged) {
        ext.storage.onChanged.removeListener(handleStorageChange);
      }
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  const currentFingerprint = useMemo(
    () => (playerData ? computeRosterFingerprint(playerData) : null),
    [playerData],
  );

  const hasNewSyncForKnowledge = useMemo(() => {
    if (!currentFingerprint || !hasDownloadedAnyKnowledge) return false;
    return lastKnowledgeFingerprint !== currentFingerprint;
  }, [currentFingerprint, hasDownloadedAnyKnowledge, lastKnowledgeFingerprint]);

  const handleKnowledgeSynced = async () => {
    if (currentFingerprint) {
      await saveKnowledgeFingerprint(currentFingerprint);
      setLastKnowledgeFingerprint(currentFingerprint);
    }
    setHasDownloadedAnyKnowledge(true);
    setKnowledgeVersion((v) => v + 1);
  };

  const recommendedTeams = useMemo(() => {
    if (!playerData) return [];
    return recommendTeams(playerData, {
      focusCharacterId: focusCharId || undefined,
      limit: 10,
    });
  }, [playerData, focusCharId, knowledgeVersion]);

  const potentialTeams = useMemo(() => {
    if (!playerData) return [];
    return recommendPotentialTeams(playerData, {
      focusCharacterId: focusCharId || undefined,
      limit: 4,
    });
  }, [playerData, focusCharId, knowledgeVersion]);

  const allTeamsForPlanner = useMemo(() => {
    if (!playerData) return [];
    return recommendTeams(playerData, { limit: 10 });
  }, [playerData, knowledgeVersion]);

  const activePlanTeam: RecommendedTeam | undefined = useMemo(() => {
    if (allTeamsForPlanner.length === 0) return undefined;
    return (
      allTeamsForPlanner.find((t) => t.archetype.id === selectedTeamId) ??
      allTeamsForPlanner[0]
    );
  }, [allTeamsForPlanner, selectedTeamId]);

  const levelUpPlan = useMemo(() => {
    if (!playerData || !activePlanTeam) return null;
    return generateLevelUpPlan(playerData, activePlanTeam);
  }, [playerData, activePlanTeam]);

  const activeSelectedChar = useMemo(() => {
    if (!selectedChar || !playerData) return selectedChar;
    return playerData.characters.find((c) => c.id === selectedChar.id) ?? selectedChar;
  }, [selectedChar, playerData]);

  const handleBuildAround = (charId: string) => {
    setFocusCharId(charId);
    setActiveTab('teams');
  };

  const handleSelectPlanTeam = (team: RecommendedTeam) => {
    setSelectedTeamId(team.archetype.id);
    setActiveTab('plan');
  };

  const handleToggleStep = (stepId: string) => {
    setCompletedSteps((prev) => {
      const next = prev.includes(stepId)
        ? prev.filter((id) => id !== stepId)
        : [...prev, stepId];
      saveCompletedSteps(next);
      return next;
    });
  };

  const handleDataImported = async (data: PlayerData) => {
    await savePlayerData(data);
    setPlayerData(data);
  };

  const handleClearAllData = async () => {
    await clearAllLocalData();
    const freshDemo = createDemoPlayerData();
    await savePlayerData(freshDemo);
    setPlayerData(freshDemo);
    setCompletedSteps([]);
    setLastKnowledgeFingerprint(null);
    setHasDownloadedAnyKnowledge(false);
    setKnowledgeVersion((v) => v + 1);
  };

  if (!playerData) {
    return (
      <div className="flex min-h-screen items-center justify-center text-xs text-[#f4d68c]">
        ✦ Opening Adventurer Handbook...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col text-[#f5efe2]">
      <ProfileHeader
        profile={playerData.profile}
        characterCount={playerData.characters.length}
        isSidePanel={mode === 'sidepanel'}
        onOpenSync={() => setIsSyncOpen(true)}
        onOpenLegal={() => setIsLegalOpen(true)}
      />

      {/* Genshin In-Game Tab Bar */}
      <nav className="border-b border-[#d3bc8e]/30 bg-[#232838]/95 px-4 shadow-sm">
        <div className={`mx-auto flex gap-2 ${mode === 'dashboard' ? 'max-w-5xl' : ''}`}>
          {[
            { id: 'roster' as const, label: 'Character Archive', icon: LayoutGrid },
            { id: 'teams' as const, label: `Party Setup (${recommendedTeams.length})`, icon: Users },
            { id: 'plan' as const, label: 'Commissions', icon: ListChecks },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'border-[#f4d68c] text-[#f4d68c]'
                    : 'border-transparent text-[#b9c0d1] hover:text-[#f5efe2]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className={`mx-auto w-full flex-1 p-4 ${mode === 'dashboard' ? 'max-w-5xl' : ''}`}>
        {activeTab === 'roster' && (
          <RosterView
            characters={playerData.characters}
            hasDownloadedKnowledge={hasDownloadedAnyKnowledge}
            hasNewSyncData={hasNewSyncForKnowledge}
            onSelectCharacter={setSelectedChar}
            onBuildAround={handleBuildAround}
            onKnowledgeUpdated={handleKnowledgeSynced}
          />
        )}

        {activeTab === 'teams' && (
          <TeamRecommenderView
            characters={playerData.characters}
            teams={recommendedTeams}
            potentialTeams={potentialTeams}
            focusCharacterId={focusCharId}
            onChangeFocus={setFocusCharId}
            onSelectPlanTeam={handleSelectPlanTeam}
            onSelectCharacter={setSelectedChar}
          />
        )}

        {activeTab === 'plan' && (
          <LevelUpRoadmapView
            teams={allTeamsForPlanner}
            selectedTeamId={activePlanTeam?.archetype.id ?? ''}
            onSelectTeamId={setSelectedTeamId}
            plan={levelUpPlan}
            completedStepIds={completedSteps}
            onToggleStep={handleToggleStep}
          />
        )}
      </main>

      <CharacterDrawer
        character={activeSelectedChar}
        inventoryWeapons={playerData.weapons}
        inventoryArtifacts={playerData.artifacts ?? []}
        syncSource={playerData.profile.syncSource}
        onClose={() => setSelectedChar(null)}
        onBuildAround={handleBuildAround}
        onKnowledgeUpdated={handleKnowledgeSynced}
      />

      <SyncModal
        isOpen={isSyncOpen}
        onClose={() => setIsSyncOpen(false)}
        onDataImported={handleDataImported}
        syncSource={playerData.profile.syncSource}
        characterCount={playerData.characters.length}
        detailedCount={playerData.characters.filter((c) => c.detailsSynced).length}
      />

      <LegalModal
        isOpen={isLegalOpen}
        onClose={() => setIsLegalOpen(false)}
        onClearAllData={handleClearAllData}
      />

      <footer className="border-t border-[#d3bc8e]/20 bg-[#1e2230]/80 px-4 py-2 text-center text-[10px] text-[#9ea8bd]">
        Unofficial fan-made tool • Not affiliated with HoYoverse / Cognosphere • All data stored locally
      </footer>
    </div>
  );
}
