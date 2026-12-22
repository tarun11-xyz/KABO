import React from 'react';
import { Eye, Repeat2, Sparkles } from 'lucide-react';
import type { Card, Suit } from '../../shared/types';
import { getPowerMeta, SUIT_COLOR, SUIT_SYMBOL } from '../../shared/gameRules';

interface PlayingCardProps {
  card: Card | null;
  faceUp: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  selectable?: boolean;
  selected?: boolean;
  highlightColor?: 'gold' | 'cyan' | 'purple' | 'orange' | 'green';
  onClick?: () => void;
  tilt?: number;
  label?: string;
  isPenalty?: boolean;
  className?: string;
}

const SuitIcon: React.FC<{ suit: Suit; size?: number }> = ({ suit, size = 18 }) => {
  const isRed = SUIT_COLOR[suit] === 'red';
  const fill = isRed ? '#ef4444' : '#1e293b';

  if (suit === 'hearts') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          fill={fill}
          stroke="#241e2f"
          strokeWidth="1.2"
        />
        <ellipse cx="7.6" cy="7.5" rx="1.6" ry="1.1" fill="#fff" opacity="0.55" transform="rotate(-25 7.6 7.5)" />
      </svg>
    );
  }
  if (suit === 'diamonds') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 2L20.5 12L12 22L3.5 12L12 2Z"
          fill="#f43f5e"
          stroke="#241e2f"
          strokeWidth="1.2"
        />
        <path d="M12 4.8L16.5 10.5L12 12L7.5 10.5L12 4.8Z" fill="#fff" opacity="0.28" />
      </svg>
    );
  }
  if (suit === 'clubs') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="7.2" r="4.3" fill={fill} stroke="#241e2f" strokeWidth="1" />
        <circle cx="7.4" cy="12.6" r="4.2" fill={fill} stroke="#241e2f" strokeWidth="1" />
        <circle cx="16.6" cy="12.6" r="4.2" fill={fill} stroke="#241e2f" strokeWidth="1" />
        <path d="M10.3 14.5H13.7L15 21H9L10.3 14.5Z" fill={fill} stroke="#241e2f" strokeWidth="1" />
        <circle cx="10.8" cy="6.2" r="1.2" fill="#fff" opacity="0.35" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2C9.5 6.4 3.5 9.8 3.5 14.2c0 2.7 2.1 4.6 4.7 4.6 1.4 0 2.6-.6 3.3-1.6L10 22h4l-1.5-4.8c.7 1 1.9 1.6 3.3 1.6 2.6 0 4.7-1.9 4.7-4.6C20.5 9.8 14.5 6.4 12 2z"
        fill={fill}
        stroke="#241e2f"
        strokeWidth="1.2"
      />
      <ellipse cx="9.2" cy="11.2" rx="1.2" ry="2.2" fill="#fff" opacity="0.25" transform="rotate(20 9.2 11.2)" />
    </svg>
  );
};

