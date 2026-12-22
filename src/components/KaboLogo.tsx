import React from 'react';

interface KaboLogoProps {
  compact?: boolean;
}

export const KaboLogo: React.FC<KaboLogoProps> = ({ compact = false }) => {
  const clipId = React.useId();

  return (
    <div className={`kabo-logo-wrap ${compact ? 'is-compact' : ''}`} aria-label="KABO : Let's Show">
      <svg
        viewBox="0 0 320 128"
        className="kabo-logo-svg"
        role="img"
        aria-label="KABO logo"
      >
        <defs>
          <clipPath id={clipId}>
            <rect x="10" y="10" width="300" height="108" rx="28" ry="28" />
          </clipPath>
        </defs>

        {/* Outer dark ink drop shadow */}
        <rect x="4" y="10" width="312" height="116" rx="34" ry="34" fill="#241e2f" />

        {/* Crisp white outer frame */}
        <rect
          x="4"
          y="4"
          width="312"
          height="116"
          rx="32"
          ry="32"
          fill="#ffffff"
          stroke="#241e2f"
          strokeWidth="5"
        />

        {/* Crimson inner field clipped cleanly */}
        <g clipPath={`url(#${clipId})`}>
          <rect x="10" y="10" width="300" height="108" rx="28" ry="28" fill="#c40000" />

          {/* Soft translucent lighter-red glossy circles matching the card back */}
          <circle cx="48" cy="30" r="38" fill="#e03a3a" opacity="0.62" />
          <ellipse
            cx="162"
            cy="68"
            rx="92"
            ry="50"
            fill="#e03a3a"
            opacity="0.58"
            transform="rotate(-7 162 68)"
          />
          <circle cx="274" cy="96" r="40" fill="#e03a3a" opacity="0.62" />

          {/* Bold diagonal white oval ring */}
          <ellipse
            cx="160"
            cy="64"
            rx="132"
            ry="44"
            fill="none"
            stroke="#ffffff"
            strokeWidth="10"
            transform="rotate(-9 160 64)"
          />

          {/* Chunky 3D black shadow + thick outline + puffy white KABO text */}
          <g transform="translate(160, 72) rotate(-7)">
            <text
              x="-5"
              y="18"
              textAnchor="middle"
              fontFamily="'Fredoka', 'Arial Black', sans-serif"
              fontWeight="700"
              fontSize="72"
              letterSpacing="4"
              fill="#000000"
              stroke="#000000"
              strokeWidth="16"
              strokeLinejoin="round"
              paintOrder="stroke fill"
            >
              KABO
            </text>
            <text
              x="-2"
              y="13"
              textAnchor="middle"
              fontFamily="'Fredoka', 'Arial Black', sans-serif"
              fontWeight="700"
              fontSize="72"
              letterSpacing="4"
              fill="#000000"
              stroke="#000000"
              strokeWidth="16"
              strokeLinejoin="round"
              paintOrder="stroke fill"
            >
              KABO
            </text>
            <text
              x="0"
              y="8"
              textAnchor="middle"
              fontFamily="'Fredoka', 'Arial Black', sans-serif"
              fontWeight="700"
              fontSize="72"
              letterSpacing="4"
              fill="#ffffff"
              stroke="#000000"
              strokeWidth="12"
              strokeLinejoin="round"
              paintOrder="stroke fill"
            >
              KABO
            </text>
          </g>
        </g>
      </svg>

      {!compact && <div className="kabo-logo-ribbon">LET&apos;S SHOW!</div>}
    </div>
  );
};
