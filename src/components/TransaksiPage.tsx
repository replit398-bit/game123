import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Coins,
  Copy,
  CreditCard,
  ExternalLink,
  HelpCircle,
  History,
  QrCode,
  ShieldCheck,
  Sparkles,
  Smartphone,
  Wallet,
  Zap,
} from 'lucide-react';
import type { PlayerProfile } from '../types/game';
import type { RewardsState, TransactionRecord } from '../utils/arcadeRewards';
import { sfx } from '../utils/sound';

interface TransaksiPageProps {
  initialTab?: 'deposit' | 'withdraw';
  profile: PlayerProfile | null;
  rewards: RewardsState;
  muted: boolean;
  onUpdateRewards: (updater: (prev: RewardsState) => RewardsState) => void;
  onBackHome: () => void;
  onShowToast: (msg: string) => void;
  onOpenLiveChat: () => void;
}

type TabType = 'deposit' | 'withdraw' | 'riwayat';

interface PaymentMethod {
  id: string;
  name: string;
  type: 'bank' | 'ewallet' | 'qris';
  accountNo: string;
  accountHolder: string;
  color: string;
}

const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'bca',
    name: 'BCA (Bank Central Asia)',
    type: 'bank',
    accountNo: '8830-1928-4410',
    accountHolder: 'PT FREEPLAY ARCADE INDO',
    color: 'from-blue-600 to-indigo-700',
  },
  {
    id: 'mandiri',
    name: 'Bank Mandiri',
    type: 'bank',
    accountNo: '1370-0091-8821',
    accountHolder: 'PT FREEPLAY ARCADE INDO',
    color: 'from-yellow-600 to-amber-700',
  },
  {
    id: 'bri',
    name: 'BRI (Bank Rakyat Indonesia)',
    type: 'bank',
    accountNo: '0206-0100-3948-501',
    accountHolder: 'PT FREEPLAY ARCADE INDO',
    color: 'from-blue-700 to-sky-800',
  },
  {
    id: 'dana',
    name: 'DANA E-Wallet',
    type: 'ewallet',
    accountNo: '0812-9988-3344',
    accountHolder: 'FREEPLAY OFFICIAL DANA',
    color: 'from-sky-500 to-blue-600',
  },
  {
    id: 'gopay',
    name: 'GoPay',
    type: 'ewallet',
    accountNo: '0812-9988-3344',
    accountHolder: 'FREEPLAY OFFICIAL GOPAY',
    color: 'from-emerald-500 to-teal-600',
  },
  {
    id: 'ovo',
    name: 'OVO',
    type: 'ewallet',
    accountNo: '0812-9988-3344',
    accountHolder: 'FREEPLAY OFFICIAL OVO',
    color: 'from-purple-600 to-fuchsia-700',
  },
  {
    id: 'qris',
    name: 'QRIS Instan (Semua Bank & E-Wallet)',
    type: 'qris',
    accountNo: 'NMID: ID102026884102',
    accountHolder: 'FREEPLAY ARCADE QRIS RESMI',
    color: 'from-red-600 to-pink-600',
  },
];

const QUICK_AMOUNTS = [10000, 25000, 50000, 100000, 250000, 500000];

