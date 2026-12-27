import type { GameId, LocalStats, LocalUserRecord, PlayerProfile } from '../types/game';

const PROFILE_KEY = 'freeplay_arcade_profile_v1';
const USERS_KEY = 'freeplay_arcade_users_v1';
const STATS_KEY = 'freeplay_arcade_stats_v1';
const MUTE_KEY = 'freeplay_arcade_muted_v1';

export const DEFAULT_STATS: LocalStats = {
  highScores: {},
  playCounts: {},
  favorites: ['neon-snake', 'brick-breaker'],
  recentGames: [],
  totalPlays: 0,
};

export async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(`freeplay-local:${password}`);
    const digest = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return `fb:${password.length}:${btoa(encodeURIComponent(password))}`;
}

export function loadUsers(): LocalUserRecord[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as LocalUserRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveUsers(users: LocalUserRecord[]) {
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}

export async function registerLocalUser(params: {
  username: string;
  email: string;
  password: string;
  avatarIndex: number;
}): Promise<{ ok: true; profile: PlayerProfile } | { ok: false; error: string }> {
  const username = params.username.trim();
  const email = params.email.trim().toLowerCase();
  const users = loadUsers();

  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    return { ok: false, error: 'Nama pemain sudah digunakan.' };
  }
  if (users.some((u) => u.email.toLowerCase() === email)) {
    return { ok: false, error: 'Email tersebut sudah terdaftar.' };
  }

  const passwordHash = await hashPassword(params.password);
  const newUser: LocalUserRecord = {
    username,
    email,
    bio: 'Pemain FreePlay Arcade',
    avatarIndex: params.avatarIndex,
    joinedAt: new Date().toISOString().slice(0, 10),
    passwordHash,
  };

  saveUsers([...users, newUser]);
  const profile: PlayerProfile = {
    username: newUser.username,
    email: newUser.email,
    bio: newUser.bio,
    avatarIndex: newUser.avatarIndex,
    joinedAt: newUser.joinedAt,
  };
  saveProfile(profile);
  return { ok: true, profile };
}

export async function loginLocalUser(
  identifier: string,
  password: string
): Promise<{ ok: true; profile: PlayerProfile } | { ok: false; error: string }> {
  const key = identifier.trim().toLowerCase();
  const users = loadUsers();
  const match = users.find(
    (u) => u.username.toLowerCase() === key || u.email.toLowerCase() === key
  );
  if (!match) {
    return { ok: false, error: 'Akun tidak ditemukan. Silakan daftar terlebih dahulu.' };
  }
  const passwordHash = await hashPassword(password);
  if (match.passwordHash !== passwordHash) {
    return { ok: false, error: 'Kata sandi tidak sesuai.' };
  }
  const profile: PlayerProfile = {
    username: match.username,
    email: match.email,
    bio: match.bio,
    avatarIndex: match.avatarIndex,
    joinedAt: match.joinedAt,
  };
  saveProfile(profile);
  return { ok: true, profile };
}

export function updateLocalUserProfile(profile: PlayerProfile): void {
  const users = loadUsers();
  const nextUsers = users.map((u) =>
    u.email.toLowerCase() === profile.email.toLowerCase()
      ? {
          ...u,
          username: profile.username,
          bio: profile.bio,
          avatarIndex: profile.avatarIndex,
        }
      : u
  );
  saveUsers(nextUsers);
  saveProfile(profile);
}

export function loadProfile(): PlayerProfile | null {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    if (!parsed.username) return null;
    return {
      username: parsed.username,
      email: parsed.email ?? `${parsed.username.toLowerCase()}@local.freeplay`,
      bio: parsed.bio ?? 'Pemain FreePlay Arcade',
      avatarIndex: typeof parsed.avatarIndex === 'number' ? parsed.avatarIndex : 0,
      joinedAt: parsed.joinedAt ?? new Date().toISOString().slice(0, 10),
    };
  } catch {
    return null;
  }
}

export function saveProfile(profile: PlayerProfile | null) {
  try {
    if (!profile) {
      localStorage.removeItem(PROFILE_KEY);
      return;
    }
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadStats(): LocalStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<LocalStats>;
    return {
      highScores: parsed.highScores ?? {},
      playCounts: parsed.playCounts ?? {},
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      recentGames: Array.isArray(parsed.recentGames) ? parsed.recentGames : [],
      totalPlays: typeof parsed.totalPlays === 'number' ? parsed.totalPlays : 0,
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveStats(stats: LocalStats) {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordHighScore(
  current: LocalStats,
  gameId: GameId,
  score: number,
  lowerIsBetter = false
): { nextStats: LocalStats; isNewBest: boolean } {
  if (score <= 0) {
    return { nextStats: current, isNewBest: false };
  }
  const prev = current.highScores[gameId];
  const isNewBest =
    prev === undefined ? true : lowerIsBetter ? score < prev : score > prev;

  if (!isNewBest) {
    return { nextStats: current, isNewBest: false };
  }

  const nextStats: LocalStats = {
    ...current,
    highScores: {
      ...current.highScores,
      [gameId]: score,
    },
  };
  saveStats(nextStats);
  return { nextStats, isNewBest: true };
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? 'true' : 'false');
  } catch {
    // Ignore storage quota errors
  }
}
