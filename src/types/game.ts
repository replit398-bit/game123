export type GameCategory =
  | 'beranda'
  | 'arcade'
  | 'puzzle'
  | 'aksi'
  | 'santai'
  | 'minigames'
  | 'favorit';

export type GameId =
  | 'neon-snake'
  | 'brick-breaker'
  | 'flappy-orb'
  | 'asteroid-dodge'
  | 'game-2048'
  | 'memory-flip'
  | 'tic-tac-toe'
  | 'reaction-time'
  | 'color-match'
  | 'math-sprint'
  | 'simon-memory'
  | 'star-catcher';

export interface GameItem {
  id: GameId;
  title: string;
  category: Exclude<GameCategory, 'beranda' | 'favorit'>;
  categoryLabel: string;
  description: string;
  controls: string;
  scoreUnit: 'poin' | 'ms' | 'level' | 'ronde';
  lowerIsBetter?: boolean;
  rating: number;
  featured?: boolean;
  isNew?: boolean;
  image?: string;
  accentFrom: string;
  accentTo: string;
  defaultBenchmark: number;
  benchmarkPlayer: string;
}

export interface HeroSlide {
  id: string;
  kicker: string;
  headline: string;
  highlight: string;
  subheadline: string;
  ctaLabel: string;
  targetGameId?: GameId;
  targetCategory?: GameCategory;
  image: string;
  badgeText: string;
}

export interface PlayerProfile {
  username: string;
  email: string;
  bio: string;
  avatarIndex: number;
  joinedAt: string;
}

export interface LocalUserRecord extends PlayerProfile {
  passwordHash: string;
}

export interface LocalStats {
  highScores: Partial<Record<GameId, number>>;
  playCounts: Partial<Record<GameId, number>>;
  favorites: GameId[];
  recentGames: GameId[];
  totalPlays: number;
}
