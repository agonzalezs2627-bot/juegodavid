import { CheckCircle2, Clock, Flame, Play, RotateCcw, ShieldAlert, Swords, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Difficulty, VillainTask } from '../types';
import { DIFFICULTY_CONFIG, formatEnrageRemaining } from '../utils/ranks';

interface LobbyViewProps {
  tasks: VillainTask[];
  onStartMatch: (task: VillainTask) => void;
  onDeleteTask: (taskId: string) => void;
  onReviveTask: (taskId: string) => void;
  onOpenSummon: () => void;
}

type FilterOption = 'all' | Difficulty;

export function LobbyView({
  tasks,
  onStartMatch,
  onDeleteTask,
  onReviveTask,
  onOpenSummon,
}: LobbyViewProps) {
  const [filter, setFilter] = useState<FilterOption>('all');
  const [showDefeated, setShowDefeated] = useState(false);
  const [brokenPortraits, setBrokenPortraits] = useState<Record<string, boolean>>({});

  const pendingCount = useMemo(
    () => tasks.filter((t) => t.status === 'pending').length,
    [tasks]
  );

  const defeatedCount = useMemo(
    () => tasks.filter((t) => t.status === 'defeated').length,
    [tasks]
  );

  const visibleTasks = useMemo(() => {
    return tasks.filter((task) => {
      if (!showDefeated && task.status === 'defeated') return false;
      if (filter !== 'all' && task.difficulty !== filter) return false;
      return true;
    });
  }, [tasks, filter, showDefeated]);

  return (
    <section aria-label="Lobby de Villanos" className="space-y-5">
      {/* Toolbar: Filter controls & status toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#0f141f] border border-slate-800/90 rounded-lg w-fit">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'minion', label: 'Minion' },
              { id: 'elite', label: 'Élite' },
              { id: 'raid_boss', label: 'Raid Boss' },
            ] as { id: FilterOption; label: string }[]
          ).map((tab) => {
            const active = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-400">
          <span className="font-mono-tabular">
            {pendingCount} activos · {defeatedCount} derrotados
          </span>
          <button
            type="button"
            onClick={() => setShowDefeated((v) => !v)}
            className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              showDefeated
                ? 'bg-slate-800 text-white border-slate-700'
                : 'bg-transparent text-slate-400 border-slate-800 hover:text-slate-200'
            }`}
          >
            {showDefeated ? 'Ocultar derrotados' : 'Ver derrotados'}
          </button>
        </div>
      </div>

      {/* Empty State */}
      {visibleTasks.length === 0 ? (
        <div className="bg-[#0f141f] border border-slate-800/90 rounded-xl p-10 text-center space-y-3">
          <Swords className="w-10 h-10 text-cyan-400/70 mx-auto" />
          <h3 className="font-display text-2xl font-bold text-white">
            {pendingCount === 0
              ? 'Arena despejada — No quedan villanos activos'
              : 'Sin villanos en esta categoría'}
          </h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            {pendingCount === 0
              ? 'Invoca una nueva tarea pendiente para iniciar otra partida clasificatoria y seguir sumando LP.'
              : 'Prueba con otro filtro de dificultad o invoca un nuevo villano.'}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onOpenSummon}
              className="px-5 py-2.5 text-sm font-semibold bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg transition-colors"
            >
              Invocar Villano
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visibleTasks.map((task) => {
            const cfg = DIFFICULTY_CONFIG[task.difficulty];
            const enrage = formatEnrageRemaining(task.enrageDate);
            const isDefeated = task.status === 'defeated';
            const completedSubs = task.subtasks.filter((s) => s.completed).length;
            const portraitBroken = brokenPortraits[task.id];

            return (
              <article
                key={task.id}
                className={`bg-[#0f141f] border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isDefeated
                    ? 'border-slate-800/60 opacity-75'
                    : 'border-slate-800/90 hover:border-cyan-500/40'
                }`}
              >
                <div className="space-y-4">
                  {/* Header: Portrait + Title + Delete */}
                  <div className="flex items-start gap-3.5">
                    <div className="w-16 h-16 rounded-lg overflow-hidden border border-slate-700/80 bg-slate-950 shrink-0">
                      {!portraitBroken ? (
                        <img
                          src={cfg.portraitSrc}
                          alt={`Villano ${cfg.label}`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenPortraits((prev) => ({ ...prev, [task.id]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-900 text-rose-400">
                          <Swords className="w-7 h-7" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="text-xs font-medium text-slate-400 flex items-center gap-1.5 truncate">
                          <span className={`font-semibold ${cfg.accentText}`}>{cfg.label}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{task.durationMinutes} min</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{cfg.maxHp} HP</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteTask(task.id)}
                          aria-label={`Eliminar ${task.title}`}
                          className="p-1 text-slate-500 hover:text-rose-400 transition-colors rounded shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <h3 className="mt-1 text-base font-semibold text-white leading-snug line-clamp-2">
                        {task.title}
                      </h3>
                    </div>
                  </div>

                  {/* HP Bar Preview */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        {isDefeated ? 'Villano derrotado' : 'Vida del villano'}
                      </span>
                      <span className="font-mono-tabular text-slate-300">
                        {isDefeated ? `0 / ${cfg.maxHp} HP` : `${cfg.maxHp} / ${cfg.maxHp} HP`}
                      </span>
                    </div>
                    <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isDefeated
                            ? 'bg-slate-700 w-0'
                            : `bg-gradient-to-r ${cfg.accentBar} w-full`
                        }`}
                      />
                    </div>
                  </div>

                  {/* Clean Metadata Lines (Zero Pill Clutter) */}
                  <div className="space-y-1.5 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      {enrage.isOverdue ? (
                        <ShieldAlert className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                      <span className={enrage.isUrgent ? 'text-rose-300 font-medium' : ''}>
                        {enrage.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Flame className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>
                        {task.subtasks.length > 0
                          ? `${completedSubs}/${task.subtasks.length} puntos débiles (Ataques críticos)`
                          : 'Sin subtareas · Victoria por enfoque completo'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer: Rewards & Matchmaking CTA */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
                  <div className="text-xs font-mono-tabular">
                    <span className="text-cyan-300 font-semibold">+{cfg.lpReward} LP</span>
                    <span className="text-slate-600 mx-1.5" aria-hidden="true">
                      /
                    </span>
                    <span className="text-amber-300 font-semibold">+{cfg.goldReward} Oro</span>
                  </div>

                  {isDefeated ? (
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Victoria
                      </span>
                      <button
                        type="button"
                        onClick={() => onReviveTask(task.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Revancha
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onStartMatch(task)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      Buscar Partida
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