const CourtArtwork: React.FC<{ rank: 'J' | 'Q' | 'K'; suit: Suit }> = ({ rank, suit }) => {
  const isRed = SUIT_COLOR[suit] === 'red';
  const primary = isRed ? '#e11d48' : '#334155';
  const accent = isRed ? '#fbbf24' : '#38bdf8';

  return (
    <svg viewBox="0 0 64 64" className="court-art-svg" aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="10" fill={isRed ? '#fff1f2' : '#f1f5f9'} stroke="#241e2f" strokeWidth="2.5" />
      <circle cx="32" cy="30" r="19" fill={accent} opacity="0.22" />
      {/* Crown / Hat */}
      {rank === 'K' && (
        <path d="M18 24L22 12L32 19L42 12L46 24Z" fill="#facc15" stroke="#241e2f" strokeWidth="2.5" strokeLinejoin="round" />
      )}
      {rank === 'Q' && (
        <path d="M20 24L25 14L32 20L39 14L44 24Z" fill="#fb7185" stroke="#241e2f" strokeWidth="2.5" strokeLinejoin="round" />
      )}
      {rank === 'J' && (
        <path d="M18 24Q32 10 46 24Z" fill={primary} stroke="#241e2f" strokeWidth="2.5" strokeLinejoin="round" />
      )}
      {/* Chibi Head */}
      <circle cx="32" cy="31" r="12" fill="#ffe4d6" stroke="#241e2f" strokeWidth="2.5" />
      {/* Rosy Cheeks */}
      <ellipse cx="25.5" cy="33.5" rx="2.4" ry="1.4" fill="#fda4af" opacity="0.8" />
      <ellipse cx="38.5" cy="33.5" rx="2.4" ry="1.4" fill="#fda4af" opacity="0.8" />
      {/* Expressive Anime Eyes */}
      <circle cx="27.5" cy="30.5" r="2.2" fill="#241e2f" />
      <circle cx="26.8" cy="29.8" r="0.8" fill="#fff" />
      <circle cx="36.5" cy="30.5" r="2.2" fill="#241e2f" />
      <circle cx="35.8" cy="29.8" r="0.8" fill="#fff" />
      {/* Smile */}
      <path d="M29 35.5Q32 38.2 35 35.5" fill="none" stroke="#241e2f" strokeWidth="2" strokeLinecap="round" />
      {/* Royal Robe */}
      <path d="M16 58Q18 42 32 42Q46 42 48 58Z" fill={primary} stroke="#241e2f" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M28 42L32 50L36 42" fill="#fff" stroke="#241e2f" strokeWidth="2" strokeLinejoin="round" />
      {/* Rank emblem gem */}
      <circle cx="32" cy="52" r="3.5" fill={accent} stroke="#241e2f" strokeWidth="1.8" />
    </svg>
  );
};

