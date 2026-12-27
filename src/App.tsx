import { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Coins,
  Dice5,
  Gift,
  Heart,
  HelpCircle,
  MessageSquare,
  Play,
  Search,
  ShieldCheck,
  Star,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AVATAR_OPTIONS,
  CATEGORIES,
  GAMES,
  HERO_SLIDES,
  TICKER_MESSAGES,
} from './data/games';
import type { GameCategory, GameId, LocalStats, PlayerProfile } from './types/game';
import {
  loadMuted,
  loadProfile,
  loadStats,
  recordHighScore,
  saveMuted,
  saveProfile,
  saveStats,
} from './utils/storage';
import { sfx } from './utils/sound';
import {
  loadRewardsState,
  saveRewardsState,
  type RewardsState,
} from './utils/arcadeRewards';
import { HeroCarousel } from './components/HeroCarousel';
import { GameArtwork } from './components/GameArtwork';
import { GamePlayerModal } from './components/GamePlayerModal';
import {
  EventModal,
  HelpModal,
  LeaderboardModal,
} from './components/PortalModals';
import { LoginPage, ProfilePage, RegisterPage } from './components/AuthPages';
import { PromosiPage } from './components/PromosiPage';
import { ReferalPage } from './components/ReferalPage';
import { LiveChatWidget } from './components/LiveChatWidget';
import { TransaksiPage } from './components/TransaksiPage';
import { AdminPanel } from './components/admin/AdminPanel';

type SortMode = 'populer' | 'terbaru' | 'az' | 'skor';
type PageView =
  | 'portal'
  | 'login'
  | 'register'
  | 'profile'
  | 'promosi'
  | 'referal'
  | 'deposit'
  | 'withdraw'
  | 'admin';

