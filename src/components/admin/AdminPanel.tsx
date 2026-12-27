import { useState } from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Coins,
  Edit3,
  ExternalLink,
  Eye,
  Filter,
  Gamepad2,
  Gift,
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { GAMES } from '../../data/games';
import type { PlayerProfile } from '../../types/game';
import {
  loadSupportChat,
  saveSupportChat,
  type ChatMessage,
  type RewardsState,
  type TransactionRecord,
} from '../../utils/arcadeRewards';
import { loadUsers, saveUsers } from '../../utils/storage';
import { sfx } from '../../utils/sound';

interface AdminPanelProps {
  currentProfile: PlayerProfile | null;
  rewards: RewardsState;
  muted: boolean;
  onUpdateRewards: (updater: (prev: RewardsState) => RewardsState) => void;
  onBackToPortal: () => void;
  onShowToast: (msg: string) => void;
}

type AdminSection =
  | 'dashboard'
  | 'users'
  | 'deposit'
  | 'withdraw'
  | 'referral'
  | 'games'
  | 'chat'
  | 'settings';

interface AdminUserItem {
  id: string;
  username: string;
  email: string;
  role: 'admin' | 'vip' | 'pemain';
  coins: number;
  status: 'aktif' | 'suspend';
  joinedAt: string;
  totalPlays: number;
}

const INITIAL_ADMIN_USERS: AdminUserItem[] = [
  {
    id: 'u-1',
    username: 'Budi_Gamer',
    email: 'budi@freeplay.local',
    role: 'vip',
    coins: 15400,
    status: 'aktif',
    joinedAt: '2026-10-12',
    totalPlays: 148,
  },
  {
    id: 'u-2',
    username: 'Sarah_Arcade',
    email: 'sarah@freeplay.local',
    role: 'admin',
    coins: 99999,
    status: 'aktif',
    joinedAt: '2026-09-01',
    totalPlays: 420,
  },
  {
    id: 'u-3',
    username: 'Rian_Speed',
    email: 'rian99@freeplay.local',
    role: 'pemain',
    coins: 4200,
    status: 'aktif',
    joinedAt: '2026-11-20',
    totalPlays: 65,
  },
  {
    id: 'u-4',
    username: 'Dimas_Retro',
    email: 'dimas@freeplay.local',
    role: 'pemain',
    coins: 2100,
    status: 'aktif',
    joinedAt: '2026-12-05',
    totalPlays: 32,
  },
  {
    id: 'u-5',
    username: 'Hacker_Bot99',
    email: 'bot@spam.xyz',
    role: 'pemain',
    coins: 0,
    status: 'suspend',
    joinedAt: '2026-12-22',
    totalPlays: 1,
  },
];

