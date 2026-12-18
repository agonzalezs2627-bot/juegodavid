import { Plus, Volume2, VolumeX } from 'lucide-react';
import { useState } from 'react';
import { CombatArena } from './components/CombatArena';
import { HistoryView } from './components/HistoryView';
import { LobbyView } from './components/LobbyView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProfileHud } from './components/ProfileHud';
import { ShopView } from './components/ShopView';
import { VillainCreatorModal } from './components/VillainCreatorModal';
import { useGameStore } from './hooks/useGameStore';
import { ActiveTab, VillainTask } from './types';
import { soundEngine } from './utils/sound';

export default function App() {
  const {
    state,
    toggleSound,
    updateSummonerName,
    summonVillain,
    deleteVillain,
    reviveVillain,
    toggleSubtaskOnTask,
    applyAfkPenalty,
    completeMatchVictory,
    completeMatchDefeat,
    createReward,
    deleteReward,
    redeemReward,
    resetProgress,
  } = useGameStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>('lobby');
  const [activeMatchTask, setActiveMatchTask] = useState<VillainTask | null>(null);
  const [isSummonModalOpen, setIsSummonModalOpen] = useState(false);

  const handleStartMatch = (task: VillainTask) => {
    soundEngine.playMatchFound();
    setActiveMatchTask(task);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-slate-100 flex flex-col">
      {/* Top Navigation Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 bg-[#0a0a0f]/95 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3 md:gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => {
              if (!activeMatchTask) setActiveTab('lobby');
            }}
            className="font-display text-xl sm:text-2xl font-bold tracking-wider text-white whitespace-nowrap shrink-0 hover:text-cyan-300 transition-colors"
          >
            RankUp Tasks
          </button>

          {/* Zone 2: Clean single-line navigation links */}
          <nav
            aria-label="Navegación principal"
            className="flex items-center gap-3 sm:gap-7 text-xs sm:text-sm font-medium"
          >
            {(
              [
                { id: 'lobby', label: 'Lobby' },
                { id: 'shop', label: 'Tienda' },
                { id: 'history', label: 'Historial' },
              ] as { id: ActiveTab; label: string }[]
            ).map((navItem) => {
              const isCurrent = !activeMatchTask && activeTab === navItem.id;
              return (
                <button
                  key={navItem.id}
                  type="button"
                  disabled={Boolean(activeMatchTask)}
                  onClick={() => setActiveTab(navItem.id)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    activeMatchTask
                      ? 'text-slate-600 border-transparent cursor-not-allowed'
                      : isCurrent
                        ? 'text-cyan-300 border-cyan-400'
                        : 'text-slate-400 border-transparent hover:text-white'
                  }`}
                >
                  {navItem.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              disabled={Boolean(activeMatchTask)}
              onClick={() => setIsSummonModalOpen(true)}
              className={`inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs sm:text-sm font-bold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                activeMatchTask
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
              }`}
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>
                Invocar<span className="hidden sm:inline"> Villano</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Competitive Profile HUD */}
        <ProfileHud profile={state.profile} onRename={updateSummonerName} />

        {/* Active View */}
        {activeMatchTask ? (
          <CombatArena
            task={activeMatchTask}
            profile={state.profile}
            onToggleSubtask={toggleSubtaskOnTask}
            onAfkPenalty={applyAfkPenalty}
            onVictory={completeMatchVictory}
            onDefeat={completeMatchDefeat}
            onExitArena={() => setActiveMatchTask(null)}
          />
        ) : activeTab === 'lobby' ? (
          <LobbyView
            tasks={state.tasks}
            onStartMatch={handleStartMatch}
            onDeleteTask={deleteVillain}
            onReviveTask={reviveVillain}
            onOpenSummon={() => setIsSummonModalOpen(true)}
          />
        ) : activeTab === 'shop' ? (
          <ShopView
            gold={state.profile.gold}
            rewards={state.rewards}
            redemptions={state.redemptions}
            onCreateReward={createReward}
            onDeleteReward={deleteReward}
            onRedeemReward={redeemReward}
          />
        ) : (
          <HistoryView matches={state.matches} onResetProgress={resetProgress} />
        )}
      </main>

      {/* Clean Minimal Footer with real Sound Toggle */}
      <footer className="border-t border-slate-900 py-4 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-slate-500">
          <span>RankUp Tasks · Progreso guardado en este navegador</span>
          <button
            type="button"
            onClick={toggleSound}
            className="inline-flex items-center gap-1.5 text-slate-400 hover:text-slate-200 transition-colors"
          >
            {state.soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                Sonido activado
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                Sonido silenciado
              </>
            )}
          </button>
        </div>
      </footer>

      {/* Summon Villain Modal */}
      {isSummonModalOpen && (
        <VillainCreatorModal
          onClose={() => setIsSummonModalOpen(false)}
          onCreate={summonVillain}
        />
      )}

      {/* Offline PWA status banner */}
      <OfflineIndicator />
    </div>
  );
}
