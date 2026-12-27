import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Circle,
  Diamond,
  Flame,
  Heart,
  Moon,
  RotateCcw,
  Star,
  Sun,
  Zap,
} from 'lucide-react';
import { sfx } from '../../utils/sound';
import type { MiniGameProps } from './ArcadeCanvasGames';

/* ------------------------------------------------------------------ */
/* 1. 2048 NOVA                                                       */
/* ------------------------------------------------------------------ */
type Board = number[][];

function createEmptyBoard(): Board {
  return Array.from({ length: 4 }, () => [0, 0, 0, 0]);
}

function addRandomTile(board: Board): Board {
  const next = board.map((r) => [...r]);
  const empty: { r: number; c: number }[] = [];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (next[r][c] === 0) empty.push({ r, c });
    }
  }
  if (empty.length === 0) return next;
  const pick = empty[Math.floor(Math.random() * empty.length)];
  next[pick.r][pick.c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

function slideRowLeft(row: number[]): { row: number[]; gained: number } {
  const filtered = row.filter((v) => v !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < filtered.length; i++) {
    if (filtered[i] === filtered[i + 1]) {
      const merged = filtered[i] * 2;
      out.push(merged);
      gained += merged;
      i++;
    } else {
      out.push(filtered[i]);
    }
  }
  while (out.length < 4) out.push(0);
  return { row: out, gained };
}

function rotateCW(board: Board): Board {
  const next = createEmptyBoard();
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      next[c][3 - r] = board[r][c];
    }
  }
  return next;
}

function moveBoard(
  board: Board,
  dir: 'left' | 'right' | 'up' | 'down'
): { board: Board; gained: number; changed: boolean } {
  const rotCount =
    dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
  let working = board.map((r) => [...r]);
  for (let i = 0; i < rotCount; i++) working = rotateCW(working);

  let gained = 0;
  let changed = false;
  const slid = working.map((row) => {
    const res = slideRowLeft(row);
    gained += res.gained;
    if (res.row.some((v, idx) => v !== row[idx])) changed = true;
    return res.row;
  });

  working = slid;
  for (let i = 0; i < (4 - rotCount) % 4; i++) working = rotateCW(working);
  return { board: working, gained, changed };
}

function hasValidMove(board: Board): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (board[r][c] === 0) return true;
      if (r < 3 && board[r][c] === board[r + 1][c]) return true;
      if (c < 3 && board[r][c] === board[r][c + 1]) return true;
    }
  }
  return false;
}

const TILE_STYLES: Record<number, string> = {
  0: 'bg-[#1a0b30]/80 text-transparent',
  2: 'bg-[#321559] text-purple-100',
  4: 'bg-[#4b1e85] text-white',
  8: 'bg-[#7c22ce] text-white',
  16: 'bg-[#a21caf] text-white',
  32: 'bg-[#c026d3] text-white',
  64: 'bg-[#db2777] text-white',
  128: 'bg-[#0ea5e9] text-white',
  256: 'bg-[#10b981] text-white',
  512: 'bg-[#f59e0b] text-[#1a082d]',
  1024: 'bg-[#facc15] text-[#1a082d]',
  2048: 'bg-gradient-to-br from-yellow-300 to-amber-500 text-[#1a082d]',
};

