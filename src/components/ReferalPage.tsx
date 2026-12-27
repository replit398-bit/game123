import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  ChevronRight,
  Coins,
  Copy,
  Crown,
  Gift,
  HelpCircle,
  Share2,
  ShieldCheck,
  Sparkles,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import type { PlayerProfile } from '../types/game';
import type { ReferralFriend, RewardsState } from '../utils/arcadeRewards';
import { sfx } from '../utils/sound';

interface ReferalPageProps {
  profile: PlayerProfile | null;
  rewards: RewardsState;
  muted: boolean;
  onUpdateRewards: (updater: (prev: RewardsState) => RewardsState) => void;
  onBackHome: () => void;
  onShowToast: (msg: string) => void;
}

export function ReferalPage({
  profile,
  rewards,
  muted,
  onUpdateRewards,
  onBackHome,
  onShowToast,
}: ReferalPageProps) {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [inputFriendCode, setInputFriendCode] = useState('');
  const [redeemError, setRedeemError] = useState('');

  const referralCode = rewards.referralCode;
  const inviteUrl = `https://freeplay.arcade/?ref=${referralCode}`;

  const handleCopyCode = async () => {
    sfx.click(muted);
    try {
      await navigator.clipboard.writeText(referralCode);
      setCopiedCode(true);
      onShowToast(`Kode referal ${referralCode} berhasil disalin!`);
      setTimeout(() => setCopiedCode(false), 2400);
    } catch {
      onShowToast(`Kode referalmu: ${referralCode}`);
    }
  };

  const handleCopyLink = async () => {
    sfx.click(muted);
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setCopiedLink(true);
      onShowToast('Link undangan referal berhasil disalin ke clipboard!');
      setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      onShowToast(`Link: ${inviteUrl}`);
    }
  };

  const handleShare = (platform: 'wa' | 'telegram' | 'twitter') => {
    sfx.click(muted);
    const text = encodeURIComponent(
      `Mainkan 12 game arcade seru langsung di browser tanpa download di FreePlay Arcade! Pakai kode referalku "${referralCode}" untuk klaim bonus 250 koin gratis: ${inviteUrl}`
    );
    let url = '';
    if (platform === 'wa') {
      url = `https://api.whatsapp.com/send?text=${text}`;
    } else if (platform === 'telegram') {
      url = `https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${text}`;
    } else {
      url = `https://twitter.com/intent/tweet?text=${text}`;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const handleRedeemCode = (e: React.FormEvent) => {
    e.preventDefault();
    setRedeemError('');
    const code = inputFriendCode.trim().toUpperCase();

    if (!code) {
      setRedeemError('Masukkan kode referal temanmu terlebih dahulu.');
      return;
    }

    if (code === referralCode) {
      setRedeemError('Kamu tidak dapat menggunakan kodemu sendiri.');
      return;
    }

    if (rewards.claimedReferralBonus) {
      setRedeemError('Kamu sudah pernah mengklaim bonus referal selamat datang.');
      return;
    }

    sfx.win(muted);
    onUpdateRewards((prev) => ({
      ...prev,
      coins: prev.coins + 250,
      claimedReferralBonus: true,
    }));
    setInputFriendCode('');
    onShowToast('Selamat! Berhasil klaim +250 Koin bonus referal dari teman! 🎉');
  };

  const handleClaimFriendReward = (friendId: string, coinsReward: number) => {
    sfx.win(muted);
    onUpdateRewards((prev) => ({
      ...prev,
      coins: prev.coins + coinsReward,
      invitedFriends: prev.invitedFriends.map((f) =>
        f.id === friendId ? { ...f, rewardClaimed: true } : f
      ),
    }));
    onShowToast(`Berhasil klaim +${coinsReward} Koin dari temanmu!`);
  };

  const handleSimulateInvite = () => {
    sfx.pop(muted);
    const mockNames = ['Rian_Arcade', 'Laras_Gamer', 'Bima_Retro', 'Indah_Pixel', 'Reza_Sprint'];
    const mockGames = ['Neon Snake', 'Brick Breaker', '2048 Nova', 'Reaction Time', 'Flappy Orb'];
    const randomName = mockNames[Math.floor(Math.random() * mockNames.length)] + '_' + Math.floor(10 + Math.random() * 90);
    const randomGame = mockGames[Math.floor(Math.random() * mockGames.length)];

    const newFriend: ReferralFriend = {
      id: `f-${Date.now()}`,
      name: randomName,
      joinedAt: 'Baru saja bergabung',
      avatarIndex: Math.floor(Math.random() * 6),
      favoriteGame: randomGame,
      rewardClaimed: false,
      coinsReward: 200,
    };

    onUpdateRewards((prev) => ({
      ...prev,
      invitedFriends: [newFriend, ...prev.invitedFriends],
    }));
    onShowToast(`🎉 Teman baru bergabung: ${randomName}! Hadiah +200 Koin siap diklaim.`);
  };

  const totalFriends = rewards.invitedFriends.length;
  const pendingRewards = rewards.invitedFriends
    .filter((f) => !f.rewardClaimed)
    .reduce((acc, curr) => acc + curr.coinsReward, 0);

  const tiers = [
    {
      level: 1,
      name: 'Arcade Scout',
      friendsReq: '1 - 3 Teman',
      coinsPerFriend: 150,
      badge: 'Scout Badge',
      active: totalFriends <= 3,
    },
    {
      level: 2,
      name: 'Arcade Master',
      friendsReq: '4 - 10 Teman',
      coinsPerFriend: 250,
      badge: 'Neon Master Frame + 1.2x Boost',
      active: totalFriends > 3 && totalFriends <= 10,
    },
    {
      level: 3,
      name: 'Arcade Legend',
      friendsReq: '11 - 25 Teman',
      coinsPerFriend: 400,
      badge: 'Golden Glow Frame + VIP Cup',
      active: totalFriends > 10 && totalFriends <= 25,
    },
    {
      level: 4,
      name: 'Ultimate Champion',
      friendsReq: '26+ Teman',
      coinsPerFriend: 600,
      badge: 'Champion Trophy + Hall of Fame',
      active: totalFriends > 25,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0D0419] text-[#F5EFFC] pb-20">
      {/* Top Banner / Hero Header */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#250947] via-[#16062C] to-[#0D0419] border-b border-fuchsia-500/25 pt-8 pb-12">
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 left-1/4 w-96 h-96 bg-fuchsia-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-[1140px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4 mb-6">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-purple-200 hover:text-white border border-fuchsia-400/20 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kembali ke Lobi
            </button>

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
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-pink-500/20 to-fuchsia-500/20 border border-pink-400/30 text-xs font-bold text-pink-300 mb-3">
                <Users className="w-3.5 h-3.5 text-pink-400" />
                <span>PROGRAM REFERAL RESMI FREEPLAY ARCADE</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
                Ajak Teman Bermain, <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-pink-400 to-fuchsia-400">Raih Koin & Lencana</span>
              </h1>
              <p className="text-sm sm:text-base text-purple-200/80 mt-2.5 max-w-2xl leading-relaxed">
                Bagikan kode unikmu ke teman untuk menikmati 12 game browser gratis. Buka tingkatan komisi dari Arcade Scout hingga Ultimate Champion tanpa batas!
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={handleSimulateInvite}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] hover:from-[#D946EF] hover:to-[#A855F7] text-white font-bold text-xs sm:text-sm shadow-xl shadow-fuchsia-700/30 active:scale-95 transition-transform cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                Simulasi Ajak Teman
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-10 space-y-10">
        {/* SECTION 1: Referral Code & Link Box */}
        <section className="rounded-2xl bg-gradient-to-r from-[#1E093D] via-[#2D0F58] to-[#1E093D] border border-fuchsia-400/40 p-6 sm:p-8 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-yellow-300">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                <span>Kode Rujukan Pribadimu</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                Bagikan & Dapatkan Bonus Tanpa Syarat
              </h2>
              <p className="text-xs sm:text-sm text-purple-200/85 leading-relaxed">
                Temanmu akan mendapatkan 250 koin sambutan saat mendaftar atau memasukkan kodemu, dan kamu otomatis mendapatkan komisi koin setiap mereka aktif bermain!
              </p>

              {/* Code Display & 1-Click Copy */}
              <div className="flex flex-col sm:flex-row items-stretch gap-3 pt-2">
                <div className="flex-1 flex items-center justify-between px-4 py-3 rounded-xl bg-[#120524] border border-yellow-400/50">
                  <span className="font-mono text-lg sm:text-xl font-extrabold text-yellow-300 tracking-wider">
                    {referralCode}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-bold transition-transform active:scale-95 cursor-pointer"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Tersalin!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Salin Kode
                      </>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-purple-900/60 hover:bg-purple-800/80 border border-fuchsia-400/30 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-400" />
                      Link Tersalin
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      Salin Link Rujukan
                    </>
                  )}
                </button>
              </div>

              {/* Social Share Buttons */}
              <div className="pt-2 flex items-center gap-3">
                <span className="text-xs text-purple-300">Bagikan ke:</span>
                <button
                  type="button"
                  onClick={() => handleShare('wa')}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600/30 hover:bg-emerald-600/50 border border-emerald-500/40 text-emerald-300 text-xs font-semibold cursor-pointer transition-colors"
                >
                  WhatsApp
                </button>
                <button
                  type="button"
                  onClick={() => handleShare('telegram')}
                  className="px-3 py-1.5 rounded-lg bg-sky-600/30 hover:bg-sky-600/50 border border-sky-500/40 text-sky-300 text-xs font-semibold cursor-pointer transition-colors"
                >
                  Telegram
                </button>
                <button
                  type="button"
                  onClick={() => handleShare('twitter')}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-300 text-xs font-semibold cursor-pointer transition-colors"
                >
                  X (Twitter)
                </button>
              </div>
            </div>

            {/* Right Card: Redeem a Friend's Code */}
            <div className="lg:col-span-5 rounded-xl bg-[#140628]/90 border border-fuchsia-400/30 p-5 space-y-3.5">
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-pink-400" />
                <h3 className="font-display text-base font-bold text-white">
                  Punya Kode Dari Teman?
                </h3>
              </div>
              <p className="text-xs text-purple-200/80 leading-relaxed">
                Klaim bonus sambutan 250 koin arcade gratis dengan memasukkan kode referal temanmu di bawah ini:
              </p>

              <form onSubmit={handleRedeemCode} className="space-y-3">
                <input
                  type="text"
                  value={inputFriendCode}
                  onChange={(e) => setInputFriendCode(e.target.value)}
                  placeholder="Contoh: FP-BUDI-123"
                  disabled={rewards.claimedReferralBonus}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#1F0A38] border border-fuchsia-400/30 text-white placeholder:text-purple-400/50 text-sm font-mono focus:outline-none focus:border-yellow-400 disabled:opacity-50"
                />

                {redeemError && (
                  <p className="text-xs text-rose-400 font-medium">{redeemError}</p>
                )}

                <button
                  type="submit"
                  disabled={rewards.claimedReferralBonus}
                  className={`w-full py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    rewards.claimedReferralBonus
                      ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 cursor-default'
                      : 'bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 text-black shadow-md'
                  }`}
                >
                  {rewards.claimedReferralBonus
                    ? 'Bonus Selamat Datang Sudah Diklaim ✓'
                    : 'Klaim Bonus 250 Koin'}
                </button>
              </form>
            </div>
          </div>
        </section>

        {/* SECTION 2: 4 Key Stats HUD */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 p-5 flex flex-col justify-between">
            <span className="text-xs font-medium text-purple-300">Total Teman Bergabung</span>
            <div className="flex items-baseline justify-between mt-3">
              <strong className="text-2xl sm:text-3xl font-display font-extrabold text-white tabular-nums">
                {totalFriends}
              </strong>
              <Users className="w-5 h-5 text-fuchsia-400" />
            </div>
            <span className="text-[11px] text-purple-300/70 mt-1">Komunitas aktif</span>
          </div>

          <div className="rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 p-5 flex flex-col justify-between">
            <span className="text-xs font-medium text-purple-300">Koin Didapat</span>
            <div className="flex items-baseline justify-between mt-3">
              <strong className="text-2xl sm:text-3xl font-display font-extrabold text-yellow-300 tabular-nums font-mono">
                {(totalFriends * 250).toLocaleString('id-ID')}
              </strong>
              <Coins className="w-5 h-5 text-yellow-400" />
            </div>
            <span className="text-[11px] text-purple-300/70 mt-1">Dari komisi referal</span>
          </div>

          <div className="rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 p-5 flex flex-col justify-between">
            <span className="text-xs font-medium text-purple-300">Tingkat Ambassador</span>
            <div className="flex items-baseline justify-between mt-3">
              <strong className="text-lg sm:text-xl font-display font-extrabold text-pink-300">
                {totalFriends <= 3
                  ? 'Arcade Scout'
                  : totalFriends <= 10
                  ? 'Arcade Master'
                  : 'Arcade Legend'}
              </strong>
              <Crown className="w-5 h-5 text-pink-400" />
            </div>
            <span className="text-[11px] text-purple-300/70 mt-1">Level profilmu</span>
          </div>

          <div className="rounded-2xl bg-[#180A2E] border border-yellow-500/30 p-5 flex flex-col justify-between">
            <span className="text-xs font-medium text-yellow-300">Bonus Siap Klaim</span>
            <div className="flex items-baseline justify-between mt-3">
              <strong className="text-2xl sm:text-3xl font-display font-extrabold text-white tabular-nums font-mono">
                {pendingRewards}
              </strong>
              <Gift className="w-5 h-5 text-yellow-300" />
            </div>
            <span className="text-[11px] text-purple-300/70 mt-1">Dari teman baru</span>
          </div>
        </section>

        {/* SECTION 3: Ambassador Tier Progression Roadmap */}
        <section className="rounded-2xl bg-[#17092B] border border-fuchsia-500/25 p-6 sm:p-8 space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-300" />
              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Tingkatan Komisi & Hadiah Peringkat
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-purple-200/80 mt-1">
              Semakin banyak teman yang kamu undang, semakin besar koin yang kamu peroleh per teman!
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {tiers.map((tier) => (
              <div
                key={tier.level}
                className={`rounded-xl p-5 border flex flex-col justify-between transition-all ${
                  tier.active
                    ? 'bg-gradient-to-b from-[#2B0E50] to-[#1C0936] border-yellow-400/80 shadow-lg shadow-fuchsia-500/20'
                    : 'bg-[#130524]/70 border-fuchsia-500/15 opacity-80'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300">
                      Level {tier.level}
                    </span>
                    {tier.active && (
                      <span className="px-2 py-0.5 rounded-full bg-yellow-400 text-black text-[9px] font-extrabold uppercase">
                        Aktif
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-white mb-1">
                    {tier.name}
                  </h3>
                  <p className="text-xs text-purple-300/90 font-mono mb-3">
                    Syarat: {tier.friendsReq}
                  </p>
                </div>

                <div className="pt-3 border-t border-fuchsia-500/15 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs text-yellow-300 font-bold">
                    <Coins className="w-3.5 h-3.5" />
                    <span>+{tier.coinsPerFriend} Koin / Teman</span>
                  </div>
                  <p className="text-[11px] text-purple-200/75 leading-relaxed">
                    {tier.badge}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 4: List of Invited Friends */}
        <section className="rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-emerald-400" />
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Daftar Teman Terundang ({rewards.invitedFriends.length})
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-purple-200/80 mt-1">
                Pantau teman yang menggunakan kodemu dan klaim koin bonus mereka di sini.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSimulateInvite}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-fuchsia-400/30 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 text-fuchsia-400" />
              Undang Teman Lain
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-fuchsia-500/20 text-xs text-purple-300">
                  <th className="py-3 px-3 font-semibold">Teman</th>
                  <th className="py-3 px-3 font-semibold">Bergabung</th>
                  <th className="py-3 px-3 font-semibold">Game Favorit</th>
                  <th className="py-3 px-3 font-semibold text-right">Hadiah</th>
                  <th className="py-3 pl-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fuchsia-500/10">
                {rewards.invitedFriends.map((f) => (
                  <tr key={f.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-fuchsia-500 to-indigo-600 flex items-center justify-center font-bold text-xs text-white">
                          {f.name.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="font-semibold text-white">{f.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-xs text-purple-300">{f.joinedAt}</td>
                    <td className="py-3 px-3 text-xs text-purple-200">{f.favoriteGame}</td>
                    <td className="py-3 px-3 text-right font-mono text-xs font-bold text-yellow-300 tabular-nums">
                      +{f.coinsReward} Koin
                    </td>
                    <td className="py-3 pl-3 text-right">
                      {f.rewardClaimed ? (
                        <span className="text-[11px] font-semibold text-emerald-400">
                          Sudah Diklaim
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleClaimFriendReward(f.id, f.coinsReward)}
                          className="px-3 py-1 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-bold transition-all cursor-pointer shadow"
                        >
                          Klaim
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION 5: Referral FAQ */}
        <section className="rounded-2xl bg-[#140626] border border-fuchsia-500/20 p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-fuchsia-400" />
            <h3 className="font-display text-lg font-bold text-white">
              Pertanyaan Umum (FAQ) Program Referal
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-purple-200/80 leading-relaxed">
            <div className="p-4 rounded-xl bg-[#1C0A36] border border-fuchsia-500/15">
              <strong className="text-white block mb-1">Apakah ada batas jumlah teman?</strong>
              Tidak ada batasan! Kamu bisa mengundang teman sebanyak-banyaknya. Setiap teman yang aktif akan meningkatkan ranking tingkatan komisi akunmu.
            </div>
            <div className="p-4 rounded-xl bg-[#1C0A36] border border-fuchsia-500/15">
              <strong className="text-white block mb-1">Untuk apa Koin Arcade digunakan?</strong>
              Koin arcade digunakan untuk klaim lencana profil eksklusif, membuka bingkai avatar neon langka, dan mendaftar ke turnamen piala mingguan khusus.
            </div>
            <div className="p-4 rounded-xl bg-[#1C0A36] border border-fuchsia-500/15">
              <strong className="text-white block mb-1">Kapan bonus koin masuk?</strong>
              Bonus koin masuk secara instan ke profilmu segera setelah temanmu menggunakan kode referal atau mengklik link undanganmu.
            </div>
            <div className="p-4 rounded-xl bg-[#1C0A36] border border-fuchsia-500/15">
              <strong className="text-white block mb-1">Apakah perlu deposit uang?</strong>
              Sama sekali tidak! FreePlay Arcade 100% bebas biaya dan tidak pernah meminta pembayaran atau deposit apa pun.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
