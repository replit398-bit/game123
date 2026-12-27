/**
 * arcadeRewards.ts
 * Manages player coins, daily login streaks, lucky wheel spins,
 * referral records, and chat message history with localStorage persistence.
 */

export interface ReferralFriend {
  id: string;
  name: string;
  joinedAt: string;
  avatarIndex: number;
  favoriteGame: string;
  rewardClaimed: boolean;
  coinsReward: number;
}

export interface TransactionRecord {
  id: string;
  type: 'deposit' | 'withdraw';
  amount: number;
  method: string;
  accountNumber?: string;
  accountName?: string;
  status: 'sukses' | 'proses' | 'batal';
  timestamp: string;
}

export interface RewardsState {
  coins: number;
  referralCode: string;
  invitedFriends: ReferralFriend[];
  claimedReferralBonus: boolean;
  dailyStreak: number;
  lastDailyClaim: string | null;
  lastSpinDate: string | null;
  claimedPromos: string[];
  transactions: TransactionRecord[];
}

export interface ChatMessage {
  id: string;
  sender: string;
  senderRole?: 'agent' | 'bot' | 'user' | 'player';
  avatarIndex?: number;
  text: string;
  timestamp: string;
  isSelf?: boolean;
}

const REWARDS_STORAGE_KEY = 'freeplay_arcade_rewards_v1';
const CHAT_SUPPORT_KEY = 'freeplay_arcade_chat_support_v1';
const CHAT_COMMUNITY_KEY = 'freeplay_arcade_chat_community_v1';

const DEFAULT_FRIENDS: ReferralFriend[] = [
  {
    id: 'f1',
    name: 'Dimas_Retro',
    joinedAt: 'Kemarin, 14:20',
    avatarIndex: 1,
    favoriteGame: 'Neon Snake',
    rewardClaimed: true,
    coinsReward: 150,
  },
  {
    id: 'f2',
    name: 'SitiPixel_99',
    joinedAt: '3 hari lalu',
    avatarIndex: 3,
    favoriteGame: 'Brick Breaker',
    rewardClaimed: true,
    coinsReward: 150,
  },
  {
    id: 'f3',
    name: 'Bayu_Astro',
    joinedAt: '5 hari lalu',
    avatarIndex: 2,
    favoriteGame: 'Asteroid Dodge',
    rewardClaimed: false,
    coinsReward: 200,
  },
];

const DEFAULT_TRANSACTIONS: TransactionRecord[] = [
  {
    id: 'DEP-89104',
    type: 'deposit',
    amount: 50000,
    method: 'QRIS Instan',
    accountName: 'Pemain FreePlay',
    status: 'sukses',
    timestamp: 'Kemarin, 19:45',
  },
  {
    id: 'WD-44120',
    type: 'withdraw',
    amount: 25000,
    method: 'DANA E-Wallet',
    accountNumber: '0812-8899-7721',
    accountName: 'Pemain FreePlay',
    status: 'sukses',
    timestamp: '2 hari lalu, 11:30',
  },
];

export function getInitialRewards(username = 'Pemain'): RewardsState {
  const clean = username.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6) || 'ARCADE';
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  return {
    coins: 450,
    referralCode: `FP-${clean}-${randomSuffix}`,
    invitedFriends: DEFAULT_FRIENDS,
    claimedReferralBonus: false,
    dailyStreak: 3,
    lastDailyClaim: null,
    lastSpinDate: null,
    claimedPromos: ['promo-welcome'],
    transactions: DEFAULT_TRANSACTIONS,
  };
}

export function loadRewardsState(username?: string): RewardsState {
  try {
    const raw = localStorage.getItem(REWARDS_STORAGE_KEY);
    if (!raw) {
      const initial = getInitialRewards(username);
      saveRewardsState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<RewardsState>;
    return {
      coins: typeof parsed.coins === 'number' ? parsed.coins : 450,
      referralCode: parsed.referralCode || `FP-ARCADE-${Math.floor(100 + Math.random() * 900)}`,
      invitedFriends: Array.isArray(parsed.invitedFriends) ? parsed.invitedFriends : DEFAULT_FRIENDS,
      claimedReferralBonus: Boolean(parsed.claimedReferralBonus),
      dailyStreak: typeof parsed.dailyStreak === 'number' ? parsed.dailyStreak : 1,
      lastDailyClaim: parsed.lastDailyClaim ?? null,
      lastSpinDate: parsed.lastSpinDate ?? null,
      claimedPromos: Array.isArray(parsed.claimedPromos) ? parsed.claimedPromos : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : DEFAULT_TRANSACTIONS,
    };
  } catch {
    return getInitialRewards(username);
  }
}

export function saveRewardsState(state: RewardsState): void {
  try {
    localStorage.setItem(REWARDS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota
  }
}

/* ------------------------------------------------------------------ */
/* CHAT STORAGE & PRESETS                                             */
/* ------------------------------------------------------------------ */

export const INITIAL_SUPPORT_MESSAGES: ChatMessage[] = [
  {
    id: 'sup-1',
    sender: 'ArcadeBot',
    senderRole: 'bot',
    text: 'Halo! Selamat datang di Pusat Bantuan FreePlay Arcade 🎮. Ada yang bisa kami bantu seputar game, turnamen, atau event bonus?',
    timestamp: 'Baru saja',
  },
  {
    id: 'sup-2',
    sender: 'CS Sarah',
    senderRole: 'agent',
    text: 'Halo Gamer! Saya Sarah siap membantu. Pilih pertanyaan cepat di bawah atau ketik langsung pesanmu ya!',
    timestamp: 'Baru saja',
  },
];

export const INITIAL_COMMUNITY_MESSAGES: ChatMessage[] = [
  {
    id: 'com-1',
    sender: 'Kiki_Speed',
    senderRole: 'player',
    avatarIndex: 0,
    text: 'Ada yang bisa lewatin rekor 900 di Neon Snake? Gila ekornya panjang banget 🔥',
    timestamp: '2m lalu',
  },
  {
    id: 'com-2',
    sender: 'Nadia_Retro',
    senderRole: 'player',
    avatarIndex: 2,
    text: 'Baru dapet 250 koin dari Lucky Spin barusan! Mantap buat klaim badge Master 🏆',
    timestamp: '1m lalu',
  },
  {
    id: 'com-3',
    sender: 'FahriPixel',
    senderRole: 'player',
    avatarIndex: 4,
    text: 'Halo semua, salam kenal dari gamer Surabaya! Mau mabar game 2048 Nova bareng 🚀',
    timestamp: 'Baru saja',
  },
];

export function loadSupportChat(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_SUPPORT_KEY);
    if (!raw) return INITIAL_SUPPORT_MESSAGES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_SUPPORT_MESSAGES;
  } catch {
    return INITIAL_SUPPORT_MESSAGES;
  }
}

export function saveSupportChat(messages: ChatMessage[]): void {
  try {
    localStorage.setItem(CHAT_SUPPORT_KEY, JSON.stringify(messages.slice(-50)));
  } catch {
    // ignore
  }
}

export function loadCommunityChat(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(CHAT_COMMUNITY_KEY);
    if (!raw) return INITIAL_COMMUNITY_MESSAGES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : INITIAL_COMMUNITY_MESSAGES;
  } catch {
    return INITIAL_COMMUNITY_MESSAGES;
  }
}

export function saveCommunityChat(messages: ChatMessage[]): void {
  try {
    localStorage.setItem(CHAT_COMMUNITY_KEY, JSON.stringify(messages.slice(-50)));
  } catch {
    // ignore
  }
}
