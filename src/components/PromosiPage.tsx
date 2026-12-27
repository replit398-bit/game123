import { useState, useId } from 'react';
import {
  ArrowLeft,
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Crown,
  Flame,
  Gamepad2,
  Gift,
  HelpCircle,
  Play,
  RotateCw,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import type { GameId, PlayerProfile } from '../types/game';
import type { RewardsState } from '../utils/arcadeRewards';
import { sfx } from '../utils/sound';

interface PromosiPageProps {
  profile: PlayerProfile | null;
  rewards: RewardsState;
  muted: boolean;
  onUpdateRewards: (updater: (prev: RewardsState) => RewardsState) => void;
  onPlayGame: (gameId: GameId) => void;
  onBackHome: () => void;
  onShowToast: (msg: string) => void;
}

type PromoTab = 'semua' | 'turnamen' | 'harian' | 'tantangan';

interface PromoItem {
  id: string;
  tab: 'turnamen' | 'harian' | 'tantangan';
  title: string;
  badge: string;
  badgeColor: string;
  description: string;
  rewardText: string;
  expiresIn: string;
  gameId?: GameId;
  claimed?: boolean;
}

const WHEEL_SECTORS = [
  { label: '50 Koin', value: 50, color: '#9333EA', textColor: '#FFFFFF' },
  { label: '100 Koin', value: 100, color: '#C026D3', textColor: '#FFFFFF' },
  { label: '2x Boost', value: 'boost', color: '#3B82F6', textColor: '#FFFFFF' },
  { label: '250 Koin', value: 250, color: '#10B981', textColor: '#FFFFFF' },
  { label: 'Badge Star', value: 'badge', color: '#F59E0B', textColor: '#000000' },
  { label: '500 Koin', value: 500, color: '#EC4899', textColor: '#FFFFFF' },
  { label: 'Neon Glow', value: 'glow', color: '#8B5CF6', textColor: '#FFFFFF' },
  { label: '1.000 Koin', value: 1000, color: '#FACC15', textColor: '#000000' },
];

export function PromosiPage({
  profile,
  rewards,
  muted,
  onUpdateRewards,
  onPlayGame,
  onBackHome,
  onShowToast,
}: PromosiPageProps) {
  const [activeTab, setActiveTab] = useState<PromoTab>('semua');
  const [wheelRotation, setWheelRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [lastSpinResult, setLastSpinResult] = useState<string | null>(null);

  const filterId = useId();

  const isTodayClaimed = (() => {
    if (!rewards.lastDailyClaim) return false;
    const today = new Date().toISOString().slice(0, 10);
    return rewards.lastDailyClaim === today;
  })();

  const streakRewards = [
    { day: 1, coins: 50, label: 'Hari 1' },
    { day: 2, coins: 100, label: 'Hari 2' },
    { day: 3, coins: 150, label: 'Hari 3' },
    { day: 4, coins: 200, label: 'Hari 4' },
    { day: 5, coins: 250, label: 'Hari 5' },
    { day: 6, coins: 350, label: 'Hari 6' },
    { day: 7, coins: 1000, label: 'Hari 7', special: true },
  ];

  const handleClaimDailyStreak = () => {
    if (isTodayClaimed) {
      onShowToast('Kamu sudah mengklaim bonus harian hari ini! Kembali besok ya.');
      return;
    }
    sfx.win(muted);
    const today = new Date().toISOString().slice(0, 10);
    const nextStreak = (rewards.dailyStreak % 7) + 1;
    const rewardItem = streakRewards[rewards.dailyStreak - 1] ?? streakRewards[0];
    const earned = rewardItem.coins;

    onUpdateRewards((prev) => ({
      ...prev,
      coins: prev.coins + earned,
      dailyStreak: nextStreak,
      lastDailyClaim: today,
    }));
    onShowToast(`Selamat! Berhasil klaim +${earned} Koin Arcade untuk Hari ${rewards.dailyStreak}! 🎉`);
  };

  const handleSpinWheel = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    setLastSpinResult(null);
    sfx.click(muted);

    // Pick random sector index
    const sectorCount = WHEEL_SECTORS.length;
    const winningIndex = Math.floor(Math.random() * sectorCount);
    const sectorAngle = 360 / sectorCount;
    // Rotate 5 to 7 full circles + offset to winning slice center
    const extraRounds = 5 + Math.floor(Math.random() * 3);
    const targetAngle =
      wheelRotation +
      extraRounds * 360 +
      (360 - (winningIndex * sectorAngle + sectorAngle / 2));

    setWheelRotation(targetAngle);

    setTimeout(() => {
      setIsSpinning(false);
      sfx.win(muted);
      const winner = WHEEL_SECTORS[winningIndex];
      let msg = '';
      if (typeof winner.value === 'number') {
        const coinVal = winner.value;
        onUpdateRewards((prev) => ({ ...prev, coins: prev.coins + coinVal }));
        msg = `Kamu memenangkan ${winner.label}! Ditambahkan ke saldo koin.`;
      } else {
        onUpdateRewards((prev) => ({ ...prev, coins: prev.coins + 200 }));
        msg = `Kamu memenangkan Hadiah Spesial: ${winner.label}! (+200 Koin Ekstra)`;
      }
      setLastSpinResult(msg);
      onShowToast(`🎉 ${msg}`);
    }, 4000);
  };

  const handleClaimPromo = (promoId: string, rewardAmount: number, promoTitle: string) => {
    if (rewards.claimedPromos.includes(promoId)) {
      onShowToast(`Kamu sudah mengklaim ${promoTitle}.`);
      return;
    }
    sfx.win(muted);
    onUpdateRewards((prev) => ({
      ...prev,
      coins: prev.coins + rewardAmount,
      claimedPromos: [...prev.claimedPromos, promoId],
    }));
    onShowToast(`Berhasil klaim promo "${promoTitle}": +${rewardAmount} Koin Arcade!`);
  };

  const promoCards: PromoItem[] = [
    {
      id: 'promo-cup-1',
      tab: 'turnamen',
      title: 'Piala Raja Arcade Mingguan',
      badge: 'Turnamen Resmi',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
      description:
        'Cetak rekor tertinggi di Neon Snake dan Brick Breaker minggu ini. 3 Pemain teratas memenangkan Lencana Juara Emas & 5.000 Koin!',
      rewardText: 'Total Hadiah: 10.000 Koin + Trofi Emas',
      expiresIn: 'Sisa 3 Hari',
      gameId: 'neon-snake',
    },
    {
      id: 'promo-reflex-rush',
      tab: 'tantangan',
      title: 'Tantangan Refleks Kilat (Reaction Time)',
      badge: 'Tantangan Khusus',
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
      description:
        'Sentuh target reaksi di bawah 220 milidetik untuk membuktikan refleks secepat kilat dan klaim lencana Lightning Reflex!',
      rewardText: 'Hadiah: +350 Koin & Lencana Petir',
      expiresIn: 'Sisa 5 Hari',
      gameId: 'reaction-time',
    },
    {
      id: 'promo-weekend-boost',
      tab: 'harian',
      title: 'Weekend XP & Koin Rush 2X',
      badge: 'Event Aktif',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
      description:
        'Mainkan game apa saja sepanjang akhir pekan. Semua skor dan sesi bermain dihitung ganda untuk statistik profilmu!',
      rewardText: 'Multiplikator: 2x Skor & Bonus Koin',
      expiresIn: 'Aktif Setiap Sabtu-Minggu',
      gameId: 'brick-breaker',
    },
    {
      id: 'promo-community-milestone',
      tab: 'tantangan',
      title: 'Target Komunitas: 50.000 Sesi Main',
      badge: 'Komunitas FreePlay',
      badgeColor: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/40',
      description:
        'Saat seluruh pemain mencapai 50.000 sesi game gratis, mode rahasia retro minigames akan dibuka secara otomatis untuk semua orang!',
      rewardText: 'Progress: 42.850 / 50.000 Sesi (85%)',
      expiresIn: 'Target Akhir Bulan',
    },
    {
      id: 'promo-starter-pack',
      tab: 'harian',
      title: 'Paket Pemain Baru (Starter Pack)',
      badge: 'Sekali Klaim',
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-400/40',
      description:
        'Bonus selamat datang untuk anggota baru FreePlay Arcade! Dapatkan suntikan koin awal untuk menyesuaikan profil dan memutar roda harian.',
      rewardText: 'Hadiah: +500 Koin Arcade Gratis',
      expiresIn: 'Berlaku Selamanya',
      claimed: rewards.claimedPromos.includes('promo-starter-pack'),
    },
    {
      id: 'promo-puzzle-master',
      tab: 'turnamen',
      title: 'Liga Otak 2048 Nova',
      badge: 'Puzzle Master',
      badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40',
      description:
        'Capai ubin angka 1024 atau 2048 di 2048 Nova untuk dinobatkan sebagai Grandmaster Logika minggu ini.',
      rewardText: 'Hadiah: +400 Koin & Gelar Master',
      expiresIn: 'Sisa 4 Hari',
      gameId: 'game-2048',
    },
  ];

  const filteredCards = promoCards.filter((card) => {
    if (activeTab === 'semua') return true;
    return card.tab === activeTab;
  });

  return (
    <div className="min-h-screen bg-[#0D0419] text-[#F5EFFC] pb-20">
      {/* Top Banner / Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#2B0B52] via-[#1A0733] to-[#0D0419] border-b border-fuchsia-500/25 pt-8 pb-12">
        {/* Neon Glow orbs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-fuchsia-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 right-1/4 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-[1140px] mx-auto px-4 sm:px-6">
          {/* Breadcrumb / Back Navigation */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-purple-200 hover:text-white border border-fuchsia-400/20 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Lobi
            </button>

            {/* Current Player Coin HUD */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#180A2E] border border-yellow-400/40 shadow-lg">
              <Coins className="w-4 h-4 text-yellow-300" />
              <span className="text-xs text-purple-200">Koin Kamu:</span>
              <strong className="text-sm font-mono text-yellow-300 tabular-nums">
                {rewards.coins.toLocaleString('id-ID')}
              </strong>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-fuchsia-500/20 to-purple-500/20 border border-fuchsia-400/30 text-xs font-bold text-fuchsia-300 mb-3">
                <Gift className="w-3.5 h-3.5 text-fuchsia-400" />
                <span>PUSAT PROMOSI & BONUS ARCADE 100% GRATIS</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
                Klaim Hadiah & Ikuti <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-pink-400 to-fuchsia-400">Turnamen Juara</span>
              </h1>
              <p className="text-sm sm:text-base text-purple-200/80 mt-2.5 max-w-2xl leading-relaxed">
                Nikmati bonus harian tanpa deposit! Putar Roda Keberuntungan harian, kumpulkan Koin Arcade, dan panjat papan klasemen piala bergilir mingguan.
              </p>
            </div>

            <div className="shrink-0 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleClaimDailyStreak}
                disabled={isTodayClaimed}
                className={`inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm shadow-xl transition-all ${
                  isTodayClaimed
                    ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 cursor-default'
                    : 'bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-[#190633] cursor-pointer active:scale-95 shadow-yellow-500/20'
                }`}
              >
                {isTodayClaimed ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Bonus Hari Ini Diklaim
                  </>
                ) : (
                  <>
                    <Flame className="w-4 h-4 fill-current text-orange-600" />
                    Klaim Bonus Hari {rewards.dailyStreak}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-10 space-y-12">
        {/* SECTION 1: Daily Login Streak Banner */}
        <section className="rounded-2xl bg-gradient-to-br from-[#1C0A36] to-[#120524] border border-fuchsia-500/30 p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-300" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Absensi Harian (Daily Login Streak)
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-purple-200/80 mt-1">
                Klaim koin setiap hari berturut-turut! Capai Hari ke-7 untuk mendapatkan jackpot 1.000 Koin.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-purple-900/40 border border-fuchsia-400/30 text-xs">
              <span className="text-purple-300">Streak Saat Ini:</span>
              <strong className="text-yellow-300 font-bold text-sm">
                Hari ke-{rewards.dailyStreak} dari 7
              </strong>
            </div>
          </div>

          {/* 7 Days Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {streakRewards.map((item) => {
              const isPast = item.day < rewards.dailyStreak;
              const isCurrent = item.day === rewards.dailyStreak;
              const isFuture = item.day > rewards.dailyStreak;

              return (
                <div
                  key={item.day}
                  className={`relative rounded-xl p-3.5 flex flex-col items-center text-center transition-all border ${
                    isPast
                      ? 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                      : isCurrent
                      ? 'bg-gradient-to-b from-fuchsia-900/40 to-purple-900/50 border-yellow-400/80 shadow-lg shadow-fuchsia-500/20 scale-[1.02]'
                      : 'bg-[#140628]/60 border-fuchsia-500/15 text-purple-400/60'
                  }`}
                >
                  {item.special && (
                    <span className="absolute -top-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-[#1A082D] text-[9px] font-extrabold uppercase tracking-wide">
                      Jackpot
                    </span>
                  )}
                  <span className="text-[11px] font-semibold text-purple-300 mb-1">
                    {item.label}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center my-1">
                    {item.special ? (
                      <Crown className="w-5 h-5 text-yellow-300 animate-pulse" />
                    ) : (
                      <Coins className={`w-5 h-5 ${isCurrent ? 'text-yellow-300' : isPast ? 'text-emerald-400' : 'text-purple-400'}`} />
                    )}
                  </div>
                  <strong className="text-sm font-mono text-white tabular-nums">
                    +{item.coins}
                  </strong>
                  <span className="text-[10px] text-purple-300/80 mt-0.5">Koin</span>

                  <div className="mt-2.5">
                    {isPast ? (
                      <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> Diklaim
                      </span>
                    ) : isCurrent ? (
                      <button
                        type="button"
                        onClick={handleClaimDailyStreak}
                        disabled={isTodayClaimed}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                          isTodayClaimed
                            ? 'bg-emerald-800/40 text-emerald-300 cursor-default'
                            : 'bg-yellow-400 hover:bg-yellow-300 text-black shadow-md'
                        }`}
                      >
                        {isTodayClaimed ? 'Selesai' : 'Klaim'}
                      </button>
                    ) : (
                      <span className="text-[10px] text-purple-400/60">Terkunci</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 2: Lucky Spin Wheel Mini-Game */}
        <section className="rounded-2xl bg-[#17092B] border border-fuchsia-500/25 p-6 sm:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Description & Prize List */}
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-400/15 border border-yellow-400/30 text-xs font-bold text-yellow-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>RODA KEBERUNTUNGAN ARCADE (LUCKY WHEEL)</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                Putar Roda & Bawa Pulang Hadiah Acak!
              </h2>
              <p className="text-sm text-purple-200/80 leading-relaxed">
                Uji keberuntunganmu! Setiap putaran dijamin mendapatkan hadiah langsung berupa koin arcade, pengali skor 2x, atau lencana profil eksklusif.
              </p>

              {/* Prize list chips */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                {WHEEL_SECTORS.map((sec, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-[#1F0A38] border border-fuchsia-500/20 text-center"
                  >
                    <span className="block text-xs font-bold text-white truncate">
                      {sec.label}
                    </span>
                  </div>
                ))}
              </div>

              {lastSpinResult && (
                <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-200 text-xs flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>{lastSpinResult}</span>
                </div>
              )}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSpinWheel}
                  disabled={isSpinning}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl font-display font-extrabold text-sm uppercase tracking-wider text-[#18052B] transition-transform active:scale-95 shadow-xl ${
                    isSpinning
                      ? 'bg-purple-400/50 cursor-not-allowed text-purple-900'
                      : 'bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 hover:from-amber-300 hover:to-yellow-200 shadow-yellow-500/20 cursor-pointer'
                  }`}
                >
                  <RotateCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
                  {isSpinning ? 'Memutar Roda...' : 'Putar Roda Sekarang (Gratis)'}
                </button>
              </div>
            </div>

            {/* Right Wheel Graphic / SVG Canvas */}
            <div className="lg:col-span-6 flex flex-col items-center justify-center">
              <div className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
                {/* Fixed Needle Indicator pointing down */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20 flex flex-col items-center pointer-events-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)]">
                  <div className="w-6 h-8 bg-gradient-to-b from-yellow-300 to-amber-500 [clip-path:polygon(50%_100%,0%_0%,100%_0%)]" />
                </div>

                {/* Spinning Wheel Container */}
                <div
                  className="w-full h-full rounded-full border-4 border-yellow-400/80 shadow-[0_0_40px_rgba(192,38,211,0.5)] overflow-hidden transition-transform ease-out"
                  style={{
                    transform: `rotate(${wheelRotation}deg)`,
                    transitionDuration: isSpinning ? '4000ms' : '0ms',
                  }}
                >
                  <svg viewBox="0 0 100 100" className="w-full h-full">
                    {WHEEL_SECTORS.map((sector, i) => {
                      const total = WHEEL_SECTORS.length;
                      const angle = 360 / total;
                      const startAngle = i * angle;
                      const endAngle = (i + 1) * angle;

                      const x1 = 50 + 50 * Math.cos((Math.PI * (startAngle - 90)) / 180);
                      const y1 = 50 + 50 * Math.sin((Math.PI * (startAngle - 90)) / 180);
                      const x2 = 50 + 50 * Math.cos((Math.PI * (endAngle - 90)) / 180);
                      const y2 = 50 + 50 * Math.sin((Math.PI * (endAngle - 90)) / 180);

                      const midAngle = startAngle + angle / 2;
                      const textRadius = 32;
                      const tx = 50 + textRadius * Math.cos((Math.PI * (midAngle - 90)) / 180);
                      const ty = 50 + textRadius * Math.sin((Math.PI * (midAngle - 90)) / 180);

                      return (
                        <g key={i}>
                          <path
                            d={`M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`}
                            fill={sector.color}
                            stroke="#180A2E"
                            strokeWidth="0.8"
                          />
                          <text
                            x={tx}
                            y={ty}
                            fill={sector.textColor}
                            fontSize="4.2"
                            fontWeight="bold"
                            textAnchor="middle"
                            dominantBaseline="central"
                            transform={`rotate(${midAngle + 90}, ${tx}, ${ty})`}
                          >
                            {sector.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Center Hub */}
                <button
                  type="button"
                  onClick={handleSpinWheel}
                  disabled={isSpinning}
                  aria-label="Putar roda keberuntungan"
                  className="absolute z-10 w-16 h-16 rounded-full bg-gradient-to-tr from-yellow-500 to-amber-300 border-2 border-white text-black font-display font-extrabold text-xs flex items-center justify-center shadow-2xl hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                >
                  SPIN
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Promo Cards with Filter Tabs */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-white">
                Daftar Event & Promosi Pilihan
              </h2>
              <p className="text-xs sm:text-sm text-purple-200/80 mt-0.5">
                Pilih kategori promosi untuk melihat turnamen mingguan, bonus gratis, atau misi komunitas.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#180A2E] border border-fuchsia-500/20 overflow-x-auto scrollbar-none">
              {(
                [
                  { id: 'semua', label: 'Semua Promo' },
                  { id: 'turnamen', label: 'Turnamen' },
                  { id: 'harian', label: 'Bonus Harian' },
                  { id: 'tantangan', label: 'Tantangan' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-fuchsia-600 text-white shadow'
                      : 'text-purple-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCards.map((card) => {
              const isClaimed = card.claimed || rewards.claimedPromos.includes(card.id);

              return (
                <article
                  key={card.id}
                  className="rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 hover:border-fuchsia-400/60 p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_30px_-10px_rgba(192,38,211,0.4)]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${card.badgeColor}`}
                      >
                        {card.badge}
                      </span>
                      <span className="text-[11px] font-mono text-purple-300 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {card.expiresIn}
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-white mb-2 leading-snug">
                      {card.title}
                    </h3>
                    <p className="text-xs text-purple-200/80 leading-relaxed mb-4">
                      {card.description}
                    </p>
                  </div>

                  <div className="space-y-4 pt-4 border-t border-fuchsia-500/15">
                    <div className="flex items-center gap-2 text-xs font-bold text-yellow-300">
                      <Award className="w-4 h-4 text-yellow-400 shrink-0" />
                      <span>{card.rewardText}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      {card.gameId ? (
                        <button
                          type="button"
                          onClick={() => onPlayGame(card.gameId!)}
                          className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] hover:from-[#D946EF] hover:to-[#A855F7] text-white text-xs font-bold transition-transform active:scale-95 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Ikuti & Mainkan
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleClaimPromo(card.id, 500, card.title)}
                          disabled={isClaimed}
                          className={`w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-transform active:scale-95 ${
                            isClaimed
                              ? 'bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 cursor-default'
                              : 'bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 text-black cursor-pointer'
                          }`}
                        >
                          {isClaimed ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                              Sudah Diklaim
                            </>
                          ) : (
                            <>
                              <Gift className="w-3.5 h-3.5" />
                              Klaim Bonus Ini
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* SECTION 4: Terms & FAQ Accordion */}
        <section className="rounded-2xl bg-[#140626] border border-fuchsia-500/20 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 mb-4">
            <HelpCircle className="w-5 h-5 text-fuchsia-400" />
            <h3 className="font-display text-lg font-bold text-white">
              Syarat & Ketentuan Promosi FreePlay
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-purple-200/80 leading-relaxed">
            <div className="p-4 rounded-xl bg-[#1C0A36] border border-fuchsia-500/15">
              <strong className="text-white block mb-1">100% Gratis & Adil</strong>
              Semua bonus, event, dan koin di FreePlay Arcade murni untuk hiburan game browser tanpa sistem top-up berbayar.
            </div>
            <div className="p-4 rounded-xl bg-[#1C0A36] border border-fuchsia-500/15">
              <strong className="text-white block mb-1">Penyimpanan Lokal</strong>
              Koin dan hadiah yang kamu dapatkan disimpan di browser tokomu dan disinkronkan ke profil akun lokalmu.
            </div>
            <div className="p-4 rounded-xl bg-[#1C0A36] border border-fuchsia-500/15">
              <strong className="text-white block mb-1">Reset Harian 00:00</strong>
              Absensi harian dan putaran roda keberuntungan di-reset otomatis setiap hari pukul 00:00 WIB.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
