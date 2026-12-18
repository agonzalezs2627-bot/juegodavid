export type RankTier =
  | 'Hierro'
  | 'Bronce'
  | 'Plata'
  | 'Oro'
  | 'Platino'
  | 'Diamante'
  | 'Challenger';

export type Difficulty = 'minion' | 'elite' | 'raid_boss';

export type ActiveTab = 'lobby' | 'shop' | 'history';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface VillainTask {
  id: string;
  title: string;
  difficulty: Difficulty;
  durationMinutes: number;
  subtasks: Subtask[];
  enrageDate: string; // YYYY-MM-DD
  status: 'pending' | 'defeated';
  createdAt: string;
  defeatedAt?: string;
}

export interface ShopReward {
  id: string;
  title: string;
  description: string;
  cost: number;
  category: 'gaming' | 'ocio' | 'comida' | 'custom';
}

export interface RedemptionRecord {
  id: string;
  rewardTitle: string;
  cost: number;
  redeemedAt: string;
}

export interface MatchHistoryRecord {
  id: string;
  taskTitle: string;
  difficulty: Difficulty;
  result: 'victory' | 'surrender' | 'afk_defeat';
  lpDelta: number;
  goldEarned: number;
  afkCount: number;
  critsLanded: number;
  durationSeconds: number;
  playedAt: string;
}

export interface PlayerProfile {
  summonerName: string;
  rank: RankTier;
  lp: number;
  gold: number;
  winStreak: number;
  bestStreak: number;
  wins: number;
  losses: number;
}

export interface RankTransition {
  previousRank: RankTier;
  newRank: RankTier;
  direction: 'promoted' | 'demoted' | 'same';
}

export interface GameStateData {
  profile: PlayerProfile;
  tasks: VillainTask[];
  rewards: ShopReward[];
  redemptions: RedemptionRecord[];
  matches: MatchHistoryRecord[];
  soundEnabled: boolean;
}