export default function App() {
  const [pageView, setPageView] = useState<PageView>('portal');
  const [activeCategory, setActiveCategory] = useState<GameCategory>('beranda');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('populer');
  const [activeGameId, setActiveGameId] = useState<GameId | null>(null);
  const [stats, setStats] = useState<LocalStats>(() => loadStats());
  const [profile, setProfile] = useState<PlayerProfile | null>(() => loadProfile());
  const [rewards, setRewards] = useState<RewardsState>(() => loadRewardsState(profile?.username));
  const [muted, setMuted] = useState<boolean>(() => loadMuted());

  const [showEvents, setShowEvents] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const handleUpdateRewards = (updater: (prev: RewardsState) => RewardsState) => {
    setRewards((prev) => {
      const next = updater(prev);
      saveRewardsState(next);
      return next;
    });
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  };

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      saveMuted(next);
      return next;
    });
  };

  const openGame = (gameId: GameId) => {
    sfx.click(muted);
    setActiveGameId(gameId);
    setStats((prev) => {
      const recentGames = [
        gameId,
        ...prev.recentGames.filter((id) => id !== gameId),
      ].slice(0, 6);
      const next: LocalStats = {
        ...prev,
        totalPlays: prev.totalPlays + 1,
        recentGames,
        playCounts: {
          ...prev.playCounts,
          [gameId]: (prev.playCounts[gameId] ?? 0) + 1,
        },
      };
      saveStats(next);
      return next;
    });
  };

  const playRandomGame = () => {
    const pick = GAMES[Math.floor(Math.random() * GAMES.length)];
    openGame(pick.id);
  };

  const toggleFavorite = (gameId: GameId) => {
    sfx.pop(muted);
    setStats((prev) => {
      const exists = prev.favorites.includes(gameId);
      const favorites = exists
        ? prev.favorites.filter((id) => id !== gameId)
        : [...prev.favorites, gameId];
      const next: LocalStats = { ...prev, favorites };
      saveStats(next);
      return next;
    });
  };

  const handleRecordScore = (gameId: GameId, score: number) => {
    const game = GAMES.find((g) => g.id === gameId);
    if (!game) return;
    setStats((prev) => {
      const { nextStats, isNewBest } = recordHighScore(
        prev,
        gameId,
        score,
        Boolean(game.lowerIsBetter)
      );
      if (isNewBest) {
        showToast(`Rekor baru di ${game.title}: ${score} ${game.scoreUnit}!`);
      }
      return nextStats;
    });
  };

  const handleAuthSuccess = (nextProfile: PlayerProfile, message: string) => {
    setProfile(nextProfile);
    saveProfile(nextProfile);
    setPageView('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(message);
  };

  const handleSaveProfile = (nextProfile: PlayerProfile) => {
    setProfile(nextProfile);
    saveProfile(nextProfile);
    showToast(`Profil ${nextProfile.username} berhasil diperbarui.`);
  };

  const handleLogout = () => {
    setProfile(null);
    saveProfile(null);
    setPageView('portal');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Keluar dari akun lokal.');
  };

  const handleCategoryClick = (category: GameCategory) => {
    sfx.click(muted);
    setActiveCategory(category);
    setPageView('portal');
    window.setTimeout(() => {
      const el = document.getElementById('katalog-game');
      if (el && category !== 'beranda') {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 30);
  };

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = GAMES.filter((game) => {
      if (activeCategory === 'favorit') {
        if (!stats.favorites.includes(game.id)) return false;
      } else if (activeCategory !== 'beranda' && game.category !== activeCategory) {
        return false;
      }
      if (!q) return true;
      return (
        game.title.toLowerCase().includes(q) ||
        game.categoryLabel.toLowerCase().includes(q) ||
        game.description.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'az') return a.title.localeCompare(b.title);
      if (sortMode === 'terbaru') return Number(Boolean(b.isNew)) - Number(Boolean(a.isNew));
      if (sortMode === 'skor') {
        const sa = stats.highScores[a.id] ?? -1;
        const sb = stats.highScores[b.id] ?? -1;
        return sb - sa;
      }
      return b.rating - a.rating;
    });
  }, [activeCategory, searchQuery, sortMode, stats.favorites, stats.highScores]);

  const activeGame = activeGameId
    ? GAMES.find((g) => g.id === activeGameId) ?? null
    : null;

  const totalScoresRecorded = Object.keys(stats.highScores).length;
  const bestSnake = stats.highScores['neon-snake'] ?? 0;
  const bestBreaker = stats.highScores['brick-breaker'] ?? 0;

  if (pageView === 'login' || pageView === 'register' || (pageView === 'profile' && !profile)) {
    return (
      <div className="min-h-screen w-full bg-[#0D0419] text-[#F5EFFC]">
        {pageView === 'register' ? (
          <RegisterPage
            onSuccess={(next) =>
              handleAuthSuccess(next, `Akun ${next.username} berhasil dibuat!`)
            }
            onGoLogin={() => {
              setPageView('login');
              window.scrollTo({ top: 0 });
            }}
            onBackHome={() => {
              setPageView('portal');
              window.scrollTo({ top: 0 });
            }}
          />
        ) : (
          <LoginPage
            onSuccess={(next) =>
              handleAuthSuccess(next, `Selamat datang kembali, ${next.username}!`)
            }
            onGoRegister={() => {
              setPageView('register');
              window.scrollTo({ top: 0 });
            }}
            onBackHome={() => {
              setPageView('portal');
              window.scrollTo({ top: 0 });
            }}
          />
        )}

        {toast && (
          <div
            role="status"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold shadow-xl border border-emerald-300/40 whitespace-nowrap"
          >
            {toast}
          </div>
        )}
      </div>
    );
  }

  if (pageView === 'admin') {
    return (
      <AdminPanel
        currentProfile={profile}
        rewards={rewards}
        muted={muted}
        onUpdateRewards={handleUpdateRewards}
        onBackToPortal={() => {
          setPageView('portal');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onShowToast={showToast}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0D0419] text-[#F5EFFC]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 bg-[#120524]/95 backdrop-blur-md border-b border-fuchsia-500/20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleCategoryClick('beranda')}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 rounded-lg"
          >
            <svg
              viewBox="0 0 36 36"
              className="w-9 h-9 shrink-0"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="fpGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#E879F9" />
                  <stop offset="55%" stopColor="#A855F7" />
                  <stop offset="100%" stopColor="#6366F1" />
                </linearGradient>
              </defs>
              <rect x="2" y="2" width="32" height="32" rx="10" fill="url(#fpGrad)" />
              <path
                d="M11 20.5a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4l.8 2.2a2 2 0 0 1-3.1 2.2L20.8 23h-5.6l-1.9 1.9a2 2 0 0 1-3.1-2.2l.8-2.2Z"
                fill="#120524"
              />
              <circle cx="15" cy="19.8" r="1.4" fill="#FACC15" />
              <circle cx="21" cy="19.8" r="1.4" fill="#38BDF8" />
            </svg>
            <span className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-white whitespace-nowrap">
              Free<span className="text-fuchsia-400">Play</span>
            </span>
          </button>

          {/* Header Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Arcade Coin Balance HUD */}
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('promosi');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              title="Saldo Koin Arcade - Buka Halaman Promosi"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#1E0A38] hover:bg-[#2C1050] border border-yellow-400/40 text-yellow-300 text-xs font-mono font-bold shadow-md transition-all cursor-pointer"
            >
              <Coins className="w-4 h-4 text-yellow-400 shrink-0" />
              <span>{rewards.coins.toLocaleString('id-ID')}</span>
            </button>

            {/* Direct DEPOSIT Button */}
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('deposit');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              title="Isi Saldo Koin (Deposit)"
              className="inline-flex items-center gap-1 px-3 sm:px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-extrabold text-xs tracking-wide shadow-md shadow-emerald-900/40 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              DEPOSIT
            </button>

            {/* Direct WITHDRAW Button */}
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('withdraw');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              title="Tarik Saldo Koin (Withdraw)"
              className="inline-flex items-center gap-1 px-3 sm:px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-black font-extrabold text-xs tracking-wide shadow-md shadow-amber-900/40 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              WITHDRAW
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Nyalakan suara game' : 'Bisukan suara game'}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#1E0A38] hover:bg-[#2C1050] border border-fuchsia-400/25 text-purple-200 flex items-center justify-center transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {/* Admin Panel Entry */}
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              title="Panel Admin"
              className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#1E0A38] hover:bg-[#2C1050] border border-purple-400/30 text-purple-200 hover:text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-fuchsia-400" />
              <span className="hidden sm:inline">Admin</span>
            </button>

            {profile ? (
              <button
                type="button"
                onClick={() => {
                  setPageView('profile');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-sm font-semibold text-white whitespace-nowrap cursor-pointer transition-colors ${
                  pageView === 'profile'
                    ? 'bg-[#3A166E] border-yellow-300'
                    : 'bg-[#220e42] hover:bg-[#32155f] border-fuchsia-400/40'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full bg-gradient-to-br ${
                    AVATAR_OPTIONS[profile.avatarIndex]?.bg ?? AVATAR_OPTIONS[0].bg
                  } shrink-0`}
                />
                <span className="max-w-[100px] truncate">{profile.username}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setPageView('login');
                    window.scrollTo({ top: 0 });
                  }}
                  className="px-3 sm:px-4 py-1.5 rounded-lg bg-[#1A0832] hover:bg-[#290F4E] border border-white/60 text-white text-xs sm:text-sm font-bold tracking-wide transition-colors whitespace-nowrap cursor-pointer"
                >
                  MASUK
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPageView('register');
                    window.scrollTo({ top: 0 });
                  }}
                  className="px-3 sm:px-4 py-1.5 rounded-lg bg-gradient-to-r from-[#C026D3] to-[#9333EA] hover:from-[#D946EF] hover:to-[#A855F7] text-white text-xs sm:text-sm font-bold tracking-wide shadow-md shadow-fuchsia-700/35 transition-all whitespace-nowrap cursor-pointer"
                >
                  DAFTAR
                </button>
              </>
            )}
          </div>
        </div>

        {/* Vivid Magenta Category Nav Bar */}
        <nav
          aria-label="Kategori game"
          className="bg-gradient-to-r from-[#7B00B8] via-[#B400CC] to-[#7200A8] border-y border-fuchsia-300/30"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex items-center gap-1 sm:gap-2 overflow-x-auto scrollbar-none h-11">
            {CATEGORIES.map((cat) => {
              const isActive = pageView === 'portal' && activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategoryClick(cat.id)}
                  className={`px-3 sm:px-3.5 h-full flex items-center text-xs sm:text-[13px] font-bold uppercase tracking-wide whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                    isActive
                      ? 'border-yellow-300 text-yellow-200 bg-white/10'
                      : 'border-transparent text-white hover:text-yellow-100 hover:bg-white/10'
                  }`}
                >
                  {cat.label}
                  {cat.id === 'favorit' && stats.favorites.length > 0 && (
                    <span className="ml-1.5 text-[11px] font-mono tabular-nums opacity-85">
                      ({stats.favorites.length})
                    </span>
                  )}
                </button>
              );
            })}

            {/* Deposit & Withdraw Tabs in Nav Bar */}
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('deposit');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-3 sm:px-3.5 h-full flex items-center gap-1 text-xs sm:text-[13px] font-bold uppercase tracking-wide whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                pageView === 'deposit'
                  ? 'border-emerald-300 text-emerald-200 bg-emerald-950/40'
                  : 'border-transparent text-emerald-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <ArrowDownLeft className="w-3.5 h-3.5" />
              Deposit
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('withdraw');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-3 sm:px-3.5 h-full flex items-center gap-1 text-xs sm:text-[13px] font-bold uppercase tracking-wide whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                pageView === 'withdraw'
                  ? 'border-amber-300 text-amber-200 bg-amber-950/40'
                  : 'border-transparent text-amber-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              Withdraw
            </button>

            <button
              type="button"
              onClick={() => setShowLeaderboard(true)}
              className="px-3 sm:px-3.5 h-full flex items-center text-xs sm:text-[13px] font-bold uppercase tracking-wide whitespace-nowrap shrink-0 border-b-2 border-transparent text-white hover:text-yellow-100 hover:bg-white/10 cursor-pointer"
            >
              Papan Skor
            </button>
            <button
              type="button"
              onClick={() => setShowEvents(true)}
              className="px-3 sm:px-3.5 h-full flex items-center text-xs sm:text-[13px] font-bold uppercase tracking-wide whitespace-nowrap shrink-0 border-b-2 border-transparent text-white hover:text-yellow-100 hover:bg-white/10 cursor-pointer"
            >
              Event
            </button>

            {/* Promosi, Referal & Live Chat Buttons */}
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('promosi');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-3 sm:px-3.5 h-full flex items-center gap-1.5 text-xs sm:text-[13px] font-bold uppercase tracking-wide whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                pageView === 'promosi'
                  ? 'border-yellow-300 text-yellow-200 bg-white/10'
                  : 'border-transparent text-yellow-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <Gift className="w-3.5 h-3.5 text-yellow-300" />
              Promosi
              <span className="px-1.5 py-0.5 rounded-full bg-yellow-400 text-[#190633] text-[9px] font-extrabold uppercase">
                Hot
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('referal');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`px-3 sm:px-3.5 h-full flex items-center gap-1.5 text-xs sm:text-[13px] font-bold uppercase tracking-wide whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                pageView === 'referal'
                  ? 'border-yellow-300 text-yellow-200 bg-white/10'
                  : 'border-transparent text-white hover:text-yellow-100 hover:bg-white/10'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Referal
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setChatOpen(true);
              }}
              className="px-3 sm:px-3.5 h-full flex items-center gap-1.5 text-xs sm:text-[13px] font-bold uppercase tracking-wide whitespace-nowrap shrink-0 border-b-2 border-transparent text-emerald-200 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Live Chat
            </button>

            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="px-3 sm:px-3.5 h-full flex items-center gap-1 text-xs sm:text-[13px] font-bold uppercase tracking-wide whitespace-nowrap shrink-0 border-b-2 border-transparent text-purple-200 hover:text-white hover:bg-white/10 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-fuchsia-400" />
              Admin
            </button>
          </div>
        </nav>
      </header>

      {/* Scrolling Ticker Bar */}
      <div className="bg-[#1B0833] border-b border-fuchsia-500/20">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-9 flex items-center gap-3 overflow-hidden">
          <Volume2 className="w-4 h-4 text-fuchsia-300 shrink-0" />
          <div className="marquee-wrapper flex-1 overflow-hidden">
            <div className="marquee-track text-xs text-purple-100/90 font-medium gap-12 pr-12">
              {TICKER_MESSAGES.concat(TICKER_MESSAGES).map((msg, i) => (
                <span key={i} className="whitespace-nowrap">
                  {msg}
                </span>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowEvents(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-[#190633] font-display font-extrabold text-[11px] uppercase tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5" />
            Event
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1">
        {pageView === 'profile' && profile && (
          <ProfilePage
            profile={profile}
            stats={stats}
            onUpdateProfile={handleSaveProfile}
            onLogout={handleLogout}
            onPlayGame={openGame}
            onBackHome={() => {
              setPageView('portal');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {pageView === 'promosi' && (
          <PromosiPage
            profile={profile}
            rewards={rewards}
            muted={muted}
            onUpdateRewards={handleUpdateRewards}
            onPlayGame={openGame}
            onBackHome={() => {
              setPageView('portal');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onShowToast={showToast}
          />
        )}

        {pageView === 'referal' && (
          <ReferalPage
            profile={profile}
            rewards={rewards}
            muted={muted}
            onUpdateRewards={handleUpdateRewards}
            onBackHome={() => {
              setPageView('portal');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onShowToast={showToast}
          />
        )}

        {(pageView === 'deposit' || pageView === 'withdraw') && (
          <TransaksiPage
            initialTab={pageView}
            profile={profile}
            rewards={rewards}
            muted={muted}
            onUpdateRewards={handleUpdateRewards}
            onBackHome={() => {
              setPageView('portal');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onShowToast={showToast}
            onOpenLiveChat={() => setChatOpen(true)}
          />
        )}

        {pageView === 'portal' && (
          <>
            {/* Hero Carousel Banner */}
            <HeroCarousel
              slides={HERO_SLIDES}
              onPlayGame={openGame}
              onSelectCategory={handleCategoryClick}
            />

        {/* Arcade High-Score Ribbon (replaces bottom jackpot strip with pure free-gaming progress) */}
        <section className="max-w-[1140px] mx-auto px-4 sm:px-6 mt-1">
          <div className="rounded-2xl bg-gradient-to-r from-[#230945] via-[#3A0C6B] to-[#230945] border border-fuchsia-400/40 px-5 sm:px-7 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-[0_12px_40px_-14px_rgba(168,85,247,0.5)]">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-yellow-400/15 border border-yellow-300/40 flex items-center justify-center shrink-0">
                <Trophy className="w-6 h-6 text-yellow-300" />
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-yellow-300">
                  Arcade Statistik Gratis
                </p>
                <p className="font-display text-lg sm:text-xl font-extrabold text-white tabular-nums">
                  {stats.totalPlays} Sesi Dimainkan · {totalScoresRecorded}/12 Rekor Tercatat
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 w-full md:w-auto justify-between md:justify-end">
              <div className="flex items-center gap-5 text-xs font-mono tabular-nums">
                <div>
                  <span className="block text-purple-300 font-sans">Neon Snake</span>
                  <strong className="text-emerald-300 text-sm">{bestSnake} poin</strong>
                </div>
                <div>
                  <span className="block text-purple-300 font-sans">Brick Breaker</span>
                  <strong className="text-cyan-300 text-sm">{bestBreaker} poin</strong>
                </div>
              </div>
              <button
                type="button"
                onClick={playRandomGame}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FACC15] to-[#F59E0B] hover:from-[#FDE047] text-[#1A082D] font-bold text-xs sm:text-sm whitespace-nowrap transition-transform active:scale-[0.98] cursor-pointer"
              >
                <Dice5 className="w-4 h-4" />
                Game Acak
              </button>
            </div>
          </div>
        </section>

        {/* Friv-Style Game Catalog */}
        <section
          id="katalog-game"
          className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-10 pb-16 scroll-mt-28"
        >
          {/* Section Header + Search & Sort Toolbar */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                {activeCategory === 'beranda'
                  ? 'Semua Game Gratis'
                  : activeCategory === 'favorit'
                  ? 'Game Favorit Kamu'
                  : `Koleksi ${CATEGORIES.find((c) => c.id === activeCategory)?.label}`}
              </h2>
              <p className="text-sm text-purple-200/80 mt-1">
                {filteredGames.length} game siap dimainkan langsung di browser tanpa download.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-purple-300/80 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari judul game..."
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[#180A2E] border border-fuchsia-400/30 text-sm text-white placeholder:text-purple-300/60 focus:outline-none focus:border-fuchsia-400"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-purple-300 hover:text-white cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Urutkan game"
                className="px-3.5 py-2.5 rounded-xl bg-[#180A2E] border border-fuchsia-400/30 text-sm text-purple-100 focus:outline-none focus:border-fuchsia-400 cursor-pointer"
              >
                <option value="populer">Urutkan: Populer</option>
                <option value="terbaru">Urutkan: Terbaru</option>
                <option value="az">Urutkan: Nama A–Z</option>
                <option value="skor">Urutkan: Skor Tertinggi</option>
              </select>
            </div>
          </div>

          {/* Empty State */}
          {filteredGames.length === 0 ? (
            <div className="rounded-2xl bg-[#17092B] border border-fuchsia-500/20 p-12 text-center">
              <p className="font-display text-lg font-bold text-white">
                {activeCategory === 'favorit'
                  ? 'Belum ada game favorit yang disimpan.'
                  : 'Game yang kamu cari tidak ditemukan.'}
              </p>
              <p className="text-sm text-purple-200/80 mt-1">
                Coba ubah kata kunci pencarian atau pilih kategori lain.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('beranda');
                  setSearchQuery('');
                }}
                className="mt-5 px-5 py-2.5 rounded-xl bg-[#9333EA] hover:bg-[#A855F7] text-white text-sm font-semibold cursor-pointer"
              >
                Tampilkan Semua Game
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {filteredGames.map((game) => {
                const isFav = stats.favorites.includes(game.id);
                const myBest = stats.highScores[game.id];
                return (
                  <article
                    key={game.id}
                    className="group rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 hover:border-fuchsia-400/75 overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_38px_-14px_rgba(192,38,211,0.5)]"
                  >
                    {/* Thumbnail */}
                    <button
                      type="button"
                      onClick={() => openGame(game.id)}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-[#120624] cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-fuchsia-400"
                      aria-label={`Mainkan ${game.title}`}
                    >
                      <GameArtwork game={game} />
                      <div className="absolute inset-0 bg-[#0D0419]/0 group-hover:bg-[#0D0419]/55 transition-colors duration-200 flex items-center justify-center">
                        <span className="opacity-0 group-hover:opacity-100 scale-90 group-hover:scale-100 transition-all duration-200 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white text-xs font-bold shadow-lg">
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Mainkan
                        </span>
                      </div>
                    </button>

                    {/* Body */}
                    <div className="p-4 flex-1 flex flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-display text-base font-bold text-white truncate">
                            {game.title}
                          </h3>
                          <p className="text-xs text-purple-300/90 mt-0.5 flex items-center gap-1.5">
                            <span>{game.categoryLabel}</span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-0.5 text-yellow-300 tabular-nums">
                              <Star className="w-3 h-3 fill-current" />
                              {game.rating.toFixed(1)}
                            </span>
                            {game.isNew && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-emerald-300 font-semibold">Baru</span>
                              </>
                            )}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => toggleFavorite(game.id)}
                          aria-label={
                            isFav ? `Hapus ${game.title} dari favorit` : `Simpan ${game.title} ke favorit`
                          }
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                            isFav
                              ? 'text-pink-400 bg-pink-500/15'
                              : 'text-purple-300/70 hover:text-white hover:bg-white/10'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <p className="text-xs text-purple-200/75 mt-2.5 line-clamp-2 leading-relaxed">
                        {game.description}
                      </p>

                      <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-fuchsia-500/15">
                        <span className="text-[11px] font-mono tabular-nums text-purple-300/90">
                          {myBest !== undefined
                            ? `Rekor: ${myBest} ${game.scoreUnit}`
                            : 'Belum ada rekor'}
                        </span>
                        <button
                          type="button"
                          onClick={() => openGame(game.id)}
                          className="text-xs font-bold text-fuchsia-300 hover:text-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          Main →
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
          </>
        )}
      </main>

      {/* Subtle Collapsible Left Floating Dock (desktop) */}
      <div className="hidden lg:flex fixed left-0 top-1/2 -translate-y-1/2 z-30 items-center">
        {dockOpen && (
          <div className="bg-[#180A2E]/95 backdrop-blur border border-l-0 border-fuchsia-400/40 rounded-r-2xl p-2 flex flex-col gap-2 shadow-xl">
            <button
              type="button"
              onClick={playRandomGame}
              title="Main Game Acak"
              aria-label="Main Game Acak"
              className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-[#1A082D] flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
            >
              <Dice5 className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => handleCategoryClick('favorit')}
              title="Game Favorit"
              aria-label="Lihat Game Favorit"
              className="w-11 h-11 rounded-xl bg-[#27104A] hover:bg-pink-600 text-pink-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Heart className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setShowLeaderboard(true)}
              title="Papan Skor"
              aria-label="Buka Papan Skor"
              className="w-11 h-11 rounded-xl bg-[#27104A] hover:bg-[#9333EA] text-yellow-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Trophy className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('promosi');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              title="Promosi & Hadiah Harian"
              aria-label="Buka Promosi"
              className="w-11 h-11 rounded-xl bg-[#27104A] hover:bg-amber-400 text-yellow-300 hover:text-black flex items-center justify-center transition-colors cursor-pointer"
            >
              <Gift className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('referal');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              title="Program Referal Teman"
              aria-label="Buka Referal"
              className="w-11 h-11 rounded-xl bg-[#27104A] hover:bg-fuchsia-600 text-pink-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <Users className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('deposit');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              title="Deposit Koin"
              aria-label="Buka Deposit"
              className="w-11 h-11 rounded-xl bg-[#27104A] hover:bg-emerald-500 text-emerald-300 hover:text-black flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowDownLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('withdraw');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              title="Withdraw Koin"
              aria-label="Buka Withdraw"
              className="w-11 h-11 rounded-xl bg-[#27104A] hover:bg-amber-500 text-amber-300 hover:text-black flex items-center justify-center transition-colors cursor-pointer"
            >
              <ArrowUpRight className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setChatOpen(true);
              }}
              title="Live Chat CS 24/7"
              aria-label="Buka Live Chat"
              className="w-11 h-11 rounded-xl bg-[#27104A] hover:bg-emerald-600 text-emerald-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <MessageSquare className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              title="Panel Admin"
              aria-label="Buka Panel Admin"
              className="w-11 h-11 rounded-xl bg-[#27104A] hover:bg-purple-600 text-purple-200 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-5 h-5" />
            </button>
          </div>
        )}
        <button
          type="button"
          onClick={() => setDockOpen((o) => !o)}
          aria-label={dockOpen ? 'Sembunyikan panel cepat' : 'Buka panel cepat'}
          className="h-14 w-5 rounded-r-lg bg-[#C026D3] hover:bg-[#D946EF] text-white flex items-center justify-center cursor-pointer"
        >
          <ChevronRight
            className={`w-3.5 h-3.5 transition-transform ${dockOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      {/* Bottom-Right Help Button (Elevated so it doesn't overlap Live Chat) */}
      <button
        type="button"
        onClick={() => setShowHelp(true)}
        aria-label="Panduan dan info FreePlay"
        className="fixed right-4 bottom-[74px] z-30 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#180A2E]/90 hover:bg-[#251044] border border-fuchsia-400/30 text-purple-200 hover:text-white text-xs font-semibold shadow-lg backdrop-blur transition-transform active:scale-95 cursor-pointer"
      >
        <HelpCircle className="w-4 h-4 text-sky-400" />
        <span className="hidden sm:inline">Panduan</span>
      </button>

      {/* Footer */}
      <footer className="bg-[#090312] border-t border-fuchsia-500/15 py-8">
        <div className="max-w-[1140px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-purple-300/75">
          <div className="flex items-center gap-2">
            <span className="font-display font-bold text-white text-sm">
              Free<span className="text-fuchsia-400">Play</span> Arcade
            </span>
            <span aria-hidden="true">·</span>
            <span>Portal game browser gratis tanpa download & tanpa taruhan.</span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('deposit');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-emerald-300 hover:text-white transition-colors cursor-pointer"
            >
              Deposit Koin
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('withdraw');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-amber-300 hover:text-white transition-colors cursor-pointer"
            >
              Withdraw Saldo
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('promosi');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-yellow-300 hover:text-white transition-colors cursor-pointer"
            >
              Promosi & Event
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('referal');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-pink-300 hover:text-white transition-colors cursor-pointer"
            >
              Program Referal
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setChatOpen(true);
              }}
              className="text-emerald-300 hover:text-white transition-colors cursor-pointer"
            >
              Live Chat 24/7
            </button>
            <button
              type="button"
              onClick={() => setShowLeaderboard(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Papan Skor
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.click(muted);
                setPageView('admin');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-purple-300 hover:text-white transition-colors cursor-pointer font-bold inline-flex items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-fuchsia-400" />
              Panel Admin
            </button>
            <button
              type="button"
              onClick={() => setShowHelp(true)}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Panduan
            </button>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold shadow-xl border border-emerald-300/40 whitespace-nowrap"
        >
          {toast}
        </div>
      )}

      {/* Active Game Modal */}
      {activeGame && (
        <GamePlayerModal
          game={activeGame}
          bestScore={stats.highScores[activeGame.id]}
          isFavorite={stats.favorites.includes(activeGame.id)}
          muted={muted}
          onToggleMute={toggleMute}
          onToggleFavorite={() => toggleFavorite(activeGame.id)}
          onClose={() => setActiveGameId(null)}
          onRecordScore={(score) => handleRecordScore(activeGame.id, score)}
        />
      )}

      {/* Portal Modals */}
      {showEvents && (
        <EventModal
          onClose={() => setShowEvents(false)}
          onPlayGame={openGame}
        />
      )}

      {showLeaderboard && (
        <LeaderboardModal
          stats={stats}
          profile={profile}
          onClose={() => setShowLeaderboard(false)}
          onPlayGame={openGame}
        />
      )}

      {showHelp && <HelpModal onClose={() => setShowHelp(false)} />}

      {/* Floating Live Chat Widget */}
      <LiveChatWidget
        profile={profile}
        muted={muted}
        isOpen={chatOpen}
        onToggleOpen={() => setChatOpen((o) => !o)}
        onNavigatePromo={() => {
          setPageView('promosi');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onNavigateReferral={() => {
          setPageView('referal');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    </div>
  );
}
