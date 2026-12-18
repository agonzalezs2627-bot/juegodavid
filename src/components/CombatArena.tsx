import {
  AlertTriangle,
  Award,
  Check,
  Coins,
  Flag,
  Heart,
  ShieldAlert,
  Swords,
  Zap,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PlayerProfile, RankTransition, Subtask, VillainTask } from '../types';
import {
  DIFFICULTY_CONFIG,
  formatDurationClock,
  PLAYER_AVATAR_SRC,
  RANK_CONFIG,
} from '../utils/ranks';
import { soundEngine } from '../utils/sound';
import { RankEmblem } from './RankEmblem';

interface CombatArenaProps {
  task: VillainTask;
  profile: PlayerProfile;
  onToggleSubtask: (taskId: string, subtaskId: string, completed: boolean) => void;
  onAfkPenalty: (difficulty: VillainTask['difficulty']) => {
    lpLost: number;
    transition: RankTransition;
  };
  onVictory: (params: {
    taskId: string;
    critsLanded: number;
    afkCount: number;
    elapsedSeconds: number;
  }) => { lpDelta: number; goldEarned: number; transition: RankTransition };
  onDefeat: (params: {
    taskId: string;
    reason: 'surrender' | 'afk_defeat';
    critsLanded: number;
    afkCount: number;
    elapsedSeconds: number;
  }) => { lpDelta: number; transition: RankTransition };
  onExitArena: () => void;
}

type MatchPhase = 'fighting' | 'victory' | 'defeat';

interface FloatingCrit {
  id: number;
  damage: number;
}

