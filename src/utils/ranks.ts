import { Difficulty, PlayerProfile, RankTier, RankTransition } from '../types';

export const RANK_ORDER: RankTier[] = [
  'Hierro',
  'Bronce',
  'Plata',
  'Oro',
  'Platino',
  'Diamante',
  'Challenger',
];

export interface RankVisualConfig {
  name: RankTier;
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
  borderColor: string;
  barGradient: string;
}

export const RANK_CONFIG: Record<RankTier, RankVisualConfig> = {
  Hierro: {
    name: 'Hierro',
    primaryColor: '#71717a',
    secondaryColor: '#3f3f46',
    textColor: 'text-zinc-300',
    borderColor: 'border-zinc-600/60',
    barGradient: 'from-zinc-500 to-zinc-300',
  },
  Bronce: {
    name: 'Bronce',
    primaryColor: '#d97706',
    secondaryColor: '#78350f',
    textColor: 'text-amber-400',
    borderColor: 'border-amber-700/60',
    barGradient: 'from-amber-700 to-amber-500',
  },
  Plata: {
    name: 'Plata',
    primaryColor: '#94a3b8',
    secondaryColor: '#475569',
    textColor: 'text-slate-200',
    borderColor: 'border-slate-500/60',
    barGradient: 'from-slate-400 to-slate-200',
  },
  Oro: {
    name: 'Oro',
    primaryColor: '#f59e0b',
    secondaryColor: '#b45309',
    textColor: 'text-amber-300',
    borderColor: 'border-amber-500/60',
    barGradient: 'from-amber-500 to-yellow-300',
  },
  Platino: {
    name: 'Platino',
    primaryColor: '#06b6d4',
    secondaryColor: '#0e7490',
    textColor: 'text-cyan-300',
    borderColor: 'border-cyan-500/60',
    barGradient: 'from-cyan-500 to-teal-300',
  },
  Diamante: {
    name: 'Diamante',
    primaryColor: '#38bdf8',
    secondaryColor: '#1d4ed8',
    textColor: 'text-sky-300',
    borderColor: 'border-sky-400/70',
    barGradient: 'from-blue-500 to-cyan-300',
  },
  Challenger: {
    name: 'Challenger',
    primaryColor: '#fbbf24',
    secondaryColor: '#e11d48',
    textColor: 'text-amber-300',
    borderColor: 'border-amber-400/80',
    barGradient: 'from-rose-500 via-amber-400 to-cyan-300',
  },
};

export interface DifficultyConfig {
  id: Difficulty;
  label: string;
  defaultMinutes: number;
  maxHp: number;
  lpReward: number;
  goldReward: number;
  surrenderLpPenalty: number;
  afkLpPenalty: number;
  afkPlayerHpDamage: number;
  portraitSrc: string;
  accentText: string;
  accentBar: string;
}

export const DIFFICULTY_CONFIG: Record<Difficulty, DifficultyConfig> = {
  minion: {
    id: 'minion',
    label: 'Minion',
    defaultMinutes: 15,
    maxHp: 100,
    lpReward: 18,
    goldReward: 40,
    surrenderLpPenalty: 10,
    afkLpPenalty: 4,
    afkPlayerHpDamage: 15,
    portraitSrc: '/src/assets/images/villain_minion_1797594361072.jpg',
    accentText: 'text-amber-300',
    accentBar: 'from-amber-500 to-orange-400',
  },
  elite: {
    id: 'elite',
    label: 'Élite',
    defaultMinutes: 45,
    maxHp: 250,
    lpReward: 32,
    goldReward: 95,
    surrenderLpPenalty: 18,
    afkLpPenalty: 6,
    afkPlayerHpDamage: 20,
    portraitSrc: '/src/assets/images/villain_elite_1797594361904.jpg',
    accentText: 'text-cyan-300',
    accentBar: 'from-rose-500 to-amber-500',
  },
  raid_boss: {
    id: 'raid_boss',
    label: 'Raid Boss',
    defaultMinutes: 60,
    maxHp: 500,
    lpReward: 55,
    goldReward: 180,
    surrenderLpPenalty: 25,
    afkLpPenalty: 10,
    afkPlayerHpDamage: 25,
    portraitSrc: '/src/assets/images/villain_raid_boss_1797594361449.jpg',
    accentText: 'text-rose-400',
    accentBar: 'from-rose-600 to-red-400',
  },
};

export const PLAYER_AVATAR_SRC = '/src/assets/images/player_avatar_cyber_1797594361259.jpg';

export function applyLpDelta(
  profile: PlayerProfile,
  delta: number
): { nextRank: RankTier; nextLp: number; transition: RankTransition } {
  const currentIdx = RANK_ORDER.indexOf(profile.rank);
  let idx = currentIdx;
  let lp = profile.lp + delta;

  if (lp >= 100) {
    if (idx < RANK_ORDER.length - 1) {
      idx += 1;
      lp = lp - 100;
    }
  } else if (lp < 0) {
    if (idx > 0) {
      idx -= 1;
      lp = Math.max(0, 100 + lp);
    } else {
      lp = 0;
    }
  }

  const nextRank = RANK_ORDER[idx];
  const direction: RankTransition['direction'] =
    idx > currentIdx ? 'promoted' : idx < currentIdx ? 'demoted' : 'same';

  return {
    nextRank,
    nextLp: lp,
    transition: {
      previousRank: profile.rank,
      newRank: nextRank,
      direction,
    },
  };
}

export function getWinrate(wins: number, losses: number): number {
  const total = wins + losses;
  if (total === 0) return 0;
  return Math.round((wins / total) * 100);
}

export function formatEnrageRemaining(dateStr: string): {
  label: string;
  isUrgent: boolean;
  isOverdue: boolean;
} {
  if (!dateStr) {
    return { label: 'Sin límite', isUrgent: false, isOverdue: false };
  }
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const [y, m, d] = dateStr.split('-').map(Number);
  const targetStart = new Date(y, (m || 1) - 1, d || 1).getTime();
  const diffDays = Math.round((targetStart - todayStart) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return {
      label: `Enrage activo (${Math.abs(diffDays)}d de retraso)`,
      isUrgent: true,
      isOverdue: true,
    };
  }
  if (diffDays === 0) {
    return { label: 'Enrage hoy', isUrgent: true, isOverdue: false };
  }
  if (diffDays === 1) {
    return { label: 'Enrage mañana', isUrgent: true, isOverdue: false };
  }
  return { label: `Enrage en ${diffDays} días`, isUrgent: false, isOverdue: false };
}

export function formatDurationClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
