import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw } from 'lucide-react';
import { sfx } from '../../utils/sound';

export interface MiniGameProps {
  muted: boolean;
  restartKey: number;
  onScoreChange: (score: number) => void;
  onGameOver: (finalScore: number) => void;
}

/* ------------------------------------------------------------------ */
/* 1. NEON SNAKE                                                      */
/* ------------------------------------------------------------------ */
export function SnakeGame({
  muted,
  restartKey,
  onScoreChange,
  onGameOver,
}: MiniGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [localScore, setLocalScore] = useState(0);
  const dirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });
  const nextDirRef = useRef<{ x: number; y: number }>({ x: 1, y: 0 });
  const snakeRef = useRef<{ x: number; y: number }[]>([
    { x: 10, y: 10 },
    { x: 9, y: 10 },
    { x: 8, y: 10 },
  ]);
  const foodRef = useRef<{ x: number; y: number }>({ x: 15, y: 10 });
  const scoreRef = useRef(0);
  const GRID = 20;

  const placeFood = useCallback(() => {
    const snake = snakeRef.current;
    let candidate = { x: 5, y: 5 };
    for (let i = 0; i < 100; i++) {
      const fx = Math.floor(Math.random() * GRID);
      const fy = Math.floor(Math.random() * GRID);
      if (!snake.some((s) => s.x === fx && s.y === fy)) {
        candidate = { x: fx, y: fy };
        break;
      }
    }
    foodRef.current = candidate;
  }, []);

  const reset = useCallback(() => {
    snakeRef.current = [
      { x: 10, y: 10 },
      { x: 9, y: 10 },
      { x: 8, y: 10 },
    ];
    dirRef.current = { x: 1, y: 0 };
    nextDirRef.current = { x: 1, y: 0 };
    scoreRef.current = 0;
    setLocalScore(0);
    onScoreChange(0);
    placeFood();
    setStatus('playing');
  }, [onScoreChange, placeFood]);

  useEffect(() => {
    if (restartKey > 0) reset();
  }, [restartKey, reset]);

  const setDirection = useCallback((dx: number, dy: number) => {
    const cur = dirRef.current;
    if (cur.x === -dx && cur.y === -dy) return;
    nextDirRef.current = { x: dx, y: dy };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }
      if (status !== 'playing' && (e.key === ' ' || e.key === 'Enter')) {
        reset();
        return;
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') setDirection(0, -1);
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') setDirection(0, 1);
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') setDirection(-1, 0);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') setDirection(1, 0);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reset, setDirection, status]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const size = canvas.width;
      const cell = size / GRID;
      ctx.fillStyle = '#0f0620';
      ctx.fillRect(0, 0, size, size);

      // Subtle grid
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.1)';
      ctx.lineWidth = 1;
      for (let i = 0; i <= GRID; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cell, 0);
        ctx.lineTo(i * cell, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cell);
        ctx.lineTo(size, i * cell);
        ctx.stroke();
      }

      // Food star orb
      const f = foodRef.current;
      const fx = f.x * cell + cell / 2;
      const fy = f.y * cell + cell / 2;
      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.arc(fx, fy, cell * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(fx - cell * 0.1, fy - cell * 0.1, cell * 0.14, 0, Math.PI * 2);
      ctx.fill();

      // Snake segments
      snakeRef.current.forEach((seg, idx) => {
        const px = seg.x * cell + 2;
        const py = seg.y * cell + 2;
        ctx.fillStyle = idx === 0 ? '#34d399' : idx % 2 === 0 ? '#10b981' : '#059669';
        ctx.beginPath();
        ctx.roundRect(px, py, cell - 4, cell - 4, 6);
        ctx.fill();
        if (idx === 0) {
          ctx.fillStyle = '#0f0620';
          ctx.beginPath();
          ctx.arc(px + cell * 0.28, py + cell * 0.3, 2.2, 0, Math.PI * 2);
          ctx.arc(px + cell * 0.6, py + cell * 0.3, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    };

    draw();
    if (status !== 'playing') return;

    const tick = window.setInterval(() => {
      dirRef.current = nextDirRef.current;
      const snake = snakeRef.current;
      const head = {
        x: snake[0].x + dirRef.current.x,
        y: snake[0].y + dirRef.current.y,
      };

      const hitWall = head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID;
      const hitSelf = snake.some((s) => s.x === head.x && s.y === head.y);
      if (hitWall || hitSelf) {
        sfx.gameOver(muted);
        setStatus('over');
        onGameOver(scoreRef.current);
        return;
      }

      snake.unshift(head);
      if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
        scoreRef.current += 10;
        setLocalScore(scoreRef.current);
        onScoreChange(scoreRef.current);
        sfx.score(muted);
        placeFood();
      } else {
        snake.pop();
      }
      draw();
    }, 115);

    return () => window.clearInterval(tick);
  }, [muted, onGameOver, onScoreChange, placeFood, status]);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative rounded-2xl overflow-hidden border border-fuchsia-400/35 bg-[#0f0620] shadow-inner">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="arcade-canvas w-[min(82vw,400px)] h-[min(82vw,400px)] block"
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 bg-[#0d0419]/78 flex flex-col items-center justify-center p-6 text-center">
            <h3 className="font-display text-2xl font-bold text-white">
              {status === 'ready' ? 'Siap Main Neon Snake?' : 'Permainan Selesai'}
            </h3>
            {status === 'over' && (
              <p className="text-yellow-300 font-mono font-bold text-lg mt-1 tabular-nums">
                Skor: {localScore} poin
              </p>
            )}
            <p className="text-sm text-purple-200/85 mt-2 max-w-xs">
              Gunakan tombol panah / WASD atau tombol arah di bawah untuk menggerakkan ular.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] hover:from-[#D946EF] text-white font-semibold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {status === 'ready' ? 'Mulai Game' : 'Main Lagi'}
            </button>
          </div>
        )}
      </div>

      {/* Touch D-pad */}
      <div className="grid grid-cols-3 gap-2 sm:hidden">
        <div />
        <button type="button" onClick={() => setDirection(0, -1)} className="w-12 h-12 rounded-xl bg-[#241042] text-white flex items-center justify-center" aria-label="Atas">
          <ArrowUp className="w-5 h-5" />
        </button>
        <div />
        <button type="button" onClick={() => setDirection(-1, 0)} className="w-12 h-12 rounded-xl bg-[#241042] text-white flex items-center justify-center" aria-label="Kiri">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <button type="button" onClick={() => setDirection(0, 1)} className="w-12 h-12 rounded-xl bg-[#241042] text-white flex items-center justify-center" aria-label="Bawah">
          <ArrowDown className="w-5 h-5" />
        </button>
        <button type="button" onClick={() => setDirection(1, 0)} className="w-12 h-12 rounded-xl bg-[#241042] text-white flex items-center justify-center" aria-label="Kanan">
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. BRICK BREAKER                                                   */
/* ------------------------------------------------------------------ */
export function BreakerGame({
  muted,
  restartKey,
  onScoreChange,
  onGameOver,
}: MiniGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'ready' | 'playing' | 'won' | 'over'>('ready');
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const stateRef = useRef({
    paddleX: 190,
    paddleW: 96,
    ballX: 240,
    ballY: 300,
    vx: 3.4,
    vy: -3.8,
    score: 0,
    level: 1,
    lives: 3,
    bricks: [] as { x: number; y: number; w: number; h: number; alive: boolean; color: string }[],
  });
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });

  const buildBricks = (lvl: number) => {
    const colors = ['#f43f5e', '#c026d3', '#8b5cf6', '#0ea5e9', '#f59e0b'];
    const rows = Math.min(5, 3 + lvl);
    const cols = 8;
    const list: { x: number; y: number; w: number; h: number; alive: boolean; color: string }[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        list.push({
          x: 16 + c * 56,
          y: 44 + r * 24,
          w: 50,
          h: 18,
          alive: true,
          color: colors[r % colors.length],
        });
      }
    }
    return list;
  };

  const reset = useCallback(
    (startLevel = 1) => {
      stateRef.current = {
        paddleX: 192,
        paddleW: 96,
        ballX: 240,
        ballY: 290,
        vx: 3.2 + startLevel * 0.35,
        vy: -(3.6 + startLevel * 0.35),
        score: startLevel === 1 ? 0 : stateRef.current.score,
        level: startLevel,
        lives: 3,
        bricks: buildBricks(startLevel),
      };
      setLevel(startLevel);
      setScore(stateRef.current.score);
      onScoreChange(stateRef.current.score);
      setStatus('playing');
    },
    [onScoreChange]
  );

  useEffect(() => {
    if (restartKey > 0) reset(1);
  }, [restartKey, reset]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    let animId = 0;

    const draw = () => {
      const s = stateRef.current;
      ctx.fillStyle = '#0f0620';
      ctx.fillRect(0, 0, W, H);

      // Bricks
      for (const b of s.bricks) {
        if (!b.alive) continue;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, b.w, b.h, 5);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.fillRect(b.x + 4, b.y + 2, b.w - 8, 4);
      }

      // Paddle
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.roundRect(s.paddleX, H - 24, s.paddleW, 12, 6);
      ctx.fill();

      // Ball
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(s.ballX, s.ballY, 7, 0, Math.PI * 2);
      ctx.fill();

      // Lives label
      ctx.fillStyle = '#e9d5ff';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`Level ${s.level} · Nyawa ${s.lives}`, 16, 22);
    };

    const step = () => {
      const s = stateRef.current;
      if (keysRef.current.left) s.paddleX = Math.max(8, s.paddleX - 6.5);
      if (keysRef.current.right) s.paddleX = Math.min(W - s.paddleW - 8, s.paddleX + 6.5);

      s.ballX += s.vx;
      s.ballY += s.vy;

      if (s.ballX < 8 || s.ballX > W - 8) {
        s.vx *= -1;
        sfx.pop(muted);
      }
      if (s.ballY < 8) {
        s.vy *= -1;
        sfx.pop(muted);
      }

      // Paddle collision
      if (
        s.vy > 0 &&
        s.ballY + 7 >= H - 24 &&
        s.ballY - 7 <= H - 10 &&
        s.ballX >= s.paddleX - 4 &&
        s.ballX <= s.paddleX + s.paddleW + 4
      ) {
        const hitPos = (s.ballX - (s.paddleX + s.paddleW / 2)) / (s.paddleW / 2);
        s.vx = hitPos * 4.8;
        s.vy = -Math.abs(s.vy);
        sfx.pop(muted);
      }

      // Brick collisions
      let remaining = 0;
      for (const b of s.bricks) {
        if (!b.alive) continue;
        remaining++;
        if (
          s.ballX + 7 > b.x &&
          s.ballX - 7 < b.x + b.w &&
          s.ballY + 7 > b.y &&
          s.ballY - 7 < b.y + b.h
        ) {
          b.alive = false;
          remaining--;
          s.vy *= -1;
          s.score += 20;
          setScore(s.score);
          onScoreChange(s.score);
          sfx.score(muted);
          break;
        }
      }

      if (remaining === 0) {
        sfx.win(muted);
        setStatus('won');
        onGameOver(s.score);
        draw();
        return;
      }

      if (s.ballY > H + 8) {
        s.lives -= 1;
        sfx.hit(muted);
        if (s.lives <= 0) {
          sfx.gameOver(muted);
          setStatus('over');
          onGameOver(s.score);
          draw();
          return;
        }
        s.ballX = s.paddleX + s.paddleW / 2;
        s.ballY = H - 40;
        s.vy = -Math.abs(s.vy);
      }

      draw();
      animId = window.requestAnimationFrame(step);
    };

    if (stateRef.current.bricks.length === 0) {
      stateRef.current.bricks = buildBricks(1);
    }
    draw();

    if (status === 'playing') {
      animId = window.requestAnimationFrame(step);
    }
    return () => window.cancelAnimationFrame(animId);
  }, [muted, onGameOver, onScoreChange, status]);

  const handlePointerMove = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const x = (clientX - rect.left) * scaleX;
    stateRef.current.paddleX = Math.max(
      8,
      Math.min(canvas.width - stateRef.current.paddleW - 8, x - stateRef.current.paddleW / 2)
    );
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="relative rounded-2xl overflow-hidden border border-fuchsia-400/35 bg-[#0f0620]">
        <canvas
          ref={canvasRef}
          width={480}
          height={360}
          onMouseMove={(e) => handlePointerMove(e.clientX)}
          onTouchMove={(e) => {
            if (e.touches[0]) handlePointerMove(e.touches[0].clientX);
          }}
          className="arcade-canvas w-[min(86vw,480px)] h-auto aspect-[4/3] block"
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 bg-[#0d0419]/80 flex flex-col items-center justify-center p-6 text-center">
            <h3 className="font-display text-2xl font-bold text-white">
              {status === 'ready'
                ? 'Brick Breaker'
                : status === 'won'
                ? `Level ${level} Selesai!`
                : 'Game Over'}
            </h3>
            {status !== 'ready' && (
              <p className="text-yellow-300 font-mono font-bold text-lg mt-1 tabular-nums">
                Skor: {score} poin
              </p>
            )}
            <p className="text-sm text-purple-200/85 mt-2 max-w-xs">
              Geser papan dengan mouse, sentuhan, atau tombol panah Kiri & Kanan.
            </p>
            <button
              type="button"
              onClick={() => reset(status === 'won' ? level + 1 : 1)}
              className="mt-4 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white font-semibold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {status === 'won' ? `Lanjut Level ${level + 1}` : status === 'ready' ? 'Mulai Game' : 'Main Lagi'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. FLAPPY ORB                                                      */
/* ------------------------------------------------------------------ */
export function FlappyGame({
  muted,
  restartKey,
  onScoreChange,
  onGameOver,
}: MiniGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [score, setScore] = useState(0);
  const sRef = useRef({
    y: 180,
    vy: 0,
    score: 0,
    frame: 0,
    pipes: [] as { x: number; gapY: number; passed: boolean }[],
  });

  const reset = useCallback(() => {
    sRef.current = {
      y: 180,
      vy: -5.2,
      score: 0,
      frame: 0,
      pipes: [{ x: 460, gapY: 160, passed: false }],
    };
    setScore(0);
    onScoreChange(0);
    setStatus('playing');
    sfx.pop(muted);
  }, [muted, onScoreChange]);

  useEffect(() => {
    if (restartKey > 0) reset();
  }, [restartKey, reset]);

  const flap = useCallback(() => {
    if (status !== 'playing') {
      reset();
      return;
    }
    sRef.current.vy = -5.4;
    sfx.pop(muted);
  }, [muted, reset, status]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'ArrowUp') {
        e.preventDefault();
        flap();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [flap]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    const GAP = 122;
    let animId = 0;

    const draw = () => {
      const s = sRef.current;
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#16072b');
      grad.addColorStop(1, '#2a0f4d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Decorative stars
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let i = 0; i < 18; i++) {
        const sx = (i * 73 + s.frame * 0.25) % W;
        const sy = (i * 41) % (H - 40);
        ctx.fillRect(sx, sy, 2, 2);
      }

      // Pipes
      for (const p of s.pipes) {
        ctx.fillStyle = '#9333ea';
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(p.x, 0, 52, p.gapY - GAP / 2, 8);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.roundRect(p.x, p.gapY + GAP / 2, 52, H, 8);
        ctx.fill();
        ctx.stroke();
      }

      // Orb
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(110, s.y, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(105, s.y - 5, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(117, s.y - 2, 2.5, 0, Math.PI * 2);
      ctx.fill();
    };

    const step = () => {
      const s = sRef.current;
      s.frame++;
      s.vy += 0.27;
      s.y += s.vy;

      if (s.frame % 92 === 0) {
        s.pipes.push({
          x: W + 20,
          gapY: 95 + Math.random() * (H - 190),
          passed: false,
        });
      }

      for (const p of s.pipes) {
        p.x -= 2.6;
        if (!p.passed && p.x + 52 < 110) {
          p.passed = true;
          s.score += 1;
          setScore(s.score);
          onScoreChange(s.score);
          sfx.score(muted);
        }

        const withinX = 110 + 13 > p.x && 110 - 13 < p.x + 52;
        const hitTop = s.y - 13 < p.gapY - GAP / 2;
        const hitBot = s.y + 13 > p.gapY + GAP / 2;
        if (withinX && (hitTop || hitBot)) {
          sfx.gameOver(muted);
          setStatus('over');
          onGameOver(s.score);
          draw();
          return;
        }
      }

      s.pipes = s.pipes.filter((p) => p.x > -70);

      if (s.y < 14 || s.y > H - 14) {
        sfx.gameOver(muted);
        setStatus('over');
        onGameOver(s.score);
        draw();
        return;
      }

      draw();
      animId = window.requestAnimationFrame(step);
    };

    draw();
    if (status === 'playing') {
      animId = window.requestAnimationFrame(step);
    }
    return () => window.cancelAnimationFrame(animId);
  }, [muted, onGameOver, onScoreChange, status]);

  return (
    <div className="flex flex-col items-center">
      <div className="relative rounded-2xl overflow-hidden border border-fuchsia-400/35 bg-[#16072b]">
        <canvas
          ref={canvasRef}
          width={460}
          height={360}
          onClick={flap}
          className="arcade-canvas w-[min(86vw,460px)] h-auto aspect-[46/36] block cursor-pointer"
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 bg-[#0d0419]/75 flex flex-col items-center justify-center p-6 text-center">
            <h3 className="font-display text-2xl font-bold text-white">
              {status === 'ready' ? 'Flappy Orb' : 'Terjatuh!'}
            </h3>
            {status === 'over' && (
              <p className="text-yellow-300 font-mono font-bold text-lg mt-1 tabular-nums">
                Skor: {score} gerbang
              </p>
            )}
            <p className="text-sm text-purple-200/85 mt-2">
              Klik arena atau tekan Spasi untuk menjaga orb tetap terbang.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white font-semibold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {status === 'ready' ? 'Terbang' : 'Coba Lagi'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. ASTEROID DODGE                                                  */
/* ------------------------------------------------------------------ */
export function AsteroidDodgeGame({
  muted,
  restartKey,
  onScoreChange,
  onGameOver,
}: MiniGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [score, setScore] = useState(0);
  const keysRef = useRef({ left: false, right: false });
  const sRef = useRef({
    shipX: 230,
    score: 0,
    frame: 0,
    rocks: [] as { x: number; y: number; r: number; speed: number; isStar: boolean }[],
  });

  const reset = useCallback(() => {
    sRef.current = { shipX: 230, score: 0, frame: 0, rocks: [] };
    setScore(0);
    onScoreChange(0);
    setStatus('playing');
  }, [onScoreChange]);

  useEffect(() => {
    if (restartKey > 0) reset();
  }, [restartKey, reset]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    let animId = 0;

    const draw = () => {
      const s = sRef.current;
      ctx.fillStyle = '#0e051f';
      ctx.fillRect(0, 0, W, H);

      // Stars backdrop
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      for (let i = 0; i < 24; i++) {
        const y = (i * 39 + s.frame * 1.4) % H;
        ctx.fillRect((i * 83) % W, y, 2, 2);
      }

      // Rocks & bonus stars
      for (const r of s.rocks) {
        if (r.isStar) {
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#9333ea';
          ctx.strokeStyle = '#f472b6';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }

      // Spaceship
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.moveTo(s.shipX, H - 54);
      ctx.lineTo(s.shipX - 18, H - 18);
      ctx.lineTo(s.shipX, H - 26);
      ctx.lineTo(s.shipX + 18, H - 18);
      ctx.closePath();
      ctx.fill();
    };

    const step = () => {
      const s = sRef.current;
      s.frame++;
      if (keysRef.current.left) s.shipX = Math.max(22, s.shipX - 6);
      if (keysRef.current.right) s.shipX = Math.min(W - 22, s.shipX + 6);

      if (s.frame % 26 === 0) {
        s.rocks.push({
          x: 20 + Math.random() * (W - 40),
          y: -24,
          r: 12 + Math.random() * 14,
          speed: 2.8 + Math.min(4.2, s.score / 120),
          isStar: Math.random() < 0.25,
        });
      }

      if (s.frame % 18 === 0) {
        s.score += 5;
        setScore(s.score);
        onScoreChange(s.score);
      }

      for (const r of s.rocks) {
        r.y += r.speed;
        const dx = r.x - s.shipX;
        const dy = r.y - (H - 34);
        const dist = Math.hypot(dx, dy);
        if (dist < r.r + 14) {
          if (r.isStar) {
            r.y = H + 100;
            s.score += 25;
            setScore(s.score);
            onScoreChange(s.score);
            sfx.score(muted);
          } else {
            sfx.gameOver(muted);
            setStatus('over');
            onGameOver(s.score);
            draw();
            return;
          }
        }
      }
      s.rocks = s.rocks.filter((r) => r.y < H + 40);

      draw();
      animId = window.requestAnimationFrame(step);
    };

    draw();
    if (status === 'playing') animId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animId);
  }, [muted, onGameOver, onScoreChange, status]);

  const moveShip = (clientX: number) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * c.width;
    sRef.current.shipX = Math.max(22, Math.min(c.width - 22, x));
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative rounded-2xl overflow-hidden border border-fuchsia-400/35 bg-[#0e051f]">
        <canvas
          ref={canvasRef}
          width={460}
          height={360}
          onMouseMove={(e) => moveShip(e.clientX)}
          onTouchMove={(e) => {
            if (e.touches[0]) moveShip(e.touches[0].clientX);
          }}
          className="arcade-canvas w-[min(86vw,460px)] h-auto aspect-[46/36] block"
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 bg-[#0d0419]/80 flex flex-col items-center justify-center p-6 text-center">
            <h3 className="font-display text-2xl font-bold text-white">
              {status === 'ready' ? 'Asteroid Dodge' : 'Pesawat Tertabrak'}
            </h3>
            {status === 'over' && (
              <p className="text-yellow-300 font-mono font-bold text-lg mt-1 tabular-nums">
                Skor: {score} poin
              </p>
            )}
            <p className="text-sm text-purple-200/85 mt-2 max-w-xs">
              Hindari meteor ungu dan kumpulkan bintang emas untuk bonus +25 poin.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white font-semibold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {status === 'ready' ? 'Mulai Misi' : 'Main Lagi'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. STAR CATCHER (Tangkap Bintang)                                  */
/* ------------------------------------------------------------------ */
export function StarCatcherGame({
  muted,
  restartKey,
  onScoreChange,
  onGameOver,
}: MiniGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [status, setStatus] = useState<'ready' | 'playing' | 'over'>('ready');
  const [score, setScore] = useState(0);
  const keysRef = useRef({ left: false, right: false });
  const sRef = useRef({
    basketX: 190,
    score: 0,
    lives: 3,
    frame: 0,
    items: [] as { x: number; y: number; speed: number; bad: boolean }[],
  });

  const reset = useCallback(() => {
    sRef.current = { basketX: 190, score: 0, lives: 3, frame: 0, items: [] };
    setScore(0);
    onScoreChange(0);
    setStatus('playing');
  }, [onScoreChange]);

  useEffect(() => {
    if (restartKey > 0) reset();
  }, [restartKey, reset]);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = true;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = false;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width;
    const H = canvas.height;
    let animId = 0;

    const draw = () => {
      const s = sRef.current;
      ctx.fillStyle = '#120624';
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#e9d5ff';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`Nyawa: ${s.lives}`, 16, 26);

      for (const it of s.items) {
        if (it.bad) {
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.arc(it.x, it.y, 12, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.arc(it.x, it.y, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(it.x - 3, it.y - 3, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Basket
      ctx.fillStyle = '#c026d3';
      ctx.beginPath();
      ctx.roundRect(s.basketX, H - 30, 82, 18, 8);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(s.basketX - 4, H - 34, 90, 6);
    };

    const step = () => {
      const s = sRef.current;
      s.frame++;
      if (keysRef.current.left) s.basketX = Math.max(8, s.basketX - 7);
      if (keysRef.current.right) s.basketX = Math.min(W - 90, s.basketX + 7);

      if (s.frame % 36 === 0) {
        s.items.push({
          x: 24 + Math.random() * (W - 48),
          y: -20,
          speed: 2.6 + Math.min(3.4, s.score / 150),
          bad: Math.random() < 0.28,
        });
      }

      for (const it of s.items) {
        it.y += it.speed;
        const caught =
          it.y + 10 >= H - 34 &&
          it.y - 10 <= H - 12 &&
          it.x >= s.basketX - 6 &&
          it.x <= s.basketX + 88;
        if (caught) {
          it.y = H + 100;
          if (it.bad) {
            s.lives -= 1;
            sfx.hit(muted);
            if (s.lives <= 0) {
              sfx.gameOver(muted);
              setStatus('over');
              onGameOver(s.score);
              draw();
              return;
            }
          } else {
            s.score += 15;
            setScore(s.score);
            onScoreChange(s.score);
            sfx.score(muted);
          }
        }
      }
      s.items = s.items.filter((i) => i.y < H + 30);

      draw();
      animId = window.requestAnimationFrame(step);
    };

    draw();
    if (status === 'playing') animId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(animId);
  }, [muted, onGameOver, onScoreChange, status]);

  const moveBasket = (clientX: number) => {
    const c = canvasRef.current;
    if (!c) return;
    const rect = c.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * c.width;
    sRef.current.basketX = Math.max(8, Math.min(c.width - 90, x - 41));
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative rounded-2xl overflow-hidden border border-fuchsia-400/35 bg-[#120624]">
        <canvas
          ref={canvasRef}
          width={460}
          height={360}
          onMouseMove={(e) => moveBasket(e.clientX)}
          onTouchMove={(e) => {
            if (e.touches[0]) moveBasket(e.touches[0].clientX);
          }}
          className="arcade-canvas w-[min(86vw,460px)] h-auto aspect-[46/36] block"
        />
        {status !== 'playing' && (
          <div className="absolute inset-0 bg-[#0d0419]/80 flex flex-col items-center justify-center p-6 text-center">
            <h3 className="font-display text-2xl font-bold text-white">
              {status === 'ready' ? 'Tangkap Bintang' : 'Ronde Selesai'}
            </h3>
            {status === 'over' && (
              <p className="text-yellow-300 font-mono font-bold text-lg mt-1 tabular-nums">
                Skor: {score} poin
              </p>
            )}
            <p className="text-sm text-purple-200/85 mt-2 max-w-xs">
              Tangkap bintang emas (+15) dan hindari bola merah.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-4 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C026D3] to-[#9333EA] text-white font-semibold text-sm cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {status === 'ready' ? 'Mulai Game' : 'Main Lagi'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