export function CombatArena({
  task,
  profile,
  onToggleSubtask,
  onAfkPenalty,
  onVictory,
  onDefeat,
  onExitArena,
}: CombatArenaProps) {
  const cfg = DIFFICULTY_CONFIG[task.difficulty];
  const totalSeconds = Math.max(60, task.durationMinutes * 60);

  const [phase, setPhase] = useState<MatchPhase>('fighting');
  const [secondsLeft, setSecondsLeft] = useState<number>(totalSeconds);
  const [playerHp, setPlayerHp] = useState<number>(100);
  const [subtasks, setSubtasks] = useState<Subtask[]>(task.subtasks);
  const [critsLanded, setCritsLanded] = useState<number>(0);
  const [afkCount, setAfkCount] = useState<number>(0);
  const [afkBanner, setAfkBanner] = useState<{ lpLost: number; hpLost: number } | null>(null);
  const [confirmSurrender, setConfirmSurrender] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [floatingCrits, setFloatingCrits] = useState<FloatingCrit[]>([]);
  const [avatarError, setAvatarError] = useState(false);
  const [villainImgError, setVillainImgError] = useState(false);
  const [matchResult, setMatchResult] = useState<{
    outcome: 'victory' | 'surrender' | 'afk_defeat';
    lpDelta: number;
    goldEarned: number;
    transition: RankTransition;
  } | null>(null);

  const endTimeRef = useRef<number>(Date.now() + totalSeconds * 1000);
  const phaseRef = useRef<MatchPhase>('fighting');
  const playerHpRef = useRef<number>(100);
  const critsRef = useRef<number>(0);
  const afkCountRef = useRef<number>(0);
  const wasHiddenRef = useRef<boolean>(false);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    playerHpRef.current = playerHp;
  }, [playerHp]);

  useEffect(() => {
    critsRef.current = critsLanded;
  }, [critsLanded]);

  useEffect(() => {
    afkCountRef.current = afkCount;
  }, [afkCount]);

  // Compute Villain HP dynamically from both Focus Timer progress and Subtask Critical Hits
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  const villainHp = useMemo(() => {
    if (phase === 'victory') return 0;
    const totalSubs = subtasks.length;
    const completedSubs = subtasks.filter((s) => s.completed).length;

    if (totalSubs === 0) {
      const timeDamage = Math.floor((elapsedSeconds / totalSeconds) * cfg.maxHp);
      return Math.max(1, cfg.maxHp - timeDamage);
    }

    const critPool = Math.round(cfg.maxHp * 0.65);
    const timePool = cfg.maxHp - critPool;
    const critDamage = Math.round((completedSubs / totalSubs) * critPool);
    const timeDamage = Math.floor((elapsedSeconds / totalSeconds) * timePool);

    return Math.max(1, cfg.maxHp - critDamage - timeDamage);
  }, [phase, subtasks, elapsedSeconds, totalSeconds, cfg.maxHp]);

  const villainHpPercent = Math.max(0, Math.min(100, (villainHp / cfg.maxHp) * 100));
  const timerPercent = Math.max(0, Math.min(100, (elapsedSeconds / totalSeconds) * 100));

  const triggerVictory = useCallback(() => {
    if (phaseRef.current !== 'fighting') return;
    phaseRef.current = 'victory';
    setPhase('victory');
    soundEngine.playVictory();
    const res = onVictory({
      taskId: task.id,
      critsLanded: critsRef.current,
      afkCount: afkCountRef.current,
      elapsedSeconds: totalSeconds,
    });
    setMatchResult({
      outcome: 'victory',
      lpDelta: res.lpDelta,
      goldEarned: res.goldEarned,
      transition: res.transition,
    });
  }, [onVictory, task.id, totalSeconds]);

  const triggerDefeat = useCallback(
    (reason: 'surrender' | 'afk_defeat') => {
      if (phaseRef.current !== 'fighting') return;
      phaseRef.current = 'defeat';
      setPhase('defeat');
      soundEngine.playDefeat();
      const currentElapsed = Math.max(
        1,
        totalSeconds - Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000))
      );
      const res = onDefeat({
        taskId: task.id,
        reason,
        critsLanded: critsRef.current,
        afkCount: afkCountRef.current,
        elapsedSeconds: currentElapsed,
      });
      setMatchResult({
        outcome: reason,
        lpDelta: res.lpDelta,
        goldEarned: 0,
        transition: res.transition,
      });
    },
    [onDefeat, task.id, totalSeconds]
  );

  // Main real-time Pomodoro countdown loop
  useEffect(() => {
    if (phase !== 'fighting') return;
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((endTimeRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);
      if (remaining <= 0) {
        window.clearInterval(interval);
        triggerVictory();
      }
    }, 250);
    return () => window.clearInterval(interval);
  }, [phase, triggerVictory]);

  // Anti-AFK mechanic via Page Visibility API
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (phaseRef.current !== 'fighting') return;

      if (document.hidden) {
        wasHiddenRef.current = true;
      } else if (wasHiddenRef.current) {
        wasHiddenRef.current = false;
        soundEngine.playAfkWarning();

        const hpLoss = cfg.afkPlayerHpDamage;
        const nextHp = Math.max(0, playerHpRef.current - hpLoss);
        playerHpRef.current = nextHp;
        setPlayerHp(nextHp);
        setAfkCount((prev) => prev + 1);
        afkCountRef.current += 1;

        const penaltyRes = onAfkPenalty(task.difficulty);
        setAfkBanner({ lpLost: penaltyRes.lpLost, hpLost: hpLoss });

        if (nextHp <= 0) {
          triggerDefeat('afk_defeat');
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [cfg.afkPlayerHpDamage, onAfkPenalty, task.difficulty, triggerDefeat]);

  const handleCritAttack = (subtaskId: string) => {
    if (phase !== 'fighting') return;
    const target = subtasks.find((s) => s.id === subtaskId);
    if (!target || target.completed) return;

    const critPool = Math.round(cfg.maxHp * 0.65);
    const dmg = Math.max(10, Math.round(critPool / Math.max(1, subtasks.length)));

    setSubtasks((prev) =>
      prev.map((s) => (s.id === subtaskId ? { ...s, completed: true } : s))
    );
    onToggleSubtask(task.id, subtaskId, true);

    setCritsLanded((c) => c + 1);
    soundEngine.playCrit();

    setIsShaking(true);
    window.setTimeout(() => setIsShaking(false), 300);

    const critId = Date.now() + Math.random();
    setFloatingCrits((prev) => [...prev, { id: critId, damage: dmg }]);
    window.setTimeout(() => {
      setFloatingCrits((prev) => prev.filter((item) => item.id !== critId));
    }, 950);
  };

  const rankCfg = RANK_CONFIG[profile.rank];

  return (
    <section
      aria-label="Arena de Combate"
      className="space-y-5"
    >
      {/* Anti-AFK Warning Banner */}
      {afkBanner && phase === 'fighting' && (
        <div
          role="alert"
          className="bg-rose-950/90 border border-rose-500/70 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-display text-lg font-bold text-rose-200 tracking-wide">
                ¡Penalización por AFK!
              </div>
              <p className="text-xs sm:text-sm text-rose-300">
                Saliste de la pestaña durante la partida clasificatoria. Has perdido{' '}
                <span className="font-mono-tabular font-bold text-white">
                  -{afkBanner.lpLost} LP
                </span>{' '}
                y{' '}
                <span className="font-mono-tabular font-bold text-white">
                  -{afkBanner.hpLost} HP
                </span>
                . Si tu vida llega a 0 perderás la partida.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAfkBanner(null)}
            className="px-3.5 py-1.5 text-xs font-semibold bg-rose-500/20 hover:bg-rose-500/30 text-rose-100 border border-rose-400/50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Volver al enfoque
          </button>
        </div>
      )}

      {/* Main Combat Stage */}
      <div className="bg-[#0f141f] border border-slate-800 rounded-xl p-5 sm:p-7">
        {/* Top Match Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-800/80">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Swords className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold text-white">Partida Clasificatoria</span>
            <span aria-hidden="true">·</span>
            <span className={cfg.accentText}>{cfg.label}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">Anti-AFK activo</span>
          </div>

          {phase === 'fighting' && (
            <div className="flex items-center gap-2">
              {confirmSurrender ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => triggerDefeat('surrender')}
                    className="px-3.5 py-1.5 text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
                  >
                    Confirmar rendición (-{cfg.surrenderLpPenalty} LP)
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmSurrender(false)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white bg-slate-800 rounded-lg transition-colors"
                  >
                    Seguir luchando
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmSurrender(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-rose-300 hover:text-rose-200 bg-rose-950/50 hover:bg-rose-950 border border-rose-800/70 rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  <Flag className="w-3.5 h-3.5" />
                  Rendirse
                </button>
              )}
            </div>
          )}
        </div>

        {/* VS Arena Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center py-6">
          {/* Left: Player Card */}
          <div className="lg:col-span-4 bg-slate-950/60 border border-cyan-500/30 rounded-xl p-4 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-cyan-400/50 bg-slate-900 shrink-0">
                {!avatarError ? (
                  <img
                    src={PLAYER_AVATAR_SRC}
                    alt={profile.summonerName}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-cyan-300 font-display text-2xl font-bold">
                    {profile.summonerName.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs text-cyan-300 font-semibold">Jugador</div>
                <div className="font-display text-2xl font-bold text-white truncate">
                  {profile.summonerName}
                </div>
                <div className={`text-xs font-medium ${rankCfg.textColor}`}>
                  {profile.rank} · {profile.lp} LP
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-slate-300">
                  <Heart className="w-3.5 h-3.5 text-cyan-400" />
                  Concentración (HP)
                </span>
                <span className="font-mono-tabular font-bold text-cyan-300">
                  {playerHp} / 100 HP
                </span>
              </div>
              <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-teal-300 transition-all duration-300"
                  style={{ width: `${playerHp}%` }}
                />
              </div>
            </div>
          </div>

          {/* Center: Pomodoro Match Clock */}
          <div className="lg:col-span-4 text-center space-y-3 py-2">
            <div className="text-xs font-semibold text-slate-400 tracking-wide">
              Temporizador de Enfoque
            </div>
            <div className="font-mono-tabular text-5xl sm:text-6xl font-bold text-white tracking-tight">
              {formatDurationClock(secondsLeft)}
            </div>
            <div className="max-w-xs mx-auto space-y-1.5">
              <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-amber-400 transition-all duration-300"
                  style={{ width: `${timerPercent}%` }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-slate-400 font-mono-tabular">
                <span>Progreso {Math.round(timerPercent)}%</span>
                <span>AFK: {afkCount}</span>
              </div>
            </div>
          </div>

          {/* Right: Villain Card */}
          <div
            className={`lg:col-span-4 relative bg-slate-950/60 border border-rose-500/40 rounded-xl p-4 space-y-4 ${
              isShaking ? 'animate-hit-shake' : ''
            }`}
          >
            {/* Floating Critical Damage Numbers */}
            <div className="pointer-events-none absolute -top-3 right-6 flex flex-col items-end">
              {floatingCrits.map((fc) => (
                <span
                  key={fc.id}
                  className="animate-float-damage font-display text-2xl font-bold text-amber-300 drop-shadow"
                >
                  -{fc.damage} CRÍTICO
                </span>
              ))}
            </div>

            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-xl overflow-hidden border border-rose-500/50 bg-slate-900 shrink-0">
                {!villainImgError ? (
                  <img
                    src={cfg.portraitSrc}
                    alt={task.title}
                    referrerPolicy="no-referrer"
                    onError={() => setVillainImgError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-rose-400">
                    <ShieldAlert className="w-7 h-7" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className={`text-xs font-semibold ${cfg.accentText}`}>{cfg.label}</div>
                <div className="font-display text-xl font-bold text-white leading-tight line-clamp-2">
                  {task.title}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Vida del Villano</span>
                <span className="font-mono-tabular font-bold text-rose-300">
                  {villainHp} / {cfg.maxHp} HP
                </span>
              </div>
              <div className="h-3 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${cfg.accentBar} transition-all duration-300`}
                  style={{ width: `${villainHpPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Critical Strikes (Subtasks) OR Match Result */}
        {phase === 'fighting' ? (
          <div className="pt-5 border-t border-slate-800/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <h3 className="font-display text-xl font-bold text-white">
                  Puntos Débiles — Lanza Ataques Críticos
                </h3>
              </div>
              <span className="text-xs text-slate-400 font-mono-tabular">
                {critsLanded} críticos conectados (+5 Oro extra c/u)
              </span>
            </div>

            {subtasks.length === 0 ? (
              <p className="text-sm text-slate-400 bg-slate-950/50 border border-slate-800/70 rounded-lg p-4">
                Este villano no tiene puntos débiles configurados. Mantén el enfoque en esta pestaña hasta que el temporizador llegue a 00:00 para derrotarlo.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {subtasks.map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    disabled={sub.completed}
                    onClick={() => handleCritAttack(sub.id)}
                    className={`flex items-center justify-between gap-3 p-3.5 rounded-lg border text-left transition-colors ${
                      sub.completed
                        ? 'bg-emerald-950/30 border-emerald-700/40 text-slate-400 cursor-default'
                        : 'bg-slate-950/70 border-slate-800 hover:border-amber-400/60 hover:bg-slate-900 text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 border ${
                          sub.completed
                            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                            : 'bg-amber-500/10 border-amber-500/40 text-amber-300'
                        }`}
                      >
                        {sub.completed ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : (
                          <Zap className="w-3.5 h-3.5" />
                        )}
                      </span>
                      <span className={`text-sm truncate ${sub.completed ? 'line-through' : 'font-medium'}`}>
                        {sub.title}
                      </span>
                    </div>

                    <span
                      className={`text-xs font-semibold whitespace-nowrap shrink-0 ${
                        sub.completed ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {sub.completed ? 'Impactado' : 'Ataque Crítico'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : matchResult ? (
          <div className="pt-6 border-t border-slate-800/80">
            <div
              className={`rounded-xl border p-6 text-center space-y-4 ${
                matchResult.outcome === 'victory'
                  ? 'bg-cyan-950/25 border-cyan-500/50'
                  : 'bg-rose-950/25 border-rose-500/50'
              }`}
            >
              <div className="flex justify-center">
                <RankEmblem rank={matchResult.transition.newRank} size="lg" />
              </div>

              <div>
                <h3
                  className={`font-display text-4xl font-bold tracking-wide ${
                    matchResult.outcome === 'victory' ? 'text-cyan-300' : 'text-rose-400'
                  }`}
                >
                  {matchResult.outcome === 'victory'
                    ? '¡VICTORIA CLASIFICATORIA!'
                    : matchResult.outcome === 'afk_defeat'
                      ? 'DERROTA POR AFK'
                      : 'RENDICIÓN'}
                </h3>
                <p className="text-sm text-slate-300 mt-1">
                  {matchResult.outcome === 'victory'
                    ? `Has derrotado a "${task.title}" con enfoque total.`
                    : matchResult.outcome === 'afk_defeat'
                      ? 'Demasiadas salidas de pestaña agotaron tu barra de concentración.'
                      : 'Te retiraste antes de completar el bloque de enfoque.'}
                </p>
              </div>

              {matchResult.transition.direction !== 'same' && (
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-slate-900 border border-amber-400/50 text-sm font-semibold text-amber-300">
                  <Award className="w-4 h-4" />
                  {matchResult.transition.direction === 'promoted'
                    ? `Ascenso de rango: ${matchResult.transition.previousRank} → ${matchResult.transition.newRank}`
                    : `Descenso de rango: ${matchResult.transition.previousRank} → ${matchResult.transition.newRank}`}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-mono-tabular">
                <div>
                  <span className="text-slate-400 mr-1.5">LP:</span>
                  <span
                    className={`font-bold ${
                      matchResult.lpDelta >= 0 ? 'text-cyan-300' : 'text-rose-400'
                    }`}
                  >
                    {matchResult.lpDelta >= 0 ? `+${matchResult.lpDelta}` : matchResult.lpDelta} LP
                  </span>
                </div>
                <div className="flex items-center gap-1">
                  <Coins className="w-4 h-4 text-amber-400" />
                  <span className="font-bold text-amber-300">+{matchResult.goldEarned} Oro</span>
                </div>
                <div>
                  <span className="text-slate-400 mr-1.5">Críticos:</span>
                  <span className="font-bold text-white">{critsLanded}</span>
                </div>
                <div>
                  <span className="text-slate-400 mr-1.5">Alertas AFK:</span>
                  <span className="font-bold text-white">{afkCount}</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={onExitArena}
                  className="px-6 py-2.5 text-sm font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-lg transition-colors"
                >
                  Volver al Lobby
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