export function Game2048({
  muted,
  restartKey,
  onScoreChange,
  onGameOver,
}: MiniGameProps) {
  const initBoard = () => addRandomTile(addRandomTile(createEmptyBoard()));
  const [board, setBoard] = useState<Board>(initBoard);
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);

  const reset = useCallback(() => {
    setBoard(initBoard());
    setScore(0);
    setOver(false);
    onScoreChange(0);
  }, [onScoreChange]);

  useEffect(() => {
    if (restartKey > 0) reset();
  }, [restartKey, reset]);

  const performMove = useCallback(
    (dir: 'left' | 'right' | 'up' | 'down') => {
      if (over) return;
      setBoard((prev) => {
        const res = moveBoard(prev, dir);
        if (!res.changed) return prev;
        const nextBoard = addRandomTile(res.board);
        setScore((prevScore) => {
          const updated = prevScore + res.gained;
          onScoreChange(updated);
          if (!hasValidMove(nextBoard)) {
            setOver(true);
            sfx.gameOver(muted);
            onGameOver(updated);
          } else if (res.gained > 0) {
            sfx.score(muted);
          } else {
            sfx.pop(muted);
          }
          return updated;
        });
        return nextBoard;
      });
    },
    [muted, onGameOver, onScoreChange, over]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
      }
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') performMove('left');
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') performMove('right');
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') performMove('up');
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') performMove('down');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [performMove]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative p-3 rounded-2xl bg-[#120624] border border-fuchsia-400/35">
        <div className="grid grid-cols-4 gap-2.5 w-[min(80vw,320px)] h-[min(80vw,320px)]">
          {board.flat().map((value, idx) => (
            <div
              key={idx}
              className={`rounded-xl flex items-center justify-center font-display font-extrabold tabular-nums transition-transform duration-150 ${
                value >= 1024 ? 'text-xl' : value >= 128 ? 'text-2xl' : 'text-3xl'
              } ${TILE_STYLES[value] ?? 'bg-yellow-400 text-[#1a082d]'}`}
            >
              {value > 0 ? value : ''}
            </div>
          ))}
        </div>
        {over && (
          <div className="absolute inset-0 bg-[#0d0419]/82 rounded-2xl flex flex-col items-center justify-center p-5 text-center">
            <h3 className="font-display text-2xl font-bold text-white">Langkah Habis!</h3>
            <p className="text-yellow-300 font-mono font-bold text-lg mt-1 tabular-nums">
              Skor: {score} poin
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white font-semibold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Main Lagi
            </button>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => performMove('left')} aria-label="Geser kiri" className="w-11 h-11 rounded-xl bg-[#241042] hover:bg-[#3a1a6b] text-white flex items-center justify-center cursor-pointer">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button type="button" onClick={() => performMove('up')} aria-label="Geser atas" className="w-11 h-11 rounded-xl bg-[#241042] hover:bg-[#3a1a6b] text-white flex items-center justify-center cursor-pointer">
          <ArrowUp className="w-5 h-5" />
        </button>
        <button type="button" onClick={() => performMove('down')} aria-label="Geser bawah" className="w-11 h-11 rounded-xl bg-[#241042] hover:bg-[#3a1a6b] text-white flex items-center justify-center cursor-pointer">
          <ArrowDown className="w-5 h-5" />
        </button>
        <button type="button" onClick={() => performMove('right')} aria-label="Geser kanan" className="w-11 h-11 rounded-xl bg-[#241042] hover:bg-[#3a1a6b] text-white flex items-center justify-center cursor-pointer">
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. MEMORY FLIP                                                     */
/* ------------------------------------------------------------------ */
const CARD_ICONS = [Star, Heart, Zap, Moon, Sun, Flame, Diamond, Circle];
const CARD_COLORS = [
  'text-yellow-300',
  'text-rose-400',
  'text-cyan-300',
  'text-indigo-300',
  'text-amber-300',
  'text-orange-400',
  'text-fuchsia-300',
  'text-emerald-300',
];

interface MemCard {
  uid: number;
  pairId: number;
  flipped: boolean;
  matched: boolean;
}

function buildDeck(): MemCard[] {
  const deck: MemCard[] = [];
  for (let i = 0; i < 8; i++) {
    deck.push({ uid: i * 2, pairId: i, flipped: false, matched: false });
    deck.push({ uid: i * 2 + 1, pairId: i, flipped: false, matched: false });
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function MemoryFlipGame({
  muted,
  restartKey,
  onScoreChange,
  onGameOver,
}: MiniGameProps) {
  const [cards, setCards] = useState<MemCard[]>(buildDeck);
  const [picked, setPicked] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [done, setDone] = useState(false);

  const reset = useCallback(() => {
    setCards(buildDeck());
    setPicked([]);
    setMoves(0);
    setLocked(false);
    setDone(false);
    onScoreChange(0);
  }, [onScoreChange]);

  useEffect(() => {
    if (restartKey > 0) reset();
  }, [restartKey, reset]);

  const handleFlip = (idx: number) => {
    if (locked || cards[idx].flipped || cards[idx].matched) return;
    sfx.pop(muted);
    const nextCards = cards.map((c, i) => (i === idx ? { ...c, flipped: true } : c));
    const nextPicked = [...picked, idx];
    setCards(nextCards);
    setPicked(nextPicked);

    if (nextPicked.length === 2) {
      const [a, b] = nextPicked;
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      if (nextCards[a].pairId === nextCards[b].pairId) {
        sfx.score(muted);
        const matchedDeck = nextCards.map((c, i) =>
          i === a || i === b ? { ...c, matched: true } : c
        );
        setCards(matchedDeck);
        setPicked([]);
        const matchedPairs = matchedDeck.filter((c) => c.matched).length / 2;
        const estScore = Math.max(100, matchedPairs * 125 - nextMoves * 10);
        onScoreChange(estScore);
        if (matchedPairs === 8) {
          sfx.win(muted);
          setDone(true);
          onGameOver(estScore);
        }
      } else {
        setLocked(true);
        window.setTimeout(() => {
          setCards((curr) =>
            curr.map((c, i) => (i === a || i === b ? { ...c, flipped: false } : c))
          );
          setPicked([]);
          setLocked(false);
        }, 620);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm text-purple-200/90 tabular-nums">
        Langkah: <strong className="text-white">{moves}</strong> · Pasangan:{' '}
        <strong className="text-yellow-300">
          {cards.filter((c) => c.matched).length / 2}/8
        </strong>
      </p>
      <div className="relative grid grid-cols-4 gap-3 w-[min(84vw,340px)]">
        {cards.map((card, idx) => {
          const Icon = CARD_ICONS[card.pairId];
          const isOpen = card.flipped || card.matched;
          return (
            <button
              key={card.uid}
              type="button"
              onClick={() => handleFlip(idx)}
              className={`aspect-square rounded-2xl border flex items-center justify-center transition-all duration-150 cursor-pointer ${
                card.matched
                  ? 'bg-emerald-950/60 border-emerald-400/50'
                  : isOpen
                  ? 'bg-[#2b124f] border-fuchsia-400'
                  : 'bg-gradient-to-br from-[#3b156e] to-[#230c44] border-purple-500/35 hover:border-fuchsia-400/70'
              }`}
              aria-label={isOpen ? 'Kartu terbuka' : 'Kartu tertutup'}
            >
              {isOpen ? (
                <Icon className={`w-8 h-8 ${CARD_COLORS[card.pairId]}`} />
              ) : (
                <span className="text-lg font-display font-bold text-purple-300/60">?</span>
              )}
            </button>
          );
        })}
        {done && (
          <div className="absolute inset-0 bg-[#0d0419]/82 rounded-2xl flex flex-col items-center justify-center p-5 text-center">
            <h3 className="font-display text-2xl font-bold text-white">Hebat! Selesai</h3>
            <p className="text-yellow-300 text-sm mt-1 tabular-nums">
              Tuntas dalam {moves} langkah
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white font-semibold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Main Lagi
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. TIC-TAC-TOE                                                     */
/* ------------------------------------------------------------------ */
const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: (string | null)[]): string | null {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  }
  return board.every(Boolean) ? 'DRAW' : null;
}

export function TicTacToeGame({
  muted,
  restartKey,
  onScoreChange,
  onGameOver,
}: MiniGameProps) {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [mode, setMode] = useState<'bot' | 'pvp'>('bot');
  const [wins, setWins] = useState(0);
  const [winner, setWinner] = useState<string | null>(null);

  const resetRound = useCallback(() => {
    setBoard(Array(9).fill(null));
    setTurn('X');
    setWinner(null);
  }, []);

  useEffect(() => {
    if (restartKey > 0) resetRound();
  }, [restartKey, resetRound]);

  const finishRound = useCallback(
    (res: string) => {
      setWinner(res);
      if (res === 'X') {
        sfx.win(muted);
        setWins((w) => {
          const nw = w + 1;
          onScoreChange(nw);
          onGameOver(nw);
          return nw;
        });
      } else if (res === 'O') {
        sfx.gameOver(muted);
      } else {
        sfx.pop(muted);
      }
    },
    [muted, onGameOver, onScoreChange]
  );

  const pickBotMove = (b: (string | null)[]): number => {
    const empties = b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    // Win if possible
    for (const idx of empties) {
      const copy = [...b];
      copy[idx] = 'O';
      if (checkWinner(copy) === 'O') return idx;
    }
    // Block player
    for (const idx of empties) {
      const copy = [...b];
      copy[idx] = 'X';
      if (checkWinner(copy) === 'X') return idx;
    }
    if (b[4] === null) return 4;
    return empties[Math.floor(Math.random() * empties.length)];
  };

  const handleCell = (idx: number) => {
    if (winner || board[idx]) return;
    if (mode === 'bot' && turn !== 'X') return;

    sfx.pop(muted);
    const next = [...board];
    next[idx] = turn;
    setBoard(next);
    const res = checkWinner(next);
    if (res) {
      finishRound(res);
      return;
    }

    if (mode === 'bot') {
      setTurn('O');
      window.setTimeout(() => {
        const move = pickBotMove(next);
        if (move === undefined) return;
        const botBoard = [...next];
        botBoard[move] = 'O';
        setBoard(botBoard);
        const botRes = checkWinner(botBoard);
        if (botRes) {
          finishRound(botRes);
        } else {
          setTurn('X');
        }
      }, 420);
    } else {
      setTurn(turn === 'X' ? 'O' : 'X');
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex items-center gap-2 p-1 rounded-xl bg-[#180a2e] border border-purple-500/30">
        <button
          type="button"
          onClick={() => {
            setMode('bot');
            resetRound();
          }}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'bot' ? 'bg-[#9333EA] text-white' : 'text-purple-200 hover:text-white'
          }`}
        >
          Lawan Bot
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('pvp');
            resetRound();
          }}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'pvp' ? 'bg-[#9333EA] text-white' : 'text-purple-200 hover:text-white'
          }`}
        >
          2 Pemain
        </button>
      </div>

      <p className="text-sm text-purple-200 tabular-nums">
        {winner
          ? winner === 'DRAW'
            ? 'Hasil Seri!'
            : `Pemenang: ${winner}`
          : `Giliran: ${turn}`}{' '}
        · Menang X: <strong className="text-yellow-300">{wins}</strong>
      </p>

      <div className="grid grid-cols-3 gap-2.5 w-[min(80vw,288px)]">
        {board.map((cell, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleCell(idx)}
            className="aspect-square rounded-2xl bg-[#1d0c38] hover:bg-[#2c1252] border border-fuchsia-400/30 flex items-center justify-center font-display text-4xl font-extrabold transition-colors cursor-pointer"
            aria-label={`Kotak ${idx + 1}`}
          >
            <span className={cell === 'X' ? 'text-cyan-300' : 'text-pink-400'}>
              {cell}
            </span>
          </button>
        ))}
      </div>

      {winner && (
        <button
          type="button"
          onClick={resetRound}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white font-semibold text-sm cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Ronde Baru
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. MATH SPRINT (Hitung Cepat)                                      */
/* ------------------------------------------------------------------ */
interface MathQuestion {
  label: string;
  answer: number;
  choices: number[];
}

function makeQuestion(): MathQuestion {
  const ops = ['+', '-', '×'] as const;
  const op = ops[Math.floor(Math.random() * ops.length)];
  let a = 2 + Math.floor(Math.random() * 14);
  let b = 2 + Math.floor(Math.random() * 12);
  let answer = 0;
  if (op === '+') answer = a + b;
  if (op === '-') {
    if (b > a) [a, b] = [b, a];
    answer = a - b;
  }
  if (op === '×') {
    a = 2 + Math.floor(Math.random() * 9);
    b = 2 + Math.floor(Math.random() * 9);
    answer = a * b;
  }
  const set = new Set<number>([answer]);
  while (set.size < 4) {
    const delta = Math.floor(Math.random() * 9) - 4;
    if (delta !== 0 && answer + delta >= 0) set.add(answer + delta);
  }
  const choices = Array.from(set).sort(() => Math.random() - 0.5);
  return { label: `${a} ${op} ${b} = ?`, answer, choices };
}

export function MathSprintGame({
  muted,
  restartKey,
  onScoreChange,
  onGameOver,
}: MiniGameProps) {
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [question, setQuestion] = useState<MathQuestion>(makeQuestion);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);

  const reset = useCallback(() => {
    setScore(0);
    setTimeLeft(60);
    setQuestion(makeQuestion());
    setStatus('playing');
    onScoreChange(0);
  }, [onScoreChange]);

  useEffect(() => {
    if (restartKey > 0) reset();
  }, [restartKey, reset]);

  useEffect(() => {
    if (status !== 'playing') return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setStatus('over');
          sfx.win(muted);
          onGameOver(score);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [muted, onGameOver, score, status]);

  const answer = (val: number) => {
    if (status !== 'playing') return;
    if (val === question.answer) {
      sfx.score(muted);
      const nextScore = score + 1;
      setScore(nextScore);
      onScoreChange(nextScore);
    } else {
      sfx.hit(muted);
    }
    setQuestion(makeQuestion());
  };

  return (
    <div className="w-full max-w-sm flex flex-col items-center gap-5 py-2">
      {status === 'ready' && (
        <div className="text-center p-6 rounded-2xl bg-[#180a2e] border border-fuchsia-400/30 w-full">
          <h3 className="font-display text-2xl font-bold text-white">Hitung Cepat</h3>
          <p className="text-sm text-purple-200/85 mt-2">
            Jawab soal matematika sebanyak mungkin dalam waktu 60 detik.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white font-semibold text-sm cursor-pointer"
          >
            Mulai 60 Detik
          </button>
        </div>
      )}

      {status === 'playing' && (
        <>
          <div className="w-full flex items-center justify-between text-sm font-mono tabular-nums px-2">
            <span className="text-purple-200">
              Waktu: <strong className="text-yellow-300">{timeLeft}d</strong>
            </span>
            <span className="text-purple-200">
              Benar: <strong className="text-emerald-300">{score}</strong>
            </span>
          </div>
          <div className="w-full py-8 rounded-2xl bg-[#1c0c36] border border-fuchsia-400/35 text-center">
            <p className="font-display text-4xl font-extrabold text-white tabular-nums">
              {question.label}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 w-full">
            {question.choices.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => answer(c)}
                className="py-4 rounded-xl bg-[#27104a] hover:bg-[#9333EA] border border-fuchsia-400/25 text-white font-display text-2xl font-bold tabular-nums transition-colors cursor-pointer"
              >
                {c}
              </button>
            ))}
          </div>
        </>
      )}

      {status === 'over' && (
        <div className="text-center p-6 rounded-2xl bg-[#180a2e] border border-fuchsia-400/35 w-full">
          <h3 className="font-display text-2xl font-bold text-white">Waktu Habis!</h3>
          <p className="text-yellow-300 font-mono text-2xl font-bold mt-2 tabular-nums">
            {score} Jawaban Benar
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white font-semibold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Ulangi Tantangan
          </button>
        </div>
      )}
    </div>
  );
}