export function AdminPanel({
  currentProfile,
  rewards,
  muted,
  onUpdateRewards,
  onBackToPortal,
  onShowToast,
}: AdminPanelProps) {
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // User Management State
  const [usersList, setUsersList] = useState<AdminUserItem[]>(() => {
    try {
      const localUsers = loadUsers();
      if (localUsers.length > 0) {
        return [
          ...INITIAL_ADMIN_USERS,
          ...localUsers.map((u, i) => ({
            id: `local-${i}`,
            username: u.username,
            email: u.email,
            role: 'pemain' as const,
            coins: 1250,
            status: 'aktif' as const,
            joinedAt: u.joinedAt || '2026-12-26',
            totalPlays: 14,
          })),
        ];
      }
      return INITIAL_ADMIN_USERS;
    } catch {
      return INITIAL_ADMIN_USERS;
    }
  });

  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState<'semua' | 'aktif' | 'suspend'>('semua');
  const [editingUser, setEditingUser] = useState<AdminUserItem | null>(null);
  const [coinAdjustment, setCoinAdjustment] = useState<string>('');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'pemain' | 'vip' | 'admin'>('pemain');

  // Transactions Filter
  const [depositFilter, setDepositFilter] = useState<'all' | 'sukses' | 'proses' | 'batal'>('all');
  const [withdrawFilter, setWithdrawFilter] = useState<'all' | 'sukses' | 'proses' | 'batal'>('all');

  // Admin Live Chat State
  const [adminChatList, setAdminChatList] = useState<ChatMessage[]>(() => loadSupportChat());
  const [adminReplyText, setAdminReplyText] = useState('');

  // Settings State
  const [siteName, setSiteName] = useState('FreePlay Arcade');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [minDeposit, setMinDeposit] = useState('10000');
  const [minWithdraw, setMinWithdraw] = useState('10000');
  const [adminWaContact, setAdminWaContact] = useState('+62 812-9988-3344');

  // Deposit Approval / Reject Actions
  const handleApproveDeposit = (txId: string) => {
    sfx.win(muted);
    onUpdateRewards((prev) => {
      const targetTx = prev.transactions.find((t) => t.id === txId);
      const updatedTxs = prev.transactions.map((t) =>
        t.id === txId ? { ...t, status: 'sukses' as const } : t
      );
      return {
        ...prev,
        coins: targetTx && targetTx.status !== 'sukses' ? prev.coins + targetTx.amount : prev.coins,
        transactions: updatedTxs,
      };
    });
    onShowToast(`Deposit ${txId} berhasil disetujui (Approved) ✓`);
  };

  const handleRejectDeposit = (txId: string) => {
    sfx.hit(muted);
    onUpdateRewards((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === txId ? { ...t, status: 'batal' as const } : t
      ),
    }));
    onShowToast(`Deposit ${txId} ditolak (Rejected) ✕`);
  };

  // Withdraw Approval / Reject Actions
  const handleApproveWithdraw = (txId: string) => {
    sfx.win(muted);
    onUpdateRewards((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === txId ? { ...t, status: 'sukses' as const } : t
      ),
    }));
    onShowToast(`Withdraw ${txId} berhasil dicairkan (Transfer Berhasil) ✓`);
  };

  const handleRejectWithdraw = (txId: string) => {
    sfx.hit(muted);
    onUpdateRewards((prev) => {
      const targetTx = prev.transactions.find((t) => t.id === txId);
      const refundAmount = targetTx?.amount ?? 0;
      return {
        ...prev,
        coins: prev.coins + refundAmount, // Kembalikan saldo koin jika ditolak
        transactions: prev.transactions.map((t) =>
          t.id === txId ? { ...t, status: 'batal' as const } : t
        ),
      };
    });
    onShowToast(`Withdraw ${txId} ditolak. Koin telah dikembalikan ke saldo pemain.`);
  };

  // User Management Actions
  const handleToggleUserStatus = (userId: string) => {
    sfx.pop(muted);
    setUsersList((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, status: u.status === 'aktif' ? 'suspend' : 'aktif' }
          : u
      )
    );
    onShowToast('Status pemain berhasil diperbarui.');
  };

  const handleSaveCoinsAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    const adjustVal = parseInt(coinAdjustment, 10);
    if (isNaN(adjustVal)) return;

    sfx.win(muted);
    setUsersList((prev) =>
      prev.map((u) =>
        u.id === editingUser.id
          ? { ...u, coins: Math.max(0, u.coins + adjustVal) }
          : u
      )
    );
    onShowToast(`Saldo pemain ${editingUser.username} disesuaikan ${adjustVal >= 0 ? '+' : ''}${adjustVal} Koin.`);
    setEditingUser(null);
    setCoinAdjustment('');
  };

  const handleCreateNewUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername.trim()) return;
    sfx.win(muted);

    const newUser: AdminUserItem = {
      id: `u-${Date.now()}`,
      username: newUsername.trim(),
      email: newUserEmail.trim() || `${newUsername.trim().toLowerCase()}@freeplay.local`,
      role: newUserRole,
      coins: 1000,
      status: 'aktif',
      joinedAt: new Date().toISOString().slice(0, 10),
      totalPlays: 0,
    };

    setUsersList((prev) => [newUser, ...prev]);
    setShowAddUserModal(false);
    setNewUsername('');
    setNewUserEmail('');
    onShowToast(`Pemain baru ${newUser.username} berhasil ditambahkan!`);
  };

  // Admin Reply to Live Chat
  const handleAdminSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminReplyText.trim()) return;
    sfx.click(muted);

    const now = new Date();
    const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const newMsg: ChatMessage = {
      id: `admin-reply-${Date.now()}`,
      sender: 'Admin Pusat (Super Admin)',
      senderRole: 'agent',
      text: adminReplyText.trim(),
      timestamp: timeStr,
    };

    const updated = [...adminChatList, newMsg];
    setAdminChatList(updated);
    saveSupportChat(updated);
    setAdminReplyText('');
    onShowToast('Balasan admin berhasil dikirim ke Live Chat pemain! 💬');
  };

  // Calculations for Admin Dashboard
  const depositList = rewards.transactions.filter((t) => t.type === 'deposit');
  const withdrawList = rewards.transactions.filter((t) => t.type === 'withdraw');

  const pendingDepositsCount = depositList.filter((t) => t.status === 'proses').length;
  const pendingWithdrawsCount = withdrawList.filter((t) => t.status === 'proses').length;

  const totalDepositValue = depositList
    .filter((t) => t.status === 'sukses')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalWithdrawValue = withdrawList
    .filter((t) => t.status === 'sukses')
    .reduce((sum, t) => sum + t.amount, 0);

  const filteredUsers = usersList.filter((u) => {
    if (userStatusFilter !== 'semua' && u.status !== userStatusFilter) return false;
    if (!userSearchQuery.trim()) return true;
    const q = userSearchQuery.toLowerCase();
    return u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const sidebarLinks: { id: AdminSection; label: string; icon: typeof LayoutDashboard; badge?: number }[] = [
    { id: 'dashboard', label: 'Ringkasan Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Kelola Pengguna', icon: Users, badge: usersList.length },
    { id: 'deposit', label: 'Kelola Deposit', icon: ArrowDownLeft, badge: pendingDepositsCount },
    { id: 'withdraw', label: 'Kelola Withdraw', icon: ArrowUpRight, badge: pendingWithdrawsCount },
    { id: 'referral', label: 'Program Referal', icon: Share2 },
    { id: 'games', label: 'Game & Turnamen', icon: Gamepad2, badge: GAMES.length },
    { id: 'chat', label: 'Live Chat Inbox', icon: MessageSquare },
    { id: 'settings', label: 'Pengaturan Sistem', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-[#0A0314] text-[#F5EFFC] flex flex-col font-sans">
      {/* ------------------------------------------------------------------ */}
      {/* TOP ADMIN HEADER                                                   */}
      {/* ------------------------------------------------------------------ */}
      <header className="sticky top-0 z-40 bg-[#120524]/95 backdrop-blur-md border-b border-fuchsia-500/25 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {/* Mobile Hamburger Toggle */}
          <button
            type="button"
            onClick={() => setMobileSidebarOpen((o) => !o)}
            aria-label="Buka menu admin"
            className="lg:hidden w-10 h-10 rounded-xl bg-[#1D0A35] border border-fuchsia-400/30 text-white flex items-center justify-center cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Admin Logo */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-fuchsia-600 via-purple-600 to-indigo-600 flex items-center justify-center shadow-md">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-display text-lg sm:text-xl font-extrabold text-white tracking-tight">
                Free<span className="text-fuchsia-400">Play</span> <span className="text-yellow-300 text-xs px-2 py-0.5 rounded-md bg-yellow-400/10 border border-yellow-400/30 ml-1">ADMIN</span>
              </span>
              <p className="text-[10px] text-purple-300/70 hidden sm:block">
                Pusat Kendali & Manajemen Portal Game
              </p>
            </div>
          </div>
        </div>

        {/* Right Admin Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#1A0830] border border-fuchsia-500/20 text-xs text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Server Online · Normal</span>
          </div>

          {/* View Website / Portal Button */}
          <button
            type="button"
            onClick={onBackToPortal}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#9333EA] to-[#C026D3] hover:from-[#A855F7] hover:to-[#D946EF] text-white text-xs font-bold shadow-md shadow-fuchsia-900/40 transition-transform active:scale-95 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Ke Portal Game</span>
          </button>

          {/* Admin Avatar */}
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-500 border-2 border-yellow-300 flex items-center justify-center font-bold text-xs text-black">
            SA
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------------ */}
      {/* MAIN LAYOUT (SIDEBAR + CONTENT)                                    */}
      {/* ------------------------------------------------------------------ */}
      <div className="flex-1 flex overflow-hidden">
        {/* Backdrop for Mobile Sidebar */}
        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
          />
        )}

        {/* Responsive Sidebar */}
        <aside
          className={`fixed lg:static top-16 bottom-0 left-0 z-40 w-64 bg-[#110423] border-r border-fuchsia-500/20 p-4 flex flex-col justify-between transition-transform duration-200 overflow-y-auto ${
            mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          <div className="space-y-1.5">
            <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-purple-400/80">
              Menu Manajemen
            </div>

            {sidebarLinks.map((link) => {
              const Icon = link.icon;
              const isActive = activeSection === link.id;

              return (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => {
                    sfx.click(muted);
                    setActiveSection(link.id);
                    setMobileSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white shadow-md shadow-fuchsia-700/30'
                      : 'text-purple-200 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </div>

                  {typeof link.badge === 'number' && link.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-extrabold ${
                        isActive
                          ? 'bg-white text-purple-900'
                          : 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/30'
                      }`}
                    >
                      {link.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sidebar Footer info */}
          <div className="p-3 rounded-xl bg-[#17082E] border border-fuchsia-500/15 space-y-2 mt-6">
            <div className="flex items-center gap-2 text-xs font-bold text-yellow-300">
              <Coins className="w-4 h-4 text-yellow-400" />
              <span>Kasir & Saldo System</span>
            </div>
            <p className="text-[11px] text-purple-300/80">
              Semua deposit dan withdraw dapat dikelola langsung dari panel ini secara instan.
            </p>
          </div>
        </aside>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-[#0D0419]">
          <div className="max-w-[1240px] mx-auto space-y-8">
            {/* ------------------------------------------------------------ */}
            {/* SECTION 1: DASHBOARD OVERVIEW                                */}
            {/* ------------------------------------------------------------ */}
            {activeSection === 'dashboard' && (
              <div className="space-y-8">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                    Ringkasan Sistem & Performa
                  </h1>
                  <p className="text-xs sm:text-sm text-purple-200/80 mt-1">
                    Pantau statistik pemain, total transaksi deposit & withdraw, dan aktivitas game secara real-time.
                  </p>
                </div>

                {/* 4 Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                  <div className="rounded-2xl bg-[#180A2E] border border-fuchsia-500/25 p-5 flex flex-col justify-between shadow-lg">
                    <div className="flex items-center justify-between text-xs text-purple-300">
                      <span>Total Pemain</span>
                      <Users className="w-4 h-4 text-fuchsia-400" />
                    </div>
                    <div className="mt-3">
                      <strong className="text-2xl sm:text-3xl font-display font-extrabold text-white tabular-nums">
                        {usersList.length.toLocaleString('id-ID')}
                      </strong>
                      <span className="block text-[11px] text-emerald-400 font-semibold mt-1">
                        +12 Pemain baru minggu ini
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#180A2E] border border-emerald-500/25 p-5 flex flex-col justify-between shadow-lg">
                    <div className="flex items-center justify-between text-xs text-emerald-300">
                      <span>Total Deposit Berhasil</span>
                      <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                    </div>
                    <div className="mt-3">
                      <strong className="text-2xl sm:text-3xl font-display font-extrabold text-emerald-300 tabular-nums font-mono">
                        {totalDepositValue.toLocaleString('id-ID')}
                      </strong>
                      <span className="block text-[11px] text-purple-300 mt-1">
                        Koin arcade terverifikasi
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#180A2E] border border-amber-500/25 p-5 flex flex-col justify-between shadow-lg">
                    <div className="flex items-center justify-between text-xs text-amber-300">
                      <span>Total Withdraw Dicairkan</span>
                      <ArrowUpRight className="w-4 h-4 text-amber-400" />
                    </div>
                    <div className="mt-3">
                      <strong className="text-2xl sm:text-3xl font-display font-extrabold text-amber-300 tabular-nums font-mono">
                        {totalWithdrawValue.toLocaleString('id-ID')}
                      </strong>
                      <span className="block text-[11px] text-purple-300 mt-1">
                        Koin ditarik ke pemain
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-[#180A2E] border border-yellow-500/25 p-5 flex flex-col justify-between shadow-lg">
                    <div className="flex items-center justify-between text-xs text-yellow-300">
                      <span>Game Terpopuler</span>
                      <Gamepad2 className="w-4 h-4 text-yellow-400" />
                    </div>
                    <div className="mt-3">
                      <strong className="text-xl sm:text-2xl font-display font-extrabold text-white truncate block">
                        Neon Snake
                      </strong>
                      <span className="block text-[11px] text-yellow-400/90 mt-1">
                        4.120+ Sesi permainan
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Action Bar */}
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#1F0A3D] to-[#2D0F58] border border-fuchsia-400/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-yellow-400/20 border border-yellow-400/40 flex items-center justify-center shrink-0">
                      <Zap className="w-5 h-5 text-yellow-300" />
                    </div>
                    <div>
                      <h3 className="font-display text-sm sm:text-base font-bold text-white">
                        Tugas Kasir Menunggu Persetujuan
                      </h3>
                      <p className="text-xs text-purple-200/80">
                        {pendingDepositsCount} Deposit Pending · {pendingWithdrawsCount} Withdraw Pending
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5 w-full sm:w-auto">
                    <button
                      type="button"
                      onClick={() => setActiveSection('deposit')}
                      className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs cursor-pointer shadow"
                    >
                      Buka Deposit
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveSection('withdraw')}
                      className="flex-1 sm:flex-initial px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs cursor-pointer shadow"
                    >
                      Buka Withdraw
                    </button>
                  </div>
                </div>

                {/* Recent Transactions Table Preview */}
                <div className="rounded-2xl bg-[#17092B] border border-fuchsia-500/25 p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-white">
                      Transaksi Terbaru Sistem
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveSection('deposit')}
                      className="text-xs text-fuchsia-300 hover:text-white cursor-pointer"
                    >
                      Lihat Semua →
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-fuchsia-500/20 text-purple-300">
                          <th className="py-2.5 px-3">ID Transaksi</th>
                          <th className="py-2.5 px-3">Tipe</th>
                          <th className="py-2.5 px-3">Metode</th>
                          <th className="py-2.5 px-3 text-right">Nominal</th>
                          <th className="py-2.5 pl-3 text-right">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-fuchsia-500/10">
                        {rewards.transactions.slice(0, 5).map((t) => (
                          <tr key={t.id} className="hover:bg-white/[0.02]">
                            <td className="py-2.5 px-3 font-mono font-bold text-white">{t.id}</td>
                            <td className="py-2.5 px-3 uppercase font-extrabold text-[10px]">
                              {t.type === 'deposit' ? (
                                <span className="text-emerald-400">Deposit</span>
                              ) : (
                                <span className="text-amber-400">Withdraw</span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-purple-200">{t.method}</td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-yellow-300">
                              {t.amount.toLocaleString('id-ID')} Koin
                            </td>
                            <td className="py-2.5 pl-3 text-right">
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                                {t.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* ------------------------------------------------------------ */}
            {/* SECTION 2: USER MANAGEMENT                                   */}
            {/* ------------------------------------------------------------ */}
            {activeSection === 'users' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                      <Users className="w-6 h-6 text-fuchsia-400" />
                      Manajemen Pemain & Akun
                    </h1>
                    <p className="text-xs text-purple-200/80 mt-0.5">
                      Kelola daftar seluruh pemain, sesuaikan saldo koin, dan atur status akun aktif atau suspend.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAddUserModal(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 text-white text-xs font-bold shadow transition-transform active:scale-95 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    Tambah Pemain Baru
                  </button>
                </div>

                {/* Filter and Search Bar */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={userSearchQuery}
                      onChange={(e) => setUserSearchQuery(e.target.value)}
                      placeholder="Cari nama pemain atau email..."
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#17092B] border border-fuchsia-500/25 text-white text-xs focus:outline-none focus:border-fuchsia-400"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-purple-300">Status:</span>
                    {(['semua', 'aktif', 'suspend'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setUserStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                          userStatusFilter === st
                            ? 'bg-fuchsia-600 text-white'
                            : 'bg-[#17092B] text-purple-300 hover:text-white'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Users Table */}
                <div className="rounded-2xl bg-[#17092B] border border-fuchsia-500/25 p-5 overflow-x-auto shadow-lg">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-fuchsia-500/20 text-purple-300">
                        <th className="py-3 px-3 font-semibold">Pemain</th>
                        <th className="py-3 px-3 font-semibold">Role</th>
                        <th className="py-3 px-3 font-semibold text-right">Saldo Koin</th>
                        <th className="py-3 px-3 font-semibold text-center">Status</th>
                        <th className="py-3 px-3 font-semibold">Tgl Daftar</th>
                        <th className="py-3 pl-3 font-semibold text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-fuchsia-500/10">
                      {filteredUsers.map((u) => (
                        <tr key={u.id} className="hover:bg-white/[0.02]">
                          <td className="py-3 px-3">
                            <div>
                              <strong className="text-white font-bold block">{u.username}</strong>
                              <span className="text-[11px] text-purple-300/70">{u.email}</span>
                            </div>
                          </td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase bg-white/5 border border-purple-400/30 text-purple-200">
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-yellow-300">
                            {u.coins.toLocaleString('id-ID')}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                u.status === 'aktif'
                                  ? 'bg-emerald-500/20 text-emerald-300'
                                  : 'bg-rose-500/20 text-rose-300'
                              }`}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-purple-300">{u.joinedAt}</td>
                          <td className="py-3 pl-3 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingUser(u);
                                setCoinAdjustment('1000');
                              }}
                              className="px-2.5 py-1 rounded-lg bg-yellow-400/15 hover:bg-yellow-400/30 text-yellow-300 text-xs font-semibold cursor-pointer"
                            >
                              Atur Koin
                            </button>
                            <button
                              type="button"
                              onClick={() => handleToggleUserStatus(u.id)}
                              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                                u.status === 'aktif'
                                  ? 'bg-rose-500/15 hover:bg-rose-500/30 text-rose-300'
                                  : 'bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300'
                              }`}
                            >
                              {u.status === 'aktif' ? 'Suspend' : 'Aktifkan'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ------------------------------------------------------------ */}
            {/* SECTION 3: DEPOSIT MANAGEMENT                                */}
            {/* ------------------------------------------------------------ */}
            {activeSection === 'deposit' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                      <ArrowDownLeft className="w-6 h-6 text-emerald-400" />
                      Manajemen Permintaan Deposit
                    </h1>
                    <p className="text-xs text-purple-200/80 mt-0.5">
                      Verifikasi dan setujui pengisian saldo koin pemain secara instan.
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#17092B] border border-fuchsia-500/20">
                    {(['all', 'proses', 'sukses', 'batal'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setDepositFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                          depositFilter === st
                            ? 'bg-emerald-600 text-white'
                            : 'text-purple-300 hover:text-white'
                        }`}
                      >
                        {st === 'all' ? 'Semua' : st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#17092B] border border-fuchsia-500/25 p-5 overflow-x-auto shadow-lg">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-fuchsia-500/20 text-purple-300">
                        <th className="py-3 px-3 font-semibold">ID Deposit</th>
                        <th className="py-3 px-3 font-semibold">Nama Pengirim</th>
                        <th className="py-3 px-3 font-semibold">Metode Transfer</th>
                        <th className="py-3 px-3 font-semibold text-right">Nominal Koin</th>
                        <th className="py-3 px-3 font-semibold text-center">Status</th>
                        <th className="py-3 pl-3 font-semibold text-right">Aksi Kasir</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-fuchsia-500/10">
                      {depositList
                        .filter((t) => depositFilter === 'all' || t.status === depositFilter)
                        .map((tx) => (
                          <tr key={tx.id} className="hover:bg-white/[0.02]">
                            <td className="py-3 px-3 font-mono font-bold text-white">{tx.id}</td>
                            <td className="py-3 px-3 font-semibold text-purple-100">{tx.accountName || 'Pemain'}</td>
                            <td className="py-3 px-3 text-purple-200">{tx.method}</td>
                            <td className="py-3 px-3 text-right font-mono font-bold text-emerald-300">
                              +{tx.amount.toLocaleString('id-ID')}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  tx.status === 'sukses'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : tx.status === 'proses'
                                    ? 'bg-amber-500/20 text-amber-300'
                                    : 'bg-rose-500/20 text-rose-300'
                                }`}
                              >
                                {tx.status}
                              </span>
                            </td>
                            <td className="py-3 pl-3 text-right space-x-2 whitespace-nowrap">
                              {tx.status !== 'sukses' && (
                                <button
                                  type="button"
                                  onClick={() => handleApproveDeposit(tx.id)}
                                  className="px-3 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold cursor-pointer shadow"
                                >
                                  Setujui ✓
                                </button>
                              )}
                              {tx.status !== 'batal' && (
                                <button
                                  type="button"
                                  onClick={() => handleRejectDeposit(tx.id)}
                                  className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 text-xs font-bold cursor-pointer"
                                >
                                  Tolak ✕
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ------------------------------------------------------------ */}
            {/* SECTION 4: WITHDRAW MANAGEMENT                               */}
            {/* ------------------------------------------------------------ */}
            {activeSection === 'withdraw' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                      <ArrowUpRight className="w-6 h-6 text-amber-400" />
                      Manajemen Permintaan Withdraw
                    </h1>
                    <p className="text-xs text-purple-200/80 mt-0.5">
                      Proses pencairan dana hasil rekor kemenangan game pemain ke rekening tujuan.
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#17092B] border border-fuchsia-500/20">
                    {(['all', 'proses', 'sukses', 'batal'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setWithdrawFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                          withdrawFilter === st
                            ? 'bg-amber-500 text-black font-bold'
                            : 'text-purple-300 hover:text-white'
                        }`}
                      >
                        {st === 'all' ? 'Semua' : st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl bg-[#17092B] border border-fuchsia-500/25 p-5 overflow-x-auto shadow-lg">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-fuchsia-500/20 text-purple-300">
                        <th className="py-3 px-3 font-semibold">ID Withdraw</th>
                        <th className="py-3 px-3 font-semibold">Nama Pemain</th>
                        <th className="py-3 px-3 font-semibold">Rekening / E-Wallet Tujuan</th>
                        <th className="py-3 px-3 font-semibold text-right">Nominal Tarik</th>
                        <th className="py-3 px-3 font-semibold text-center">Status</th>
                        <th className="py-3 pl-3 font-semibold text-right">Aksi Kasir</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-fuchsia-500/10">
                      {withdrawList
                        .filter((t) => withdrawFilter === 'all' || t.status === withdrawFilter)
                        .map((tx) => (
                          <tr key={tx.id} className="hover:bg-white/[0.02]">
                            <td className="py-3 px-3 font-mono font-bold text-white">{tx.id}</td>
                            <td className="py-3 px-3 font-semibold text-purple-100">{tx.accountName}</td>
                            <td className="py-3 px-3 text-purple-200">
                              <span className="font-semibold block">{tx.method}</span>
                              <span className="text-[11px] text-purple-300/70 font-mono">{tx.accountNumber}</span>
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-bold text-amber-300">
                              -{tx.amount.toLocaleString('id-ID')}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  tx.status === 'sukses'
                                    ? 'bg-emerald-500/20 text-emerald-300'
                                    : tx.status === 'proses'
                                    ? 'bg-amber-500/20 text-amber-300'
                                    : 'bg-rose-500/20 text-rose-300'
                                }`}
                              >
                                {tx.status}
                              </span>
                            </td>
                            <td className="py-3 pl-3 text-right space-x-2 whitespace-nowrap">
                              {tx.status !== 'sukses' && (
                                <button
                                  type="button"
                                  onClick={() => handleApproveWithdraw(tx.id)}
                                  className="px-3 py-1 rounded-lg bg-amber-400 hover:bg-yellow-300 text-black text-xs font-bold cursor-pointer shadow"
                                >
                                  Cairkan Dana ✓
                                </button>
                              )}
                              {tx.status !== 'batal' && (
                                <button
                                  type="button"
                                  onClick={() => handleRejectWithdraw(tx.id)}
                                  className="px-3 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-300 text-xs font-bold cursor-pointer"
                                >
                                  Tolak
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ------------------------------------------------------------ */}
            {/* SECTION 5: REFERRAL MANAGEMENT                               */}
            {/* ------------------------------------------------------------ */}
            {activeSection === 'referral' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                    <Share2 className="w-6 h-6 text-pink-400" />
                    Manajemen Program Referal
                  </h1>
                  <p className="text-xs text-purple-200/80 mt-0.5">
                    Pantau kinerja kode referal pemain dan atur besaran komisi reward koin.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  <div className="p-5 rounded-2xl bg-[#17092B] border border-fuchsia-500/25">
                    <span className="text-xs text-purple-300">Total Kode Aktif</span>
                    <strong className="text-2xl font-display font-extrabold text-white block mt-2">
                      124 Kode
                    </strong>
                  </div>
                  <div className="p-5 rounded-2xl bg-[#17092B] border border-fuchsia-500/25">
                    <span className="text-xs text-purple-300">Total Teman Diundang</span>
                    <strong className="text-2xl font-display font-extrabold text-pink-300 block mt-2">
                      348 Teman
                    </strong>
                  </div>
                  <div className="p-5 rounded-2xl bg-[#17092B] border border-fuchsia-500/25">
                    <span className="text-xs text-purple-300">Total Komisi Dibagikan</span>
                    <strong className="text-2xl font-display font-extrabold text-yellow-300 block mt-2 font-mono">
                      87.000 Koin
                    </strong>
                  </div>
                </div>

                {/* Tier Settings */}
                <div className="p-6 rounded-2xl bg-[#17092B] border border-fuchsia-500/25 space-y-4">
                  <h3 className="font-display text-base font-bold text-white">
                    Pengaturan Besaran Komisi Ambassador Tier
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                    <div className="p-3.5 rounded-xl bg-[#120524] border border-fuchsia-500/20">
                      <span className="text-purple-300 block">Tier 1: Scout</span>
                      <strong className="text-yellow-300 font-mono text-sm">150 Koin / Teman</strong>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#120524] border border-fuchsia-500/20">
                      <span className="text-purple-300 block">Tier 2: Master</span>
                      <strong className="text-yellow-300 font-mono text-sm">250 Koin / Teman</strong>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#120524] border border-fuchsia-500/20">
                      <span className="text-purple-300 block">Tier 3: Legend</span>
                      <strong className="text-yellow-300 font-mono text-sm">400 Koin / Teman</strong>
                    </div>
                    <div className="p-3.5 rounded-xl bg-[#120524] border border-fuchsia-500/20">
                      <span className="text-purple-300 block">Tier 4: Champion</span>
                      <strong className="text-yellow-300 font-mono text-sm">600 Koin / Teman</strong>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ------------------------------------------------------------ */}
            {/* SECTION 6: GAME & TOURNAMENT MANAGEMENT                      */}
            {/* ------------------------------------------------------------ */}
            {activeSection === 'games' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                    <Gamepad2 className="w-6 h-6 text-yellow-400" />
                    Katalog Game & Turnamen Mingguan
                  </h1>
                  <p className="text-xs text-purple-200/80 mt-0.5">
                    Atur status 12 permainan arcade aktif dan event mingguan piala raja.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {GAMES.map((g) => (
                    <div
                      key={g.id}
                      className="p-4 rounded-xl bg-[#17092B] border border-fuchsia-500/25 flex items-center justify-between gap-3"
                    >
                      <div>
                        <h4 className="font-bold text-sm text-white">{g.title}</h4>
                        <span className="text-[11px] text-purple-300">{g.categoryLabel}</span>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                        Aktif Online
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ------------------------------------------------------------ */}
            {/* SECTION 7: LIVE CHAT INBOX                                   */}
            {/* ------------------------------------------------------------ */}
            {activeSection === 'chat' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                    <MessageSquare className="w-6 h-6 text-emerald-400" />
                    Kotak Masuk Live Chat CS (24/7)
                  </h1>
                  <p className="text-xs text-purple-200/80 mt-0.5">
                    Balas pesan obrolan bantuan pemain langsung dari admin desk.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#17092B] border border-fuchsia-500/25 flex flex-col h-[520px] overflow-hidden">
                  <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#110323]">
                    {adminChatList.map((m) => {
                      const isAgent = m.senderRole === 'agent';
                      return (
                        <div
                          key={m.id}
                          className={`flex flex-col ${isAgent ? 'items-end' : 'items-start'}`}
                        >
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[11px] font-bold text-purple-300">{m.sender}</span>
                            <span className="text-[9px] text-purple-400/60 font-mono">{m.timestamp}</span>
                          </div>
                          <div
                            className={`px-4 py-2.5 rounded-2xl max-w-lg text-xs ${
                              isAgent
                                ? 'bg-gradient-to-r from-purple-700 to-fuchsia-700 text-white rounded-tr-none'
                                : 'bg-[#1F0A38] border border-fuchsia-500/20 text-purple-100 rounded-tl-none'
                            }`}
                          >
                            {m.text}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={handleAdminSendReply}
                    className="p-4 bg-[#180A2E] border-t border-fuchsia-500/20 flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={adminReplyText}
                      onChange={(e) => setAdminReplyText(e.target.value)}
                      placeholder="Tulis balasan resmi Admin ke pemain..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-[#0F041D] border border-fuchsia-400/30 text-white text-xs focus:outline-none focus:border-yellow-400"
                    />
                    <button
                      type="submit"
                      disabled={!adminReplyText.trim()}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 hover:from-amber-300 text-black font-bold text-xs cursor-pointer flex items-center gap-1.5 disabled:opacity-40"
                    >
                      <Send className="w-4 h-4" />
                      Kirim Balasan
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* ------------------------------------------------------------ */}
            {/* SECTION 8: SYSTEM SETTINGS                                   */}
            {/* ------------------------------------------------------------ */}
            {activeSection === 'settings' && (
              <div className="space-y-6">
                <div>
                  <h1 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                    <Settings className="w-6 h-6 text-fuchsia-400" />
                    Pengaturan Sistem Kasir & Portal
                  </h1>
                  <p className="text-xs text-purple-200/80 mt-0.5">
                    Konfigurasi parameter operasional situs, batas limit kasir, dan kontak admin.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#17092B] border border-fuchsia-500/25 p-6 sm:p-8 space-y-6 max-w-2xl">
                  <div>
                    <label className="block text-xs font-bold text-purple-300 uppercase mb-2">
                      Nama Portal
                    </label>
                    <input
                      type="text"
                      value={siteName}
                      onChange={(e) => setSiteName(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-purple-300 uppercase mb-2">
                        Batas Minimal Deposit (Koin)
                      </label>
                      <input
                        type="text"
                        value={minDeposit}
                        onChange={(e) => setMinDeposit(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white font-mono text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-purple-300 uppercase mb-2">
                        Batas Minimal Withdraw (Koin)
                      </label>
                      <input
                        type="text"
                        value={minWithdraw}
                        onChange={(e) => setMinWithdraw(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white font-mono text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-purple-300 uppercase mb-2">
                      Kontak WhatsApp Resmi CS
                    </label>
                    <input
                      type="text"
                      value={adminWaContact}
                      onChange={(e) => setAdminWaContact(e.target.value)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white text-sm font-mono"
                    />
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-xl bg-[#120524] border border-fuchsia-500/20">
                    <div>
                      <strong className="text-white text-sm block">Mode Pemeliharaan (Maintenance)</strong>
                      <span className="text-xs text-purple-300/80">Kunci akses game untuk perbaikan sistem berkala</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setMaintenanceMode((m) => !m)}
                      className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                        maintenanceMode ? 'bg-amber-400' : 'bg-gray-700'
                      }`}
                    >
                      <span
                        className={`absolute top-1 w-4 h-4 rounded-full bg-black transition-transform ${
                          maintenanceMode ? 'left-7' : 'left-1'
                        }`}
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      sfx.win(muted);
                      onShowToast('Pengaturan sistem berhasil disimpan! ✓');
                    }}
                    className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 text-black font-extrabold text-xs uppercase tracking-wide cursor-pointer shadow"
                  >
                    Simpan Perubahan
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* MODAL: EDIT COINS                                                  */}
      {/* ------------------------------------------------------------------ */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#17092B] border border-yellow-400/40 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Coins className="w-5 h-5 text-yellow-300" />
                Atur Saldo Koin Pemain
              </h3>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="w-8 h-8 rounded-lg hover:bg-white/10 text-purple-300 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-[#120524] text-xs space-y-1">
              <p><strong className="text-white">Pemain:</strong> {editingUser.username}</p>
              <p><strong className="text-white">Saldo Saat Ini:</strong> {editingUser.coins.toLocaleString('id-ID')} Koin</p>
            </div>

            <form onSubmit={handleSaveCoinsAdjustment} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-purple-300 uppercase mb-2">
                  Penyesuaian Koin (+ untuk tambah, - untuk potong)
                </label>
                <input
                  type="text"
                  value={coinAdjustment}
                  onChange={(e) => setCoinAdjustment(e.target.value)}
                  placeholder="Contoh: 5000 atau -2000"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white font-mono text-sm focus:outline-none focus:border-yellow-400"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-white cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-black font-bold text-xs uppercase tracking-wide cursor-pointer shadow"
                >
                  Terapkan Koin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------------ */}
      {/* MODAL: ADD USER                                                    */}
      {/* ------------------------------------------------------------------ */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#17092B] border border-fuchsia-400/40 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-fuchsia-400" />
                Tambah Pemain Manual
              </h3>
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                className="w-8 h-8 rounded-lg hover:bg-white/10 text-purple-300 hover:text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateNewUser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-purple-300 uppercase mb-1.5">
                  Username Pemain
                </label>
                <input
                  type="text"
                  required
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  placeholder="Contoh: GamerSejati99"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white text-xs focus:outline-none focus:border-fuchsia-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-purple-300 uppercase mb-1.5">
                  Email (Opsional)
                </label>
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="pemain@email.com"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white text-xs focus:outline-none focus:border-fuchsia-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-purple-300 uppercase mb-1.5">
                  Role Akun
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as any)}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#100320] border border-fuchsia-400/30 text-white text-xs cursor-pointer"
                >
                  <option value="pemain">Pemain Standar</option>
                  <option value="vip">Pemain VIP</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-white cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-fuchsia-600 to-purple-600 hover:from-fuchsia-500 text-white font-bold text-xs uppercase tracking-wide cursor-pointer shadow"
                >
                  Simpan Pemain
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
