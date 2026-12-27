import { useEffect, useState } from 'react';
import { Heart, RotateCcw, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import type { GameItem } from '../types/game';
import {
  AsteroidDodgeGame,
  BreakerGame,
  FlappyGame,
  SnakeGame,
  StarCatcherGame,
} from './games/ArcadeCanvasGames';
import {
  Game2048,
  MathSprintGame,
  MemoryFlipGame,
  TicTacToeGame,
} from './games/PuzzleGames';
import { ColorMatchGame, ReactionGame, SimonGame } from './games/MiniReflexGames';

interface GamePlayerModalProps {
  game: GameItem;
  bestScore?: number;
  isFavorite: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onToggleFavorite: () => void;
  onClose: () => void;
  onRecordScore: (score: number) => void;
}

export function GamePlayerModal({
  game,
  bestScore,
  isFavorite,
  muted,
  onToggleMute,
  onToggleFavorite,
  onClose,
  onRecordScore,
}: GamePlayerModalProps) {
  const [liveScore, setLiveScore] = useState(0);
  const [restartKey, setRestartKey] = useState(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const sharedProps = {
    muted,
    restartKey,
    onScoreChange: setLiveScore,
    onGameOver: onRecordScore,
  };

  const renderGame = () => {
    switch (game.id) {
      case 'neon-snake':
        return <SnakeGame {...sharedProps} />;
      case 'brick-breaker':
        return <BreakerGame {...sharedProps} />;
      case 'flappy-orb':
        return <FlappyGame {...sharedProps} />;
      case 'asteroid-dodge':
        return <AsteroidDodgeGame {...sharedProps} />;
      case 'star-catcher':
        return <StarCatcherGame {...sharedProps} />;
      case 'game-2048':
        return <Game2048 {...sharedProps} />;
      case 'memory-flip':
        return <MemoryFlipGame {...sharedProps} />;
      case 'tic-tac-toe':
        return <TicTacToeGame {...sharedProps} />;
      case 'math-sprint':
        return <MathSprintGame {...sharedProps} />;
      case 'reaction-time':
        return <ReactionGame {...sharedProps} />;
      case 'color-match':
        return <ColorMatchGame {...sharedProps} />;
      case 'simon-memory':
        return <SimonGame {...sharedProps} />;
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#080210]/90 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`Memainkan ${game.title}`}
    >
      <div className="w-full max-w-3xl rounded-2xl bg-[#16082c] border border-fuchsia-400/40 shadow-[0_24px_80px_-16px_rgba(192,38,211,0.5)] overflow-hidden my-auto">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-[#1e0a3c] border-b border-fuchsia-500/20">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold text-white truncate">
              {game.title}
            </h2>
            <p className="text-xs text-purple-200/80">
              {game.categoryLabel} · Gratis Tanpa Download
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-3 mr-2 text-xs font-mono tabular-nums">
              <span className="text-purple-200">
                Skor: <strong className="text-white">{liveScore}</strong>
              </span>
              {bestScore !== undefined && (
                <span className="inline-flex items-center gap-1 text-yellow-300">
                  <Trophy className="w-3.5 h-3.5" />
                  {bestScore} {game.scoreUnit}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onToggleFavorite}
              aria-label={isFavorite ? 'Hapus dari favorit' : 'Tambah ke favorit'}
              className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-colors cursor-pointer ${
                isFavorite
                  ? 'bg-pink-600/30 border-pink-400/60 text-pink-300'
                  : 'bg-[#2a114d] border-white/10 text-purple-200 hover:text-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
              className="w-9 h-9 rounded-lg bg-[#2a114d] border border-white/10 text-purple-200 hover:text-white flex items-center justify-center cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setRestartKey((k) => k + 1)}
              aria-label="Ulangi game"
              className="w-9 h-9 rounded-lg bg-[#2a114d] border border-white/10 text-purple-200 hover:text-white flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup game"
              className="w-9 h-9 rounded-lg bg-rose-600/80 hover:bg-rose-500 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Game Canvas Area */}
        <div className="px-4 py-6 sm:p-8 flex flex-col items-center justify-center min-h-[380px] bg-[radial-gradient(circle_at_top,rgba(192,38,211,0.12),transparent_55%)]">
          {renderGame()}
        </div>

        {/* Footer instructions */}
        <div className="px-5 py-3 bg-[#120524] border-t border-fuchsia-500/15 flex flex-wrap items-center justify-between gap-2 text-xs text-purple-200/80">
          <span>
            Kontrol: <strong className="text-purple-100">{game.controls}</strong>
          </span>
          <span className="sm:hidden font-mono tabular-nums text-yellow-300">
            Skor: {liveScore} {bestScore !== undefined ? `· Rekor: ${bestScore}` : ''}
          </span>
          <span className="hidden sm:inline text-purple-300/70">
            Tekan Esc untuk kembali ke lobi
          </span>
        </div>
      </div>
    </div>
  );
}
