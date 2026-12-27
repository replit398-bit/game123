import { Calendar, Gamepad2, HelpCircle, Play, Trophy, X } from 'lucide-react';
import { GAMES, WEEKLY_EVENTS } from '../data/games';
import type { GameId, LocalStats, PlayerProfile } from '../types/game';

/* ------------------------------------------------------------------ */
/* WEEKLY EVENT MODAL                                                 */
/* ------------------------------------------------------------------ */
interface EventModalProps {
  onClose: () => void;
  onPlayGame: (gameId: GameId) => void;
}

export function EventModal({ onClose, onPlayGame }: EventModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#080210]/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-xl rounded-2xl bg-[#180a2e] border border-yellow-400/40 overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-[#4a0e78] to-[#86198f]">
          <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-300" />
            Tantangan Arcade Mingguan
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup event"
            className="w-8 h-8 rounded-lg hover:bg-white/15 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-purple-100/85">
            Uji kemampuanmu di tantangan gratis minggu ini. Semua lencana bersifat hiburan untuk koleksi profil lokalmu.
          </p>
          <div className="space-y-3">
            {WEEKLY_EVENTS.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-[#220e42] border border-fuchsia-400/25"
              >
                <div>
                  <p className="text-xs text-yellow-300 font-medium flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {ev.period} · {ev.rewardLabel}
                  </p>
                  <h3 className="font-display text-base font-bold text-white mt-0.5">
                    {ev.title}
                  </h3>
                  <p className="text-xs text-purple-200/80 mt-0.5">{ev.target}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPlayGame(ev.gameId);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#C026D3] hover:bg-[#D946EF] text-white text-xs font-semibold whitespace-nowrap cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Mainkan
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* LEADERBOARD MODAL                                                  */
/* ------------------------------------------------------------------ */
interface LeaderboardModalProps {
  stats: LocalStats;
  profile: PlayerProfile | null;
  onClose: () => void;
  onPlayGame: (gameId: GameId) => void;
}

export function LeaderboardModal({
  stats,
  profile,
  onClose,
  onPlayGame,
}: LeaderboardModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#080210]/85 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl bg-[#180a2e] border border-fuchsia-400/40 overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 bg-[#220e42] border-b border-fuchsia-500/20">
          <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-300" />
            Papan Skor & Rekor Pribadi
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup papan skor"
            className="w-8 h-8 rounded-lg hover:bg-white/10 text-purple-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          <p className="text-xs text-purple-200/80 mb-4">
            Menampilkan perbandingan rekor skormu ({profile?.username ?? 'Tamu'}) dengan target komunitas pada tiap game gratis.
          </p>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-fuchsia-500/20 text-xs text-purple-300">
                  <th className="py-2.5 pr-3 font-semibold">Game</th>
                  <th className="py-2.5 px-3 font-semibold">Kategori</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Skor Kamu</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Target Komunitas</th>
                  <th className="py-2.5 pl-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fuchsia-500/10">
                {GAMES.map((g) => {
                  const mine = stats.highScores[g.id];
                  return (
                    <tr key={g.id} className="hover:bg-white/[0.03]">
                      <td className="py-2.5 pr-3 font-semibold text-white whitespace-nowrap">
                        {g.title}
                      </td>
                      <td className="py-2.5 px-3 text-purple-300 text-xs whitespace-nowrap">
                        {g.categoryLabel}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-300 whitespace-nowrap">
                        {mine !== undefined ? `${mine} ${g.scoreUnit}` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-yellow-300 whitespace-nowrap">
                        {g.defaultBenchmark} {g.scoreUnit}
                        <span className="text-[11px] text-purple-300/75 ml-1.5 font-sans">
                          ({g.benchmarkPlayer})
                        </span>
                      </td>
                      <td className="py-2.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onPlayGame(g.id);
                          }}
                          className="text-xs font-semibold text-fuchsia-300 hover:text-white cursor-pointer"
                        >
                          Main
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* HELP / INFO DRAWER                                                 */
/* ------------------------------------------------------------------ */
interface HelpModalProps {
  onClose: () => void;
}

export function HelpModal({ onClose }: HelpModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-[#080210]/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#180a2e] border border-fuchsia-400/40 overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 bg-[#220e42] border-b border-fuchsia-500/20">
          <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-sky-300" />
            Panduan & Tentang FreePlay
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan"
            className="w-8 h-8 rounded-lg hover:bg-white/10 text-purple-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-sm text-purple-100/90 leading-relaxed">
          <p className="flex items-start gap-2.5">
            <Gamepad2 className="w-5 h-5 text-fuchsia-300 shrink-0 mt-0.5" />
            <span>
              <strong>FreePlay Arcade</strong> adalah portal game browser 100% gratis bergaya arcade & puzzle kasual. Semua permainan berjalan langsung di perangkatmu tanpa download dan tanpa transaksi uang.
            </span>
          </p>
          <div className="p-3.5 rounded-xl bg-[#120624] border border-fuchsia-500/20 text-xs space-y-1.5 text-purple-200">
            <p><strong className="text-white">Panah / WASD:</strong> Gerakkan karakter di Neon Snake, Asteroid Dodge, 2048 Nova, dan lainnya.</p>
            <p><strong className="text-white">Spasi / Klik:</strong> Melompat di Flappy Orb atau mulai ulang ronde.</p>
            <p><strong className="text-white">Esc:</strong> Keluar dari layar permainan kembali ke lobi.</p>
            <p><strong className="text-white">Suara:</strong> Efek audio dapat dinyalakan atau dibisukan dari bar atas maupun di dalam jendela game.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-xl bg-[#9333EA] hover:bg-[#A855F7] text-white font-semibold text-sm cursor-pointer"
          >
            Mengerti, Selamat Bermain!
          </button>
        </div>
      </div>
    </div>
  );
}