export function TransaksiPage({
  initialTab = 'deposit',
  profile,
  rewards,
  muted,
  onUpdateRewards,
  onBackHome,
  onShowToast,
  onOpenLiveChat,
}: TransaksiPageProps) {
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);

  // Deposit Form State
  const [selectedDepMethod, setSelectedDepMethod] = useState<PaymentMethod>(PAYMENT_METHODS[0]);
  const [depAmount, setDepAmount] = useState<number>(50000);
  const [depCustomAmount, setDepCustomAmount] = useState<string>('50000');
  const [depSenderName, setDepSenderName] = useState<string>(profile?.username ?? '');
  const [copiedAccount, setCopiedAccount] = useState<boolean>(false);
  const [isSubmittingDep, setIsSubmittingDep] = useState<boolean>(false);

  // Withdraw Form State
  const [selectedWdMethod, setSelectedWdMethod] = useState<string>('bca');
  const [wdAmount, setWdAmount] = useState<string>('25000');
  const [wdAccountNo, setWdAccountNo] = useState<string>('');
  const [wdAccountHolder, setWdAccountHolder] = useState<string>(profile?.username ?? '');
  const [wdError, setWdError] = useState<string>('');
  const [isSubmittingWd, setIsSubmittingWd] = useState<boolean>(false);

  // Riwayat Filter
  const [historyFilter, setHistoryFilter] = useState<'all' | 'deposit' | 'withdraw'>('all');

  const handleCopyAccount = async () => {
    sfx.click(muted);
    try {
      await navigator.clipboard.writeText(selectedDepMethod.accountNo);
      setCopiedAccount(true);
      onShowToast(`Nomor ${selectedDepMethod.name} berhasil disalin!`);
      setTimeout(() => setCopiedAccount(false), 2400);
    } catch {
      onShowToast(`Nomor: ${selectedDepMethod.accountNo}`);
    }
  };

  const handleSelectQuickAmount = (amount: number) => {
    sfx.click(muted);
    setDepAmount(amount);
    setDepCustomAmount(amount.toString());
  };

  const handleCustomAmountChange = (val: string) => {
    const num = parseInt(val.replace(/\D/g, ''), 10) || 0;
    setDepAmount(num);
    setDepCustomAmount(num > 0 ? num.toString() : '');
  };

  const handleSubmitDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (depAmount < 10000) {
      onShowToast('Nominal deposit minimal adalah 10.000 Koin.');
      return;
    }

    setIsSubmittingDep(true);
    sfx.click(muted);

    setTimeout(() => {
      setIsSubmittingDep(false);
      sfx.win(muted);

      const bonusRate = 0.1; // Bonus 10%
      const bonusCoins = Math.round(depAmount * bonusRate);
      const totalCredited = depAmount + bonusCoins;

      const newTx: TransactionRecord = {
        id: `DEP-${Math.floor(100000 + Math.random() * 900000)}`,
        type: 'deposit',
        amount: totalCredited,
        method: selectedDepMethod.name,
        accountName: depSenderName || 'Pemain',
        status: 'sukses',
        timestamp: 'Baru saja',
      };

      onUpdateRewards((prev) => ({
        ...prev,
        coins: prev.coins + totalCredited,
        transactions: [newTx, ...prev.transactions],
      }));

      onShowToast(
        `🎉 Deposit Berhasil! +${depAmount.toLocaleString('id-ID')} Koin (+${bonusCoins.toLocaleString('id-ID')} Bonus 10%) telah masuk ke saldomu!`
      );
      setActiveTab('riwayat');
    }, 1200);
  };

  const handleSubmitWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    setWdError('');

    const amountNum = parseInt(wdAmount.replace(/\D/g, ''), 10) || 0;

    if (amountNum < 10000) {
      setWdError('Nominal withdraw minimal adalah 10.000 Koin.');
      return;
    }

    if (amountNum > rewards.coins) {
      setWdError(`Saldo koin tidak mencukupi. Saldo saat ini: ${rewards.coins.toLocaleString('id-ID')} Koin.`);
      return;
    }

    if (!wdAccountNo.trim()) {
      setWdError('Nomor rekening atau nomor handphone E-Wallet wajib diisi.');
      return;
    }

    if (!wdAccountHolder.trim()) {
      setWdError('Nama lengkap pemilik rekening wajib diisi.');
      return;
    }

    setIsSubmittingWd(true);
    sfx.click(muted);

    setTimeout(() => {
      setIsSubmittingWd(false);
      sfx.win(muted);

      const chosenMethodObj = PAYMENT_METHODS.find((m) => m.id === selectedWdMethod);
      const methodName = chosenMethodObj ? chosenMethodObj.name : 'Transfer Bank';

      const newTx: TransactionRecord = {
        id: `WD-${Math.floor(100000 + Math.random() * 900000)}`,
        type: 'withdraw',
        amount: amountNum,
        method: methodName,
        accountNumber: wdAccountNo,
        accountName: wdAccountHolder,
        status: 'sukses',
        timestamp: 'Baru saja',
      };

      onUpdateRewards((prev) => ({
        ...prev,
        coins: prev.coins - amountNum,
        transactions: [newTx, ...prev.transactions],
      }));

      onShowToast(
        `✅ Permintaan Withdraw ${amountNum.toLocaleString('id-ID')} Koin telah diproses dan berhasil ditransfer ke rekeningmu!`
      );
      setActiveTab('riwayat');
    }, 1400);
  };

  const handleWithdrawAll = () => {
    sfx.click(muted);
    setWdAmount(rewards.coins.toString());
  };

  const filteredTransactions = rewards.transactions.filter((tx) => {
    if (historyFilter === 'all') return true;
    return tx.type === historyFilter;
  });

  const totalDeposited = rewards.transactions
    .filter((tx) => tx.type === 'deposit' && tx.status === 'sukses')
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalWithdrawn = rewards.transactions
    .filter((tx) => tx.type === 'withdraw' && tx.status === 'sukses')
    .reduce((sum, tx) => sum + tx.amount, 0);

  return (
    <div className="min-h-screen bg-[#0D0419] text-[#F5EFFC] pb-24">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#1E083B] via-[#150529] to-[#0D0419] border-b border-fuchsia-500/25 pt-8 pb-10">
        <div className="absolute top-0 left-1/3 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-10 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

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

            <button
              type="button"
              onClick={onOpenLiveChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Bantuan Kasir 24/7
            </button>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border border-emerald-400/30 text-xs font-bold text-emerald-300 mb-3">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>KASIR DIGITAL RESMI FREEPLAY ARCADE</span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight">
                Deposit & <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-300">Withdraw Saldo</span>
              </h1>
              <p className="text-sm sm:text-base text-purple-200/80 mt-2 max-w-2xl leading-relaxed">
                Kelola saldo koin permainanmu secara instan, aman, dan tanpa biaya admin. Dukungan transfer Bank BCA, Mandiri, BRI, QRIS, dan seluruh E-Wallet resmi.
              </p>
            </div>

            {/* Quick Balances HUD Card */}
            <div className="p-4 rounded-2xl bg-[#1A0733] border border-fuchsia-400/30 shadow-xl flex flex-col gap-2 min-w-[240px]">
              <span className="text-xs text-purple-300 flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-yellow-400" />
                Saldo Koin Aktif
              </span>
              <span className="font-mono text-2xl font-extrabold text-yellow-300 tabular-nums">
                {rewards.coins.toLocaleString('id-ID')} <span className="text-xs text-purple-200 font-sans">Koin</span>
              </span>
              <div className="pt-2 border-t border-fuchsia-500/20 flex items-center justify-between text-[11px] text-purple-300 font-mono">
                <span>Dep: +{totalDeposited.toLocaleString('id-ID')}</span>
                <span>WD: -{totalWithdrawn.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Navigation Tabs (Deposit, Withdraw, Riwayat) */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 max-w-lg">
          <button
            type="button"
            onClick={() => {
              sfx.click(muted);
              setActiveTab('deposit');
            }}
            className={`flex-1 py-3 rounded-xl font-display font-extrabold text-xs sm:text-sm uppercase tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'deposit'
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-lg shadow-emerald-900/40'
                : 'text-purple-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <ArrowDownLeft className="w-4 h-4 text-emerald-300" />
            Deposit
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.click(muted);
              setActiveTab('withdraw');
            }}
            className={`flex-1 py-3 rounded-xl font-display font-extrabold text-xs sm:text-sm uppercase tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'withdraw'
                ? 'bg-gradient-to-r from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-900/40'
                : 'text-purple-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <ArrowUpRight className="w-4 h-4 text-amber-200" />
            Withdraw
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.click(muted);
              setActiveTab('riwayat');
            }}
            className={`flex-1 py-3 rounded-xl font-display font-extrabold text-xs sm:text-sm uppercase tracking-wide flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'riwayat'
                ? 'bg-purple-700 text-white shadow-lg shadow-purple-900/40'
                : 'text-purple-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <History className="w-4 h-4" />
            Riwayat
          </button>
        </div>

        {/* ---------------------------------------------------------------- */}
        {/* TAB 1: FORMULIR DEPOSIT                                          */}
        {/* ---------------------------------------------------------------- */}
        {activeTab === 'deposit' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Form Controls */}
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl bg-[#17092B] border border-fuchsia-500/25 p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                    <ArrowDownLeft className="w-5 h-5 text-emerald-400" />
                    Formulir Deposit Saldo Koin
                  </h2>
                  <p className="text-xs text-purple-200/80 mt-1">
                    Pilih metode transfer, transfer ke rekening tujuan di sebelah kanan, dan masukkan nominal yang kamu transfer.
                  </p>
                </div>

                <form onSubmit={handleSubmitDeposit} className="space-y-6">
                  {/* Step 1: Pilih Metode Pembayaran */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider mb-2.5">
                      1. Pilih Metode Pembayaran
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {PAYMENT_METHODS.map((method) => {
                        const isSelected = selectedDepMethod.id === method.id;
                        return (
                          <button
                            key={method.id}
                            type="button"
                            onClick={() => {
                              sfx.click(muted);
                              setSelectedDepMethod(method);
                            }}
                            className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-gradient-to-br from-[#2E0E54] to-[#1E093B] border-emerald-400 shadow-md shadow-emerald-500/20'
                                : 'bg-[#120524]/70 border-fuchsia-500/15 hover:border-fuchsia-400/40 text-purple-300'
                            }`}
                          >
                            <span className="text-[10px] font-mono uppercase text-purple-400">
                              {method.type === 'bank' ? 'Bank' : method.type === 'ewallet' ? 'E-Wallet' : 'QRIS'}
                            </span>
                            <span className="font-bold text-xs text-white mt-1 truncate">
                              {method.name.split(' ')[0]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Step 2: Pilih Nominal Deposit */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider mb-2.5">
                      2. Pilih Nominal Deposit (Koin)
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 mb-3">
                      {QUICK_AMOUNTS.map((amt) => {
                        const isSelected = depAmount === amt;
                        return (
                          <button
                            key={amt}
                            type="button"
                            onClick={() => handleSelectQuickAmount(amt)}
                            className={`py-2 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-emerald-500 text-black shadow-md'
                                : 'bg-[#140628] hover:bg-[#200A3F] border border-fuchsia-500/20 text-purple-200'
                            }`}
                          >
                            {amt >= 1000 ? `${amt / 1000}K` : amt}
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-purple-300">
                        Koin
                      </span>
                      <input
                        type="text"
                        value={depCustomAmount}
                        onChange={(e) => handleCustomAmountChange(e.target.value)}
                        placeholder="Contoh: 50.000"
                        className="w-full pl-16 pr-4 py-3 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white font-mono text-base font-bold focus:outline-none focus:border-emerald-400"
                      />
                    </div>
                    <p className="text-[11px] text-purple-300/70 mt-1.5">
                      Minimal deposit: 10.000 Koin · Maksimal: 10.000.000 Koin
                    </p>
                  </div>

                  {/* Step 3: Nama Pengirim */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider mb-2">
                      3. Nama Pemilik Rekening Pengirim
                    </label>
                    <input
                      type="text"
                      value={depSenderName}
                      onChange={(e) => setDepSenderName(e.target.value)}
                      placeholder="Masukkan nama pengirim"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white text-sm focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  {/* Promo Banner */}
                  <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-950/40 to-teal-950/40 border border-emerald-500/30 flex items-center gap-3">
                    <Sparkles className="w-5 h-5 text-emerald-400 shrink-0" />
                    <p className="text-xs text-emerald-200">
                      <strong>Bonus Otomatis +10%:</strong> Deposit {depAmount.toLocaleString('id-ID')} Koin akan mendapatkan total <strong>{(depAmount + Math.round(depAmount * 0.1)).toLocaleString('id-ID')} Koin</strong>!
                    </p>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmittingDep || depAmount < 10000}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-400 hover:to-teal-400 text-black font-display font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-emerald-500/20 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isSubmittingDep ? (
                      <>
                        <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        Memproses Deposit...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Konfirmasi & Kirim Deposit
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Account Information Box / QRIS */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl bg-gradient-to-br from-[#1C0A36] to-[#120524] border border-emerald-500/30 p-6 space-y-5 shadow-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4" />
                    Tujuan Pembayaran
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Online 24 Jam
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#140628] border border-fuchsia-500/20 space-y-3">
                  <div>
                    <span className="text-[11px] text-purple-300 block">Bank / E-Wallet Tujuan</span>
                    <strong className="text-white text-base font-bold">{selectedDepMethod.name}</strong>
                  </div>

                  <div>
                    <span className="text-[11px] text-purple-300 block">Nomor Rekening / No HP</span>
                    <div className="flex items-center justify-between mt-1">
                      <span className="font-mono text-lg font-extrabold text-yellow-300 tracking-wider">
                        {selectedDepMethod.accountNo}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyAccount}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-black text-xs font-bold transition-all cursor-pointer"
                      >
                        {copiedAccount ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        {copiedAccount ? 'Tersalin' : 'Salin'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <span className="text-[11px] text-purple-300 block">Atas Nama Rekening</span>
                    <span className="text-sm font-semibold text-white">{selectedDepMethod.accountHolder}</span>
                  </div>
                </div>

                {/* QRIS Code Canvas Simulation */}
                {selectedDepMethod.type === 'qris' && (
                  <div className="p-4 rounded-xl bg-white text-black flex flex-col items-center text-center space-y-2">
                    <span className="text-[11px] font-bold tracking-wider text-gray-700 uppercase">
                      SCAN DENGAN APLIKASI BANK ATAU E-WALLET
                    </span>
                    <div className="w-44 h-44 border-4 border-black p-2 bg-white flex flex-col items-center justify-center relative">
                      <QrCode className="w-36 h-36" />
                      <div className="absolute inset-0 bg-emerald-500/10 pointer-events-none" />
                    </div>
                    <span className="text-[10px] text-gray-600 font-mono">
                      NMID: ID102026884102 · Otomatis Terverifikasi
                    </span>
                  </div>
                )}

                <div className="text-xs text-purple-200/80 space-y-2 pt-2 border-t border-fuchsia-500/15">
                  <p className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Saldo koin langsung bertambah otomatis dalam 10-30 detik setelah transfer.</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Gunakan nominal tepat agar verifikasi otomatis berjalan mulus.</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* TAB 2: FORMULIR WITHDRAW                                         */}
        {/* ---------------------------------------------------------------- */}
        {activeTab === 'withdraw' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <div className="rounded-2xl bg-[#17092B] border border-amber-500/25 p-6 sm:p-8 space-y-6">
                <div>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                    <ArrowUpRight className="w-5 h-5 text-amber-400" />
                    Formulir Penarikan (Withdraw)
                  </h2>
                  <p className="text-xs text-purple-200/80 mt-1">
                    Cairkan hasil kemenangan dan koin permainanmu ke rekening bank atau dompet digitalmu.
                  </p>
                </div>

                <form onSubmit={handleSubmitWithdraw} className="space-y-6">
                  {/* Step 1: Pilih Bank / E-Wallet Tujuan */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider mb-2">
                      1. Bank / E-Wallet Tujuan
                    </label>
                    <select
                      value={selectedWdMethod}
                      onChange={(e) => setSelectedWdMethod(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white text-sm focus:outline-none focus:border-amber-400 cursor-pointer"
                    >
                      <option value="bca">Bank Central Asia (BCA)</option>
                      <option value="mandiri">Bank Mandiri</option>
                      <option value="bri">Bank Rakyat Indonesia (BRI)</option>
                      <option value="dana">DANA E-Wallet</option>
                      <option value="gopay">GoPay</option>
                      <option value="ovo">OVO</option>
                    </select>
                  </div>

                  {/* Step 2: Nomor Rekening / No Handphone */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider mb-2">
                      2. Nomor Rekening / No HP Akun E-Wallet
                    </label>
                    <input
                      type="text"
                      value={wdAccountNo}
                      onChange={(e) => setWdAccountNo(e.target.value)}
                      placeholder="Contoh: 8830192844 atau 081234567890"
                      className="w-full px-4 py-3 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white font-mono text-sm focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  {/* Step 3: Nama Lengkap Pemilik Rekening */}
                  <div>
                    <label className="block text-xs font-bold text-purple-300 uppercase tracking-wider mb-2">
                      3. Nama Lengkap Pemilik Rekening (Sesuai Buku Tabungan / KTP)
                    </label>
                    <input
                      type="text"
                      value={wdAccountHolder}
                      onChange={(e) => setWdAccountHolder(e.target.value)}
                      placeholder="Masukkan nama lengkap pemilik rekening"
                      className="w-full px-4 py-3 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white text-sm focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  {/* Step 4: Jumlah Penarikan */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                        4. Jumlah Penarikan (Koin)
                      </label>
                      <button
                        type="button"
                        onClick={handleWithdrawAll}
                        className="text-xs font-bold text-amber-300 hover:text-white cursor-pointer underline"
                      >
                        Tarik Semua ({rewards.coins.toLocaleString('id-ID')})
                      </button>
                    </div>

                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-purple-300">
                        Koin
                      </span>
                      <input
                        type="text"
                        value={wdAmount}
                        onChange={(e) => setWdAmount(e.target.value)}
                        placeholder="Contoh: 50.000"
                        className="w-full pl-16 pr-4 py-3 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white font-mono text-base font-bold focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <p className="text-[11px] text-purple-300/70 mt-1.5">
                      Minimal withdraw: 10.000 Koin · Saldo tersedia:{' '}
                      <strong className="text-yellow-300">{rewards.coins.toLocaleString('id-ID')} Koin</strong>
                    </p>
                  </div>

                  {wdError && (
                    <div className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-300 text-xs font-semibold">
                      {wdError}
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isSubmittingWd || rewards.coins < 10000}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-black font-display font-extrabold text-sm uppercase tracking-wider shadow-lg shadow-amber-500/20 transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isSubmittingWd ? (
                      <>
                        <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                        Memproses Penarikan...
                      </>
                    ) : (
                      <>
                        <ArrowUpRight className="w-4 h-4" />
                        Kirim Permintaan Withdraw
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>

            {/* Right Column: Info & Speed Guarantees */}
            <div className="lg:col-span-5 space-y-6">
              <div className="rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 p-6 space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-amber-400" />
                  Keunggulan Withdraw FreePlay
                </span>
                <h3 className="font-display text-lg font-bold text-white">
                  Proses Cepat & Bebas Potongan Biaya
                </h3>
                <div className="space-y-3 text-xs text-purple-200/80 leading-relaxed">
                  <div className="p-3.5 rounded-xl bg-[#120524] border border-fuchsia-500/15">
                    <strong className="text-white block mb-0.5">Biaya Admin 0% (Gratis)</strong>
                    Tidak ada potongan biaya transfer. Jumlah yang kamu tarik dikirim utuh ke rekeningmu.
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#120524] border border-fuchsia-500/15">
                    <strong className="text-white block mb-0.5">Waktu Pencairan 1-3 Menit</strong>
                    Sistem pemrosesan otomatis online 24 jam sehari, 7 hari seminggu tanpa libur.
                  </div>
                  <div className="p-3.5 rounded-xl bg-[#120524] border border-fuchsia-500/15">
                    <strong className="text-white block mb-0.5">Bantuan Kendala Langsung</strong>
                    Jika terjadi kendala rekening bank offline, hubungi tim CS kami melalui Live Chat 24/7.
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ---------------------------------------------------------------- */}
        {/* TAB 3: RIWAYAT TRANSAKSI                                         */}
        {/* ---------------------------------------------------------------- */}
        {activeTab === 'riwayat' && (
          <div className="rounded-2xl bg-[#17092B] border border-fuchsia-500/25 p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                  <History className="w-5 h-5 text-purple-300" />
                  Riwayat Transaksi Deposit & Withdraw
                </h2>
                <p className="text-xs text-purple-200/80 mt-1">
                  Catatan lengkap transaksi saldo koin yang pernah kamu lakukan di FreePlay Arcade.
                </p>
              </div>

              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#120524] border border-fuchsia-500/20">
                {(
                  [
                    { id: 'all', label: 'Semua' },
                    { id: 'deposit', label: 'Deposit' },
                    { id: 'withdraw', label: 'Withdraw' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setHistoryFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      historyFilter === f.id
                        ? 'bg-fuchsia-600 text-white'
                        : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredTransactions.length === 0 ? (
              <div className="p-12 text-center rounded-xl bg-[#120524] border border-fuchsia-500/15">
                <p className="font-display text-base font-bold text-white">Belum ada catatan transaksi.</p>
                <p className="text-xs text-purple-300/70 mt-1">
                  Transaksi deposit atau withdraw yang kamu lakukan akan muncul di sini secara otomatis.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-fuchsia-500/20 text-xs text-purple-300">
                      <th className="py-3 px-3 font-semibold">ID Transaksi</th>
                      <th className="py-3 px-3 font-semibold">Waktu</th>
                      <th className="py-3 px-3 font-semibold">Jenis</th>
                      <th className="py-3 px-3 font-semibold">Metode / Akun</th>
                      <th className="py-3 px-3 font-semibold text-right">Jumlah</th>
                      <th className="py-3 pl-3 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-fuchsia-500/10">
                    {filteredTransactions.map((tx) => {
                      const isDep = tx.type === 'deposit';
                      return (
                        <tr key={tx.id} className="hover:bg-white/[0.02]">
                          <td className="py-3 px-3 font-mono text-xs font-bold text-white whitespace-nowrap">
                            {tx.id}
                          </td>
                          <td className="py-3 px-3 text-xs text-purple-300 whitespace-nowrap">
                            {tx.timestamp}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                                isDep
                                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                  : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              }`}
                            >
                              {isDep ? (
                                <ArrowDownLeft className="w-3 h-3 text-emerald-400" />
                              ) : (
                                <ArrowUpRight className="w-3 h-3 text-amber-400" />
                              )}
                              {tx.type}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-xs text-purple-100 whitespace-nowrap">
                            <span className="font-semibold">{tx.method}</span>
                            {tx.accountNumber && (
                              <span className="block text-[11px] text-purple-300/70 font-mono">
                                {tx.accountNumber} ({tx.accountName})
                              </span>
                            )}
                          </td>
                          <td
                            className={`py-3 px-3 text-right font-mono text-xs font-bold tabular-nums whitespace-nowrap ${
                              isDep ? 'text-emerald-300' : 'text-amber-300'
                            }`}
                          >
                            {isDep ? '+' : '-'}
                            {tx.amount.toLocaleString('id-ID')} Koin
                          </td>
                          <td className="py-3 pl-3 text-right whitespace-nowrap">
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Berhasil
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
