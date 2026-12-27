import { useCallback, useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { sfx } from '../../utils/sound';
import type { MiniGameProps } from './ArcadeCanvasGames';

/* ------------------------------------------------------------------ */
/* 1. REACTION TIME (Refleks Kilat)                                   */
/* ------------------------------------------------------------------ */
export function ReactionGame({
  muted,
  restartKey,
  onScoreChange,
  onGameOver,
}: MiniGameProps) {
  const [phase, setPhase] = useState<'idle' | 'waiting' | 'go' | 'early' | 'done'>('idle');
  const [resultMs, setResultMs] = useState<number | null>(null);
  const startRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const startTest = useCallback(() => {
    clearTimer();
    setPhase('waiting');
    setResultMs(null);
    const delay = 1400 + Math.random() * 2400;
    timerRef.current = window.setTimeout(() => {
      startRef.current = performance.now();
      setPhase('go');
      sfx.pop(muted);
    }, delay);
  }, [muted]);

  useEffect(() => {
    if (restartKey > 0) startTest();
  }, [restartKey, startTest]);

  useEffect(() => () => clearTimer(), []);

  const handleTap = () => {
    if (phase === 'idle' || phase === 'early' || phase === 'done') {
      startTest();
      return;
    }
    if (phase === 'waiting') {
      clearTimer();
      sfx.hit(muted);
      setPhase('early');
      return;
    }
    if (phase === 'go') {
      const elapsed = Math.max(80, Math.round(performance.now() - startRef.current));
      setResultMs(elapsed);
      setPhase('done');
      sfx.score(muted);
      onScoreChange(elapsed);
      onGameOver(elapsed);
    }
  };

  const bgClass =
    phase === 'go'
      ? 'bg-emerald-500 border-emerald-200 text-[#052e16]'
      : phase === 'waiting'
      ? 'bg-rose-600 border-rose-300 text-white'
      : phase === 'early'
      ? 'bg-amber-500 border-amber-200 text-[#1a0a2e]'
      : 'bg-[#210d3d] border-fuchsia-400/45 text-white';

  return (
    <button
      type="button"
      onClick={handleTap}
      className={`w-[min(86vw,440px)] h-[260px] rounded-2xl border-2 flex flex-col items-center justify-center p-6 text-center transition-colors duration-100 cursor-pointer select-none ${bgClass}`}
    >
      {phase === 'idle' && (
        <>
          <h3 className="font-display text-2xl font-extrabold">Refleks Kilat</h3>
          <p className="text-sm text-purple-100 mt-2">
            Klik kotak ini untuk mulai. Tunggu sampai berubah hijau, lalu klik secepat mungkin!
          </p>
        </>
      )}
      {phase === 'waiting' && (
        <>
          <h3 className="font-display text-3xl font-extrabold">Tunggu Hijau...</h3>
          <p className="text-sm opacity-90 mt-2">Jangan klik terlalu cepat</p>
        </>
      )}
      {phase === 'go' && (
        <h3 className="font-display text-4xl font-extrabold">KLIK SEKARANG!</h3>
      )}
      {phase === 'early' && (
        <>
          <h3 className="font-display text-2xl font-extrabold">Terlalu Cepat!</h3>
          <p className="text-sm font-medium mt-2">Klik lagi untuk mengulangi</p>
        </>
      )}
      {phase === 'done' && (
        <>
          <p className="text-sm text-purple-200">Kecepatan reaksimu</p>
          <p className="font-mono text-5xl font-extrabold text-yellow-300 mt-1 tabular-nums">
            {resultMs} ms
          </p>
          <p className="text-sm text-purple-200 mt-3">Klik di sini untuk mencoba lagi</p>
        </>
      )}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* 2. COLOR MATCH (Tebak Warna)                                       */
/* ------------------------------------------------------------------ */
const PALETTE = [
  { name: 'MERAH', css: '#f43f5e' },
  { name: 'BIRU', css: '#38bdf8' },
  { name: 'HIJAU', css: '#34d399' },
  { name: 'KUNING', css: '#facc15' },
  { name: 'UNGU', css: '#c084fc' },
];

export function ColorMatchGame({
  muted,
  restartKey,
  onScoreChange,
  onGameOver,
}: MiniGameProps) {
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [wordIdx, setWordIdx] = useState(0);
  const [colorIdx, setColorIdx] = useState(1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);

  const nextPair = useCallback(() => {
    const w = Math.floor(Math.random() * PALETTE.length);
    const same = Math.random() < 0.5;
    const c = same ? w : (w + 1 + Math.floor(Math.random() * (PALETTE.length - 1))) % PALETTE.length;
    setWordIdx(w);
    setColorIdx(c);
  }, []);

  const reset = useCallback(() => {
    setScore(0);
    setTimeLeft(30);
    nextPair();
    setStatus('playing');
    onScoreChange(0);
  }, [nextPair, onScoreChange]);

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

  const guess = useCallback(
    (saysMatch: boolean) => {
      if (status !== 'playing') return;
      const actualMatch = wordIdx === colorIdx;
      if (saysMatch === actualMatch) {
        sfx.score(muted);
        const ns = score + 1;
        setScore(ns);
        onScoreChange(ns);
      } else {
        sfx.hit(muted);
      }
      nextPair();
    },
    [colorIdx, muted, nextPair, onScoreChange, score, status, wordIdx]
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (status !== 'playing') return;
      if (e.key === 'ArrowLeft') guess(false);
      if (e.key === 'ArrowRight') guess(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [guess, status]);

  return (
    <div className="w-full max-w-sm flex flex-col items-center gap-5">
      {status === 'ready' && (
        <div className="w-full text-center p-6 rounded-2xl bg-[#180a2e] border border-fuchsia-400/35">
          <h3 className="font-display text-2xl font-bold text-white">Tebak Warna</h3>
          <p className="text-sm text-purple-200/85 mt-2">
            Apakah arti kata sesuai dengan warna tintanya? Jawab sebanyak mungkin dalam 30 detik.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white font-semibold text-sm cursor-pointer"
          >
            Mulai 30 Detik
          </button>
        </div>
      )}

      {status === 'playing' && (
        <>
          <div className="w-full flex items-center justify-between text-sm font-mono tabular-nums">
            <span className="text-purple-200">
              Sisa: <strong className="text-yellow-300">{timeLeft}d</strong>
            </span>
            <span className="text-purple-200">
              Skor: <strong className="text-emerald-300">{score}</strong>
            </span>
          </div>
          <div className="w-full py-10 rounded-2xl bg-[#15082a] border border-fuchsia-400/35 text-center">
            <p className="text-xs text-purple-300 mb-2">Apakah arti dan warna cocok?</p>
            <span
              className="font-display text-5xl font-extrabold tracking-wide"
              style={{ color: PALETTE[colorIdx].css }}
            >
              {PALETTE[wordIdx].name}
            </span>
          </div>
          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              type="button"
              onClick={() => guess(false)}
              className="py-3.5 rounded-xl bg-rose-600/85 hover:bg-rose-500 text-white font-semibold text-sm cursor-pointer"
            >
              Beda
            </button>
            <button
              type="button"
              onClick={() => guess(true)}
              className="py-3.5 rounded-xl bg-emerald-600/85 hover:bg-emerald-500 text-white font-semibold text-sm cursor-pointer"
            >
              Cocok
            </button>
          </div>
        </>
      )}

      {status === 'over' && (
        <div className="w-full text-center p-6 rounded-2xl bg-[#180a2e] border border-fuchsia-400/35">
          <h3 className="font-display text-2xl font-bold text-white">Waktu Habis!</h3>
          <p className="text-yellow-300 font-mono text-2xl font-bold mt-2 tabular-nums">
            {score} poin
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white font-semibold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Main Lagi
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. SIMON MEMORY                                                    */
/* ------------------------------------------------------------------ */
const PADS = [
  { id: 0, label: 'Hijau', base: 'bg-emerald-600/75', active: 'bg-emerald-300 scale-95 shadow-lg shadow-emerald-400/60' },
  { id: 1, label: 'Merah', base: 'bg-rose-600/75', active: 'bg-rose-300 scale-95 shadow-lg shadow-rose-400/60' },
  { id: 2, label: 'Kuning', base: 'bg-amber-500/80', active: 'bg-yellow-200 scale-95 shadow-lg shadow-yellow-300/60' },
  { id: 3, label: 'Biru', base: 'bg-sky-600/75', active: 'bg-sky-300 scale-95 shadow-lg shadow-sky-400/60' },
];

export function SimonGame({
  muted,
  restartKey,
  onScoreChange,
  onGameOver,
}: MiniGameProps) {
  const [status, setStatus] = useState<'ready' | 'showing' | 'input' | 'over'>('ready');
  const [sequence, setSequence] = useState<number[]>([]);
  const [inputIdx, setInputIdx] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [level, setLevel] = useState(0);

  const playSequence = useCallback(
    (seq: number[]) => {
      setStatus('showing');
      seq.forEach((pad, idx) => {
        window.setTimeout(() => {
          setActivePad(pad);
          sfx.simon(pad, muted);
          window.setTimeout(() => {
            setActivePad(null);
            if (idx === seq.length - 1) {
              setStatus('input');
              setInputIdx(0);
            }
          }, 320);
        }, idx * 540 + 350);
      });
    },
    [muted]
  );

  const startGame = useCallback(() => {
    const first = [Math.floor(Math.random() * 4)];
    setSequence(first);
    setLevel(1);
    onScoreChange(1);
    playSequence(first);
  }, [onScoreChange, playSequence]);

  useEffect(() => {
    if (restartKey > 0) startGame();
  }, [restartKey, startGame]);

  const handlePadClick = (id: number) => {
    if (status !== 'input') return;
    setActivePad(id);
    sfx.simon(id, muted);
    window.setTimeout(() => setActivePad(null), 160);

    if (sequence[inputIdx] !== id) {
      sfx.gameOver(muted);
      setStatus('over');
      onGameOver(level);
      return;
    }

    if (inputIdx + 1 === sequence.length) {
      const nextSeq = [...sequence, Math.floor(Math.random() * 4)];
      const nextLevel = nextSeq.length;
      setSequence(nextSeq);
      setLevel(nextLevel);
      onScoreChange(nextLevel);
      window.setTimeout(() => playSequence(nextSeq), 450);
    } else {
      setInputIdx((i) => i + 1);
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-sm text-purple-200 tabular-nums">
        {status === 'ready'
          ? 'Perhatikan urutan cahaya lalu ulangi'
          : status === 'showing'
          ? `Perhatikan pola... (Level ${level})`
          : status === 'input'
          ? `Giliranmu! (${inputIdx}/${sequence.length})`
          : `Salah urutan! Capai Level ${level}`}
      </p>

      <div className="grid grid-cols-2 gap-3 w-[min(78vw,280px)]">
        {PADS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => handlePadClick(p.id)}
            aria-label={p.label}
            className={`aspect-square rounded-2xl transition-all duration-150 cursor-pointer ${
              activePad === p.id ? p.active : p.base
            }`}
          />
        ))}
      </div>

      {(status === 'ready' || status === 'over') && (
        <button
          type="button"
          onClick={startGame}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white font-semibold text-sm cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          {status === 'ready' ? 'Mulai Simon' : 'Main Lagi'}
        </button>
      )}
    </div>
  );
}
