import { useCallback, useEffect, useState } from 'react';
import { INITIAL_GAME_STATE } from '../data/seed';
import {
  Difficulty,
  GameStateData,
  MatchHistoryRecord,
  RankTransition,
  ShopReward,
  Subtask,
  VillainTask,
} from '../types';
import { applyLpDelta, DIFFICULTY_CONFIG } from '../utils/ranks';
import { soundEngine } from '../utils/sound';

const STORAGE_KEY = 'rankup_tasks_state_v1';

function loadInitialState(): GameStateData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_GAME_STATE;
    const parsed = JSON.parse(raw) as Partial<GameStateData>;
    if (!parsed.profile || !Array.isArray(parsed.tasks)) {
      return INITIAL_GAME_STATE;
    }
    return {
      profile: { ...INITIAL_GAME_STATE.profile, ...parsed.profile },
      tasks: parsed.tasks,
      rewards: Array.isArray(parsed.rewards) ? parsed.rewards : INITIAL_GAME_STATE.rewards,
      redemptions: Array.isArray(parsed.redemptions) ? parsed.redemptions : [],
      matches: Array.isArray(parsed.matches) ? parsed.matches : [],
      soundEnabled: parsed.soundEnabled ?? true,
    };
  } catch {
    return INITIAL_GAME_STATE;
  }
}

