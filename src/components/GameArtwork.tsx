import { useState } from 'react';
import { Gamepad2 } from 'lucide-react';
import type { GameItem } from '../types/game';

interface GameArtworkProps {
  game: GameItem;
}

export function GameArtwork({ game }: GameArtworkProps) {
  const [imgError, setImgError] = useState(false);

  if (game.image && !imgError) {
    return (
      <img
        src={game.image}
        alt={`Ilustrasi game ${game.title}`}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    );
  }

  return (
    <div
      className="w-full h-full relative overflow-hidden flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
      style={{
        background: `radial-gradient(circle at 25% 20%, ${game.accentFrom}55 0%, transparent 55%), radial-gradient(circle at 80% 80%, ${game.accentTo}66 0%, transparent 60%), linear-gradient(135deg, #1b0b34 0%, #0f0620 100%)`,
      }}
    >
      {renderVectorArt(game)}
    </div>
  );
}

function renderVectorArt(game: GameItem) {
  switch (game.id) {
    case 'game-2048':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect x="44" y="20" width="152" height="140" rx="16" fill="#210f3d" stroke="#a855f7" strokeOpacity="0.45" strokeWidth="2" />
          {[
            { x: 56, y: 32, val: '2', fill: '#3b1d68', txt: '#f3e8ff' },
            { x: 102, y: 32, val: '4', fill: '#6d28d9', txt: '#ffffff' },
            { x: 148, y: 32, val: '16', fill: '#a21caf', txt: '#ffffff' },
            { x: 56, y: 74, val: '32', fill: '#c026d3', txt: '#ffffff' },
            { x: 102, y: 74, val: '2048', fill: '#f59e0b', txt: '#1a0a2e', bold: true },
            { x: 148, y: 74, val: '8', fill: '#4c1d95', txt: '#f5f3ff' },
            { x: 56, y: 116, val: '64', fill: '#db2777', txt: '#ffffff' },
            { x: 102, y: 116, val: '128', fill: '#0ea5e9', txt: '#ffffff' },
            { x: 148, y: 116, val: '4', fill: '#5b21b6', txt: '#ffffff' },
          ].map((tile) => (
            <g key={`${tile.x}-${tile.y}`}>
              <rect x={tile.x} y={tile.y} width="38" height="34" rx="7" fill={tile.fill} />
              <text
                x={tile.x + 19}
                y={tile.y + 21}
                textAnchor="middle"
                fill={tile.txt}
                fontSize={tile.val === '2048' ? '10' : '12'}
                fontWeight="800"
                fontFamily="Outfit, sans-serif"
              >
                {tile.val}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'memory-flip':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <g transform="rotate(-8 80 90)">
            <rect x="44" y="34" width="68" height="96" rx="12" fill="#4f46e5" stroke="#c4b5fd" strokeWidth="2.5" />
            <circle cx="78" cy="82" r="18" fill="#818cf8" fillOpacity="0.45" />
            <path d="M78 68l4.5 9 9.5 1.4-7 6.8 1.6 9.8-8.6-4.6-8.6 4.6 1.6-9.8-7-6.8 9.5-1.4z" fill="#fde047" />
          </g>
          <g transform="rotate(9 156 92)">
            <rect x="122" y="38" width="68" height="96" rx="12" fill="#db2777" stroke="#fbcfe8" strokeWidth="2.5" />
            <circle cx="156" cy="86" r="18" fill="#f472b6" fillOpacity="0.45" />
            <path d="M156 72l4.5 9 9.5 1.4-7 6.8 1.6 9.8-8.6-4.6-8.6 4.6 1.6-9.8-7-6.8 9.5-1.4z" fill="#fde047" />
          </g>
        </svg>
      );

    case 'tic-tac-toe':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <line x1="96" y1="26" x2="96" y2="154" stroke="#a78bfa" strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" />
          <line x1="144" y1="26" x2="144" y2="154" stroke="#a78bfa" strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" />
          <line x1="48" y1="68" x2="192" y2="68" stroke="#a78bfa" strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" />
          <line x1="48" y1="112" x2="192" y2="112" stroke="#a78bfa" strokeOpacity="0.55" strokeWidth="5" strokeLinecap="round" />
          <path d="M60 36l24 24M84 36L60 60" stroke="#22d3ee" strokeWidth="7" strokeLinecap="round" />
          <circle cx="120" cy="90" r="14" stroke="#f472b6" strokeWidth="7" fill="none" />
          <path d="M156 122l24 24M180 122l-24 24" stroke="#22d3ee" strokeWidth="7" strokeLinecap="round" />
          <circle cx="72" cy="134" r="14" stroke="#f472b6" strokeWidth="7" fill="none" />
          <path d="M108 36l24 24M132 36l-24 24" stroke="#22d3ee" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );

    case 'reaction-time':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <circle cx="120" cy="90" r="62" fill="#10b981" fillOpacity="0.14" stroke="#34d399" strokeOpacity="0.45" strokeWidth="2" />
          <circle cx="120" cy="90" r="44" fill="#10b981" fillOpacity="0.22" stroke="#34d399" strokeWidth="3" />
          <path d="M128 50L98 94h22l-8 36 32-46h-22l6-34z" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      );

    case 'color-match':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <circle cx="88" cy="78" r="34" fill="#f43f5e" fillOpacity="0.88" />
          <circle cx="146" cy="78" r="34" fill="#38bdf8" fillOpacity="0.82" />
          <circle cx="118" cy="120" r="32" fill="#facc15" fillOpacity="0.85" />
          <text x="118" y="96" textAnchor="middle" fill="#ffffff" fontSize="20" fontWeight="800" fontFamily="Outfit, sans-serif">
            WARNA
          </text>
        </svg>
      );

    case 'math-sprint':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <rect x="42" y="34" width="70" height="50" rx="12" fill="#7c3aed" fillOpacity="0.85" />
          <text x="77" y="69" textAnchor="middle" fill="#fde047" fontSize="30" fontWeight="800" fontFamily="Outfit, sans-serif">+</text>
          <rect x="128" y="34" width="70" height="50" rx="12" fill="#c026d3" fillOpacity="0.85" />
          <text x="163" y="69" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="800" fontFamily="Outfit, sans-serif">×</text>
          <rect x="42" y="96" width="70" height="50" rx="12" fill="#0ea5e9" fillOpacity="0.85" />
          <text x="77" y="131" textAnchor="middle" fill="#ffffff" fontSize="30" fontWeight="800" fontFamily="Outfit, sans-serif">−</text>
          <rect x="128" y="96" width="70" height="50" rx="12" fill="#f59e0b" fillOpacity="0.92" />
          <text x="163" y="131" textAnchor="middle" fill="#180a2b" fontSize="30" fontWeight="800" fontFamily="Outfit, sans-serif">=</text>
        </svg>
      );

    case 'simon-memory':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <circle cx="120" cy="90" r="62" fill="#120624" stroke="#a855f7" strokeOpacity="0.5" strokeWidth="3" />
          <path d="M116 32 A58 58 0 0 0 62 86 L116 86 Z" fill="#10b981" />
          <path d="M124 32 A58 58 0 0 1 178 86 L124 86 Z" fill="#f43f5e" />
          <path d="M62 94 A58 58 0 0 0 116 148 L116 94 Z" fill="#facc15" />
          <path d="M124 94 L178 94 A58 58 0 0 1 124 148 Z" fill="#38bdf8" />
          <circle cx="120" cy="90" r="18" fill="#180a2b" stroke="#e9d5ff" strokeWidth="2" />
        </svg>
      );

    case 'star-catcher':
      return (
        <svg viewBox="0 0 240 180" className="w-full h-full" aria-hidden="true">
          <path d="M84 36l5 10 11 1.6-8 7.8 1.9 11-9.9-5.2-9.9 5.2 1.9-11-8-7.8 11-1.6z" fill="#fde047" />
          <path d="M156 26l4 8 9 1.3-6.5 6.3 1.5 9-8-4.2-8 4.2 1.5-9-6.5-6.3 9-1.3z" fill="#facc15" />
          <path d="M126 68l5.5 11.2 12.4 1.8-9 8.7 2.1 12.3-11-5.8-11 5.8 2.1-12.3-9-8.7 12.4-1.8z" fill="#fbbf24" />
          <path d="M64 128 h112 l-12 24 H76 Z" fill="#c026d3" stroke="#f5d0fe" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="60" y="122" width="120" height="8" rx="4" fill="#38bdf8" />
        </svg>
      );

    default:
      return <Gamepad2 className="w-12 h-12 text-fuchsia-300/80" />;
  }
}
