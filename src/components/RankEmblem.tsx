import { RankTier } from '../types';
import { RANK_CONFIG } from '../utils/ranks';

interface RankEmblemProps {
  rank: RankTier;
  size?: 'sm' | 'md' | 'lg';
}

export function RankEmblem({ rank, size = 'md' }: RankEmblemProps) {
  const cfg = RANK_CONFIG[rank];
  const dims =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-16 h-16' : 'w-12 h-12';

  const isTopTier = rank === 'Diamante' || rank === 'Challenger';
  const isMidTier = rank === 'Oro' || rank === 'Platino';

  return (
    <div
      className={`${dims} relative flex items-center justify-center shrink-0 select-none`}
      aria-label={`Insignia de rango ${rank}`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full drop-shadow-md">
        <defs>
          <linearGradient id={`grad-${rank}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={cfg.primaryColor} />
            <stop offset="100%" stopColor={cfg.secondaryColor} />
          </linearGradient>
        </defs>

        {/* Outer wings for mid & high tiers */}
        {(isMidTier || isTopTier) && (
          <path
            d="M8 22 L18 14 L18 36 L10 30 Z M56 22 L46 14 L46 36 L54 30 Z"
            fill={cfg.primaryColor}
            fillOpacity="0.35"
            stroke={cfg.primaryColor}
            strokeWidth="1.5"
          />
        )}

        {/* Challenger crown */}
        {rank === 'Challenger' && (
          <path
            d="M20 13 L26 6 L32 11 L38 6 L44 13 Z"
            fill="#fbbf24"
            stroke="#fef3c7"
            strokeWidth="1.2"
          />
        )}

        {/* Shield crest */}
        <path
          d="M16 14 L32 8 L48 14 L46 38 L32 56 L18 38 Z"
          fill="#0f172a"
          stroke={`url(#grad-${rank})`}
          strokeWidth="3"
        />

        {/* Inner faceted core */}
        <path
          d="M23 20 L32 15 L41 20 L39 36 L32 46 L25 36 Z"
          fill={`url(#grad-${rank})`}
          fillOpacity="0.85"
        />

        {/* Central chevron */}
        <path
          d="M27 28 L32 22 L37 28 L32 36 Z"
          fill="#0a0a0f"
          fillOpacity="0.7"
        />
      </svg>
    </div>
  );
}
