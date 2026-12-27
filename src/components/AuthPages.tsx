import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Calendar,
  Eye,
  EyeOff,
  Gamepad2,
  Heart,
  LogOut,
  Mail,
  Play,
  Save,
  ShieldCheck,
  Trophy,
  User,
} from 'lucide-react';
import { AVATAR_OPTIONS, GAMES, HERO_IMAGES } from '../data/games';
import type { GameId, LocalStats, PlayerProfile } from '../types/game';
import {
  loginLocalUser,
  registerLocalUser,
  updateLocalUserProfile,
} from '../utils/storage';
import { GameArtwork } from './GameArtwork';

function BrandMark() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 36 36" className="w-9 h-9 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="fpAuthGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E879F9" />
            <stop offset="55%" stopColor="#A855F7" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="32" height="32" rx="10" fill="url(#fpAuthGrad)" />
        <path
          d="M11 20.5a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4l.8 2.2a2 2 0 0 1-3.1 2.2L20.8 23h-5.6l-1.9 1.9a2 2 0 0 1-3.1-2.2l.8-2.2Z"
          fill="#120524"
        />
        <circle cx="15" cy="19.8" r="1.4" fill="#FACC15" />
        <circle cx="21" cy="19.8" r="1.4" fill="#38BDF8" />
      </svg>
      <span className="font-display text-2xl font-extrabold tracking-tight text-white whitespace-nowrap">
        Free<span className="text-fuchsia-400">Play</span>
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* LOGIN PAGE (Full-Width, Full-Height Split Screen)                  */
/* ------------------------------------------------------------------ */
interface LoginPageProps {
  onSuccess: (profile: PlayerProfile) => void;
  onGoRegister: () => void;
  onBackHome: () => void;
}