export function useGameStore() {
  const [state, setState] = useState<GameStateData>(loadInitialState);

  useEffect(() => {
    soundEngine.setEnabled(state.soundEnabled);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors cleanly
    }
  }, [state]);

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const updateSummonerName = useCallback((name: string) => {
    const clean = name.trim().slice(0, 20);
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, summonerName: clean },
    }));
  }, []);

  const summonVillain = useCallback(
    (input: {
      title: string;
      difficulty: Difficulty;
      durationMinutes: number;
      enrageDate: string;
      subtaskTitles: string[];
    }) => {
      const subtasks: Subtask[] = input.subtaskTitles
        .map((t) => t.trim())
        .filter(Boolean)
        .map((title, idx) => ({
          id: `sub-${Date.now()}-${idx}`,
          title,
          completed: false,
        }));

      const newTask: VillainTask = {
        id: `villain-${Date.now()}`,
        title: input.title.trim(),
        difficulty: input.difficulty,
        durationMinutes: Math.max(1, Math.min(180, input.durationMinutes)),
        enrageDate: input.enrageDate,
        subtasks,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        tasks: [newTask, ...prev.tasks],
      }));
    },
    []
  );

  const deleteVillain = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  }, []);

  const reviveVillain = useCallback((taskId: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: 'pending',
              defeatedAt: undefined,
              subtasks: task.subtasks.map((s) => ({ ...s, completed: false })),
            }
          : task
      ),
    }));
  }, []);

  const toggleSubtaskOnTask = useCallback((taskId: string, subtaskId: string, completed: boolean) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((task) => {
        if (task.id !== taskId) return task;
        return {
          ...task,
          subtasks: task.subtasks.map((sub) =>
            sub.id === subtaskId ? { ...sub, completed } : sub
          ),
        };
      }),
    }));
  }, []);

  const applyAfkPenalty = useCallback(
    (difficulty: Difficulty): { lpLost: number; transition: RankTransition } => {
      const cfg = DIFFICULTY_CONFIG[difficulty];
      const { nextRank, nextLp, transition } = applyLpDelta(state.profile, -cfg.afkLpPenalty);

      setState((prev) => {
        const res = applyLpDelta(prev.profile, -cfg.afkLpPenalty);
        return {
          ...prev,
          profile: {
            ...prev.profile,
            rank: res.nextRank,
            lp: res.nextLp,
          },
        };
      });

      return { lpLost: cfg.afkLpPenalty, transition: { ...transition, newRank: nextRank, previousRank: state.profile.rank } };
    },
    [state.profile]
  );

  const completeMatchVictory = useCallback(
    (params: {
      taskId: string;
      critsLanded: number;
      afkCount: number;
      elapsedSeconds: number;
    }): { lpDelta: number; goldEarned: number; transition: RankTransition } => {
      const task = state.tasks.find((t) => t.id === params.taskId);
      if (!task) {
        return {
          lpDelta: 0,
          goldEarned: 0,
          transition: {
            previousRank: state.profile.rank,
            newRank: state.profile.rank,
            direction: 'same',
          },
        };
      }

      const cfg = DIFFICULTY_CONFIG[task.difficulty];
      const streakBonus = Math.min(10, state.profile.winStreak * 2);
      const lpGain = cfg.lpReward + streakBonus;
      const goldGain = cfg.goldReward + params.critsLanded * 5;
      const previewTransition = applyLpDelta(state.profile, lpGain).transition;

      setState((prev) => {
        const currentTask = prev.tasks.find((t) => t.id === params.taskId);
        if (!currentTask) return prev;
        const { nextRank, nextLp } = applyLpDelta(prev.profile, lpGain);
        const nextStreak = prev.profile.winStreak + 1;

        const matchRecord: MatchHistoryRecord = {
          id: `match-${Date.now()}`,
          taskTitle: currentTask.title,
          difficulty: currentTask.difficulty,
          result: 'victory',
          lpDelta: lpGain,
          goldEarned: goldGain,
          afkCount: params.afkCount,
          critsLanded: params.critsLanded,
          durationSeconds: params.elapsedSeconds,
          playedAt: new Date().toISOString(),
        };

        return {
          ...prev,
          profile: {
            ...prev.profile,
            rank: nextRank,
            lp: nextLp,
            gold: prev.profile.gold + goldGain,
            winStreak: nextStreak,
            bestStreak: Math.max(prev.profile.bestStreak, nextStreak),
            wins: prev.profile.wins + 1,
          },
          tasks: prev.tasks.map((t) =>
            t.id === currentTask.id
              ? {
                  ...t,
                  status: 'defeated',
                  defeatedAt: new Date().toISOString(),
                  subtasks: t.subtasks.map((s) => ({ ...s, completed: true })),
                }
              : t
          ),
          matches: [matchRecord, ...prev.matches],
        };
      });

      return {
        lpDelta: lpGain,
        goldEarned: goldGain,
        transition: previewTransition,
      };
    },
    [state.profile, state.tasks]
  );

  const completeMatchDefeat = useCallback(
    (params: {
      taskId: string;
      reason: 'surrender' | 'afk_defeat';
      critsLanded: number;
      afkCount: number;
      elapsedSeconds: number;
    }): { lpDelta: number; transition: RankTransition } => {
      const task = state.tasks.find((t) => t.id === params.taskId);
      if (!task) {
        return {
          lpDelta: 0,
          transition: {
            previousRank: state.profile.rank,
            newRank: state.profile.rank,
            direction: 'same',
          },
        };
      }

      const cfg = DIFFICULTY_CONFIG[task.difficulty];
      const penalty = -cfg.surrenderLpPenalty;
      const previewTransition = applyLpDelta(state.profile, penalty).transition;

      setState((prev) => {
        const currentTask = prev.tasks.find((t) => t.id === params.taskId);
        if (!currentTask) return prev;
        const { nextRank, nextLp } = applyLpDelta(prev.profile, penalty);

        const matchRecord: MatchHistoryRecord = {
          id: `match-${Date.now()}`,
          taskTitle: currentTask.title,
          difficulty: currentTask.difficulty,
          result: params.reason,
          lpDelta: penalty,
          goldEarned: 0,
          afkCount: params.afkCount,
          critsLanded: params.critsLanded,
          durationSeconds: params.elapsedSeconds,
          playedAt: new Date().toISOString(),
        };

        return {
          ...prev,
          profile: {
            ...prev.profile,
            rank: nextRank,
            lp: nextLp,
            winStreak: 0,
            losses: prev.profile.losses + 1,
          },
          matches: [matchRecord, ...prev.matches],
        };
      });

      return {
        lpDelta: penalty,
        transition: previewTransition,
      };
    },
    [state.profile, state.tasks]
  );

  const createReward = useCallback(
    (input: { title: string; description: string; cost: number; category: ShopReward['category'] }) => {
      const reward: ShopReward = {
        id: `reward-${Date.now()}`,
        title: input.title.trim(),
        description: input.description.trim() || 'Vale personalizado sin culpa.',
        cost: Math.max(10, Math.round(input.cost)),
        category: input.category,
      };
      setState((prev) => ({
        ...prev,
        rewards: [reward, ...prev.rewards],
      }));
    },
    []
  );

  const deleteReward = useCallback((rewardId: string) => {
    setState((prev) => ({
      ...prev,
      rewards: prev.rewards.filter((r) => r.id !== rewardId),
    }));
  }, []);

  const redeemReward = useCallback(
    (rewardId: string): boolean => {
      const reward = state.rewards.find((r) => r.id === rewardId);
      if (!reward || state.profile.gold < reward.cost) {
        return false;
      }

      setState((prev) => {
        const target = prev.rewards.find((r) => r.id === rewardId);
        if (!target || prev.profile.gold < target.cost) return prev;
        return {
          ...prev,
          profile: {
            ...prev.profile,
            gold: prev.profile.gold - target.cost,
          },
          redemptions: [
            {
              id: `red-${Date.now()}`,
              rewardTitle: target.title,
              cost: target.cost,
              redeemedAt: new Date().toISOString(),
            },
            ...prev.redemptions,
          ],
        };
      });

      return true;
    },
    [state.profile.gold, state.rewards]
  );

  const resetProgress = useCallback(() => {
    setState(INITIAL_GAME_STATE);
  }, []);

  return {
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
  };
}