export const PlayingCard: React.FC<PlayingCardProps> = ({
  card,
  faceUp,
  size = 'md',
  selectable = false,
  selected = false,
  highlightColor = 'gold',
  onClick,
  tilt = 0,
  label,
  isPenalty = false,
  className = '',
}) => {
  const backClipId = React.useId();
  const showFace = faceUp && Boolean(card);
  const powerMeta = card ? getPowerMeta(card.power) : null;
  const isRed = card ? SUIT_COLOR[card.suit] === 'red' : false;
  const isCourt = card ? card.rank === 'J' || card.rank === 'Q' || card.rank === 'K' : false;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      className={[
        'kabo-card-slot',
        `card-size-${size}`,
        selectable ? 'card-selectable' : '',
        selected ? 'card-selected' : '',
        `highlight-${highlightColor}`,
        onClick ? 'card-clickable' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={tilt ? { transform: `rotate(${tilt}deg)` } : undefined}
      aria-label={
        showFace && card
          ? `${card.rank} of ${card.suit}, value ${card.value}`
          : 'Face down playing card'
      }
    >
      <div className={`kabo-card-inner ${showFace ? 'is-flipped' : ''}`}>
        {/* CARD BACK */}
        <div className={`kabo-card-face kabo-card-back ${isPenalty ? 'card-is-penalty' : ''}`}>
          {isPenalty && (
            <span className="penalty-ribbon">PENALTY</span>
          )}
          <svg
            viewBox="0 0 200 280"
            className="kabo-card-back-svg"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <clipPath id={backClipId}>
                <rect x="8" y="8" width="184" height="264" rx="22" ry="22" />
              </clipPath>
            </defs>

            {/* White outer card frame */}
            <rect x="0" y="0" width="200" height="280" rx="24" ry="24" fill="#ffffff" />

            {/* Rich crimson red inner field clipped to rounded rectangle */}
            <g clipPath={`url(#${backClipId})`}>
              <rect x="8" y="8" width="184" height="264" rx="22" ry="22" fill="#b80000" />

              {/* Soft translucent red circles (top-left, center, bottom-right) */}
              <circle cx="42" cy="48" r="36" fill="#d93232" opacity="0.65" />
              <ellipse
                cx="96"
                cy="142"
                rx="60"
                ry="76"
                fill="#d93232"
                opacity="0.62"
                transform="rotate(-12 96 142)"
              />
              <circle cx="158" cy="232" r="36" fill="#d93232" opacity="0.65" />

              {/* Diagonal bold white oval ring */}
              <ellipse
                cx="100"
                cy="140"
                rx="64"
                ry="128"
                fill="none"
                stroke="#ffffff"
                strokeWidth="12"
                transform="rotate(34 100 140)"
              />

              {/* Chunky 3D black shadow + thick outline + white KABO lettering */}
              <g transform="translate(100, 144) rotate(-46)">
                {/* Extruded black shadow layers */}
                <text
                  x="-5"
                  y="14"
                  textAnchor="middle"
                  fontFamily="'Fredoka', 'Arial Black', sans-serif"
                  fontWeight="700"
                  fontSize="58"
                  letterSpacing="2"
                  fill="#000000"
                  stroke="#000000"
                  strokeWidth="14"
                  strokeLinejoin="round"
                  paintOrder="stroke fill"
                >
                  KABO
                </text>
                <text
                  x="-2"
                  y="10"
                  textAnchor="middle"
                  fontFamily="'Fredoka', 'Arial Black', sans-serif"
                  fontWeight="700"
                  fontSize="58"
                  letterSpacing="2"
                  fill="#000000"
                  stroke="#000000"
                  strokeWidth="14"
                  strokeLinejoin="round"
                  paintOrder="stroke fill"
                >
                  KABO
                </text>
                {/* Crisp white main face with heavy black outline */}
                <text
                  x="0"
                  y="6"
                  textAnchor="middle"
                  fontFamily="'Fredoka', 'Arial Black', sans-serif"
                  fontWeight="700"
                  fontSize="58"
                  letterSpacing="2"
                  fill="#ffffff"
                  stroke="#000000"
                  strokeWidth="11"
                  strokeLinejoin="round"
                  paintOrder="stroke fill"
                >
                  KABO
                </text>
              </g>
            </g>
          </svg>
          {label && <span className="card-slot-label">{label}</span>}
        </div>

        {/* CARD FRONT */}
        <div className={`kabo-card-face kabo-card-front ${isRed ? 'suit-red' : 'suit-dark'}`}>
          {card && (
            <>
              <div className="card-corner card-corner-top">
                <span className="card-rank">{card.rank}</span>
                <span className="card-suit-mini">{SUIT_SYMBOL[card.suit]}</span>
              </div>

              <div className="card-center-art">
                {isCourt ? (
                  <CourtArtwork rank={card.rank as 'J' | 'Q' | 'K'} suit={card.suit} />
                ) : (
                  <div className="card-pip-hero">
                    <SuitIcon suit={card.suit} size={size === 'xs' ? 20 : size === 'sm' ? 26 : size === 'lg' ? 42 : 34} />
                    {card.rank === 'A' && size !== 'xs' && (
                      <span className="card-ace-badge">1 PT</span>
                    )}
                  </div>
                )}
              </div>

              {card.rank === 'J' && size !== 'xs' && (
                <div
                  className="card-power-pill"
                  style={{ background: '#16a34a' }}
                  title="Jack is worth -1 point! Keep it!"
                >
                  <span>-1 PT</span>
                </div>
              )}

              {powerMeta && size !== 'xs' ? (
                <div
                  className="card-power-pill"
                  style={{ background: powerMeta.color }}
                  title={powerMeta.description}
                >
                  {card.power === 'peek' && <Eye size={10} strokeWidth={3} />}
                  {card.power === 'spy' && <Sparkles size={10} strokeWidth={3} />}
                  {(card.power === 'swap_upper' || card.power === 'swap_lower') && (
                    <Repeat2 size={10} strokeWidth={3} />
                  )}
                  <span>{powerMeta.label}</span>
                </div>
              ) : card.rank !== 'J' ? (
                <div className="card-corner card-corner-bottom">
                  <span className="card-rank">{card.rank}</span>
                  <span className="card-suit-mini">{SUIT_SYMBOL[card.suit]}</span>
                </div>
              ) : null}

              <div className="card-gloss" />
            </>
          )}
        </div>
      </div>
    </button>
  );
};