export function LoginPage({
  onSuccess,
  onGoRegister,
  onBackHome,
}: LoginPageProps) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Mohon isi username/email dan kata sandi.');
      return;
    }
    setSubmitting(true);
    const res = await loginLocalUser(identifier, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    onSuccess(res.profile);
  };

  return (
    <section className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-[#0D0419]">
      {/* Left: Full-bleed Visual Panel */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden bg-[#120524] min-h-screen">
        <img
          src={HERO_IMAGES.arcadeWorld}
          alt="Ilustrasi portal game gratis FreePlay Arcade"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0419]/95 via-[#1A0633]/55 to-[#120524]/60" />

        <div className="relative z-10 flex items-center justify-between">
          <button
            type="button"
            onClick={onBackHome}
            className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400 rounded-lg"
            aria-label="Kembali ke beranda FreePlay"
          >
            <BrandMark />
          </button>
        </div>

        <div className="relative z-10 max-w-lg">
          <p className="text-xs font-bold text-yellow-300 tracking-wider uppercase">
            FreePlay Arcade · 100% Gratis
          </p>
          <h2 className="font-display text-4xl xl:text-5xl font-extrabold text-white mt-3 leading-[1.1] text-balance">
            Selamat Datang Kembali, Pemain!
          </h2>
          <p className="text-base text-purple-100/85 mt-4 leading-relaxed">
            Masuk ke profil lokalmu untuk melanjutkan daftar game favorit, riwayat bermain, dan rekor skor tertinggi di 12 game gratis.
          </p>
        </div>
      </div>

      {/* Right: Full-height Form Surface */}
      <div className="min-h-screen w-full flex flex-col justify-between bg-[#0F051E] px-6 sm:px-12 lg:px-16 py-8">
        <div className="flex items-center justify-between">
          <div className="lg:hidden">
            <button type="button" onClick={onBackHome} className="cursor-pointer">
              <BrandMark />
            </button>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="ml-auto inline-flex items-center gap-2 text-sm font-medium text-purple-200 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </button>
        </div>

        <div className="w-full max-w-md mx-auto py-10">
          <div className="mb-8">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              Masuk ke Akun
            </h1>
            <p className="text-sm text-purple-200/80 mt-2">
              Gunakan nama pemain atau email yang sudah terdaftar di perangkat ini.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-identifier" className="block text-sm font-semibold text-purple-100 mb-2">
                Username atau Email
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-purple-300/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setError('');
                  }}
                  placeholder="Contoh: BintangArcade"
                  className="w-full pl-10 pr-4 py-3.5 rounded-xl bg-[#180A2E] border border-fuchsia-400/30 text-sm text-white placeholder:text-purple-400/60 focus:outline-none focus:border-fuchsia-400 transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-semibold text-purple-100 mb-2">
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="Masukkan kata sandi"
                  className="w-full pl-4 pr-11 py-3.5 rounded-xl bg-[#180A2E] border border-fuchsia-400/30 text-sm text-white placeholder:text-purple-400/60 focus:outline-none focus:border-fuchsia-400 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-purple-300 hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-xs text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] hover:from-[#D946EF] hover:to-[#A855F7] text-white font-bold text-sm shadow-lg shadow-fuchsia-700/30 transition-all cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Memproses...' : 'Masuk Sekarang'}
            </button>
          </form>

          <p className="text-xs text-purple-200/75 mt-6 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
            <span>
              Data akun disimpan secara lokal di browser untuk menjaga skor dan favorit game gratismu.
            </span>
          </p>

          <div className="mt-8 pt-6 border-t border-fuchsia-500/20 text-center text-sm text-purple-200/85">
            Belum punya akun?{' '}
            <button
              type="button"
              onClick={onGoRegister}
              className="font-bold text-yellow-300 hover:text-yellow-200 cursor-pointer"
            >
              Daftar Gratis
            </button>
          </div>
        </div>

        <p className="text-xs text-purple-300/60 text-center">
          FreePlay Arcade · 100% Game Browser Gratis
        </p>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* REGISTER PAGE (Full-Width, Full-Height Split Screen)               */
/* ------------------------------------------------------------------ */
interface RegisterPageProps {
  onSuccess: (profile: PlayerProfile) => void;
  onGoLogin: () => void;
  onBackHome: () => void;
}

export function RegisterPage({
  onSuccess,
  onGoLogin,
  onBackHome,
}: RegisterPageProps) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [avatarIndex, setAvatarIndex] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (username.trim().length < 3) {
      setError('Nama pemain minimal 3 karakter.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (password.length < 6) {
      setError('Kata sandi minimal 6 karakter.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setSubmitting(true);
    const res = await registerLocalUser({
      username,
      email,
      password,
      avatarIndex,
    });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }
    onSuccess(res.profile);
  };

  return (
    <section className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-2 bg-[#0D0419]">
      {/* Left: Full-height Form Surface */}
      <div className="min-h-screen w-full flex flex-col justify-between bg-[#0F051E] px-6 sm:px-12 lg:px-16 py-8">
        <div className="flex items-center justify-between">
          <button type="button" onClick={onBackHome} className="cursor-pointer">
            <BrandMark />
          </button>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 text-sm font-medium text-purple-200 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </button>
        </div>

        <div className="w-full max-w-md mx-auto py-8">
          <div className="mb-7">
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
              Daftar Akun Gratis
            </h1>
            <p className="text-sm text-purple-200/80 mt-2">
              Buat profil pemain untuk menyimpan favorit dan rekor terbaik di semua game.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="reg-username" className="block text-sm font-semibold text-purple-100 mb-1.5">
                Nama Pemain
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-purple-300/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-username"
                  type="text"
                  maxLength={18}
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError('');
                  }}
                  placeholder="Contoh: RakaArcade"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#180A2E] border border-fuchsia-400/30 text-sm text-white placeholder:text-purple-400/60 focus:outline-none focus:border-fuchsia-400 transition-colors"
                />
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-sm font-semibold text-purple-100 mb-1.5">
                Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-purple-300/75 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="nama@email.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#180A2E] border border-fuchsia-400/30 text-sm text-white placeholder:text-purple-400/60 focus:outline-none focus:border-fuchsia-400 transition-colors"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="reg-password" className="block text-sm font-semibold text-purple-100 mb-1.5">
                  Kata Sandi
                </label>
                <div className="relative">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="Min. 6 karakter"
                    className="w-full pl-3.5 pr-9 py-3 rounded-xl bg-[#180A2E] border border-fuchsia-400/30 text-sm text-white placeholder:text-purple-400/60 focus:outline-none focus:border-fuchsia-400 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-purple-300 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-sm font-semibold text-purple-100 mb-1.5">
                  Ulangi Sandi
                </label>
                <input
                  id="reg-confirm"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="Ketik ulang"
                  className="w-full px-3.5 py-3 rounded-xl bg-[#180A2E] border border-fuchsia-400/30 text-sm text-white placeholder:text-purple-400/60 focus:outline-none focus:border-fuchsia-400 transition-colors"
                />
              </div>
            </div>

            <div>
              <span className="block text-sm font-semibold text-purple-100 mb-2">
                Pilih Warna Avatar
              </span>
              <div className="grid grid-cols-3 gap-2">
                {AVATAR_OPTIONS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    onClick={() => setAvatarIndex(av.id)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                      avatarIndex === av.id
                        ? 'bg-[#2E1454] border-yellow-300 text-white'
                        : 'bg-[#180A2E] border-purple-500/25 text-purple-200 hover:border-fuchsia-400/60'
                    }`}
                  >
                    <span className={`w-5 h-5 rounded-full bg-gradient-to-br ${av.bg} shrink-0`} />
                    <span>{av.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div role="alert" className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-xs text-rose-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] hover:from-[#D946EF] hover:to-[#A855F7] text-white font-bold text-sm shadow-lg shadow-fuchsia-700/30 transition-all cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Membuat Akun...' : 'Buat Akun Sekarang'}
            </button>
          </form>

          <div className="mt-7 pt-5 border-t border-fuchsia-500/20 text-center text-sm text-purple-200/85">
            Sudah punya akun?{' '}
            <button
              type="button"
              onClick={onGoLogin}
              className="font-bold text-yellow-300 hover:text-yellow-200 cursor-pointer"
            >
              Masuk di sini
            </button>
          </div>
        </div>

        <p className="text-xs text-purple-300/60 text-center">
          FreePlay Arcade · 100% Game Browser Gratis
        </p>
      </div>

      {/* Right: Full-bleed Visual Panel */}
      <div className="relative hidden lg:flex flex-col justify-end p-12 overflow-hidden bg-[#120524] min-h-screen">
        <img
          src={HERO_IMAGES.puzzleRealm}
          alt="Ilustrasi dunia puzzle FreePlay Arcade"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0D0419]/95 via-[#1A0633]/55 to-[#120524]/30" />
        <div className="relative z-10 max-w-lg">
          <p className="text-xs font-bold text-yellow-300 tracking-wider uppercase">
            Gabung Komunitas Santai
          </p>
          <h2 className="font-display text-4xl xl:text-5xl font-extrabold text-white mt-3 leading-[1.1] text-balance">
            Simpan Rekor & Favorit Tanpa Biaya
          </h2>
          <p className="text-base text-purple-100/85 mt-4 leading-relaxed">
            Kumpulkan lencana bermain di 12 game gratis mulai dari arcade klasik hingga puzzle asah otak.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* PROFILE PAGE                                                       */
/* ------------------------------------------------------------------ */
interface ProfilePageProps {
  profile: PlayerProfile;
  stats: LocalStats;
  onUpdateProfile: (profile: PlayerProfile) => void;
  onLogout: () => void;
  onPlayGame: (gameId: GameId) => void;
  onBackHome: () => void;
}

export function ProfilePage({
  profile,
  stats,
  onUpdateProfile,
  onLogout,
  onPlayGame,
  onBackHome,
}: ProfilePageProps) {
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio);
  const [avatarIndex, setAvatarIndex] = useState(profile.avatarIndex);
  const [savedNotice, setSavedNotice] = useState(false);

  const favoriteGames = useMemo(
    () => GAMES.filter((g) => stats.favorites.includes(g.id)),
    [stats.favorites]
  );

  const recentGames = useMemo(
    () =>
      stats.recentGames
        .map((id) => GAMES.find((g) => g.id === id))
        .filter((g): g is (typeof GAMES)[number] => Boolean(g))
        .slice(0, 4),
    [stats.recentGames]
  );

  const scoresCount = Object.keys(stats.highScores).length;

  const badges = [
    {
      id: 'first-play',
      title: 'Pemain Baru',
      desc: 'Mainkan minimal 1 sesi game',
      unlocked: stats.totalPlays >= 1,
    },
    {
      id: 'explorer',
      title: 'Penjelajah Arcade',
      desc: 'Cetak skor di 3 game berbeda',
      unlocked: scoresCount >= 3,
    },
    {
      id: 'collector',
      title: 'Kolektor Favorit',
      desc: 'Simpan minimal 3 game favorit',
      unlocked: stats.favorites.length >= 3,
    },
    {
      id: 'veteran',
      title: 'Bintang FreePlay',
      desc: 'Mainkan total 10 sesi game',
      unlocked: stats.totalPlays >= 10,
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = username.trim();
    if (cleaned.length < 3) return;
    const updated: PlayerProfile = {
      ...profile,
      username: cleaned,
      bio: bio.trim() || 'Pemain FreePlay Arcade',
      avatarIndex,
    };
    updateLocalUserProfile(updated);
    onUpdateProfile(updated);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2400);
  };

  return (
    <section className="max-w-[1140px] mx-auto px-4 sm:px-6 py-8 md:py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-medium text-purple-200 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Beranda
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Keluar Akun
        </button>
      </div>

      {/* Profile Header Card */}
      <div className="rounded-2xl bg-gradient-to-r from-[#230945] via-[#370E63] to-[#230945] border border-fuchsia-400/40 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <div
            className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${
              AVATAR_OPTIONS[profile.avatarIndex]?.bg ?? AVATAR_OPTIONS[0].bg
            } border-2 border-yellow-300/70 flex items-center justify-center shadow-lg shrink-0`}
          >
            <Gamepad2 className="w-10 h-10 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              {profile.username}
            </h1>
            <p className="text-sm text-purple-200/85 mt-0.5">{profile.bio}</p>
            <p className="text-xs text-purple-300/80 mt-2 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                {profile.email}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                Bergabung {profile.joinedAt}
              </span>
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full md:w-auto">
          <div className="px-4 py-3 rounded-xl bg-[#120524]/75 border border-fuchsia-500/25 text-center">
            <p className="font-mono text-xl font-bold text-white tabular-nums">{stats.totalPlays}</p>
            <p className="text-[11px] text-purple-300">Sesi Main</p>
          </div>
          <div className="px-4 py-3 rounded-xl bg-[#120524]/75 border border-fuchsia-500/25 text-center">
            <p className="font-mono text-xl font-bold text-yellow-300 tabular-nums">{scoresCount}/12</p>
            <p className="text-[11px] text-purple-300">Rekor Skor</p>
          </div>
          <div className="px-4 py-3 rounded-xl bg-[#120524]/75 border border-fuchsia-500/25 text-center">
            <p className="font-mono text-xl font-bold text-pink-300 tabular-nums">{stats.favorites.length}</p>
            <p className="text-[11px] text-purple-300">Favorit</p>
          </div>
          <div className="px-4 py-3 rounded-xl bg-[#120524]/75 border border-fuchsia-500/25 text-center">
            <p className="font-mono text-xl font-bold text-emerald-300 tabular-nums">{unlockedCount}/4</p>
            <p className="text-[11px] text-purple-300">Lencana</p>
          </div>
        </div>
      </div>

      {/* Main 2-column content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Edit Profile Form */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 p-6 space-y-4 h-fit"
        >
          <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <User className="w-5 h-5 text-fuchsia-300" />
            Edit Profil Pemain
          </h2>

          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-purple-200 mb-1.5">
              Nama Pemain
            </label>
            <input
              id="prof-name"
              type="text"
              maxLength={18}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F051E] border border-fuchsia-400/30 text-sm text-white focus:outline-none focus:border-fuchsia-400"
            />
          </div>

          <div>
            <label htmlFor="prof-bio" className="block text-xs font-semibold text-purple-200 mb-1.5">
              Bio Singkat
            </label>
            <textarea
              id="prof-bio"
              rows={3}
              maxLength={120}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#0F051E] border border-fuchsia-400/30 text-sm text-white focus:outline-none focus:border-fuchsia-400 resize-none"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-purple-200 mb-2">
              Warna Avatar
            </span>
            <div className="grid grid-cols-3 gap-2">
              {AVATAR_OPTIONS.map((av) => (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => setAvatarIndex(av.id)}
                  className={`flex items-center gap-1.5 p-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                    avatarIndex === av.id
                      ? 'bg-[#2E1454] border-yellow-300 text-white'
                      : 'bg-[#120624] border-purple-500/25 text-purple-200 hover:border-fuchsia-400/60'
                  }`}
                >
                  <span className={`w-4 h-4 rounded-full bg-gradient-to-br ${av.bg} shrink-0`} />
                  <span>{av.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] hover:from-[#D946EF] text-white font-semibold text-sm cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Simpan Profil
          </button>

          {savedNotice && (
            <p className="text-xs text-emerald-300 text-center">
              Perubahan profil berhasil disimpan.
            </p>
          )}
        </form>

        {/* Right: Badges, Favorites, Recent & Scores */}
        <div className="lg:col-span-2 space-y-6">
          {/* Lencana Arcade */}
          <div className="rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 p-6">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2 mb-4">
              <Award className="w-5 h-5 text-yellow-300" />
              Lencana Bermain
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className={`p-4 rounded-xl border flex items-center gap-3 ${
                    badge.unlocked
                      ? 'bg-[#261047] border-yellow-300/45'
                      : 'bg-[#120624] border-purple-500/20 opacity-60'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      badge.unlocked
                        ? 'bg-yellow-400/20 text-yellow-300'
                        : 'bg-purple-900/40 text-purple-400'
                    }`}
                  >
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{badge.title}</p>
                    <p className="text-xs text-purple-200/80">{badge.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Game Favorit */}
          <div className="rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 p-6">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2 mb-4">
              <Heart className="w-5 h-5 text-pink-400" />
              Game Favorit ({favoriteGames.length})
            </h2>
            {favoriteGames.length === 0 ? (
              <p className="text-sm text-purple-200/75">
                Belum ada game favorit. Tekan ikon hati di katalog untuk menambahkannya.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {favoriteGames.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onPlayGame(g.id)}
                    className="group rounded-xl overflow-hidden bg-[#120624] border border-fuchsia-500/20 hover:border-fuchsia-400/70 text-left transition-colors cursor-pointer"
                  >
                    <div className="aspect-[4/3] overflow-hidden relative">
                      <GameArtwork game={g} />
                      <div className="absolute inset-0 bg-[#0D0419]/0 group-hover:bg-[#0D0419]/45 transition-colors flex items-center justify-center">
                        <Play className="w-7 h-7 text-white opacity-0 group-hover:opacity-100 transition-opacity fill-current" />
                      </div>
                    </div>
                    <div className="p-2.5">
                      <p className="text-xs font-bold text-white truncate">{g.title}</p>
                      <p className="text-[11px] text-purple-300/80">{g.categoryLabel}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Riwayat Terakhir Dimainkan */}
          {recentGames.length > 0 && (
            <div className="rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 p-6">
              <h2 className="font-display text-lg font-bold text-white mb-4">
                Terakhir Dimainkan
              </h2>
              <div className="flex flex-wrap gap-2.5">
                {recentGames.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onPlayGame(g.id)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#250F45] hover:bg-[#361763] border border-fuchsia-400/30 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 text-fuchsia-300 fill-current" />
                    {g.title}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Tabel Rekor Pribadi */}
          <div className="rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 p-6">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2 mb-4">
              <Trophy className="w-5 h-5 text-yellow-300" />
              Rekor Skor Pribadi
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-fuchsia-500/20 text-xs text-purple-300">
                    <th className="py-2 pr-3 font-semibold">Game</th>
                    <th className="py-2 px-3 font-semibold text-right">Dimainkan</th>
                    <th className="py-2 px-3 font-semibold text-right">Rekor Kamu</th>
                    <th className="py-2 pl-3 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-fuchsia-500/10">
                  {GAMES.map((g) => (
                    <tr key={g.id} className="hover:bg-white/[0.03]">
                      <td className="py-2.5 pr-3 font-medium text-white whitespace-nowrap">
                        {g.title}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-purple-200">
                        {stats.playCounts[g.id] ?? 0}x
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-300">
                        {stats.highScores[g.id] !== undefined
                          ? `${stats.highScores[g.id]} ${g.scoreUnit}`
                          : '—'}
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => onPlayGame(g.id)}
                          className="text-xs font-bold text-fuchsia-300 hover:text-yellow-300 cursor-pointer"
                        >
                          Main
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
