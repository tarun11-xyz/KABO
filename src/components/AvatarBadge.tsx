import React from 'react';
import { Crown, Bot } from 'lucide-react';
import { AVATAR_OPTIONS } from '../../shared/gameRules';
import type { AvatarId } from '../../shared/types';

interface AvatarBadgeProps {
  avatar: AvatarId;
  size?: 'sm' | 'md' | 'lg';
  active?: boolean;
  isHost?: boolean;
  isBot?: boolean;
  isCaller?: boolean;
  reactionEmoji?: string | null;
}

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({
  avatar,
  size = 'md',
  active = false,
  isHost = false,
  isBot = false,
  isCaller = false,
  reactionEmoji = null,
}) => {
  const opt = AVATAR_OPTIONS.find((a) => a.id === avatar) || AVATAR_OPTIONS[0];
  const dims = size === 'sm' ? 40 : size === 'lg' ? 62 : 48;

  return (
    <div
      className={`avatar-badge ${active ? 'avatar-active' : ''} ${isCaller ? 'avatar-kabo' : ''}`}
      style={{
        width: dims,
        height: dims,
        background: opt.bg,
        borderColor: active ? '#facc15' : '#241e2f',
      }}
      aria-label={opt.label}
    >
      <img
        src={opt.image}
        alt={opt.label}
        className="avatar-portrait-img"
        draggable={false}
      />

      {isHost && (
        <span className="avatar-chip avatar-chip-host" title="Room Host">
          <Crown size={11} strokeWidth={2.8} />
        </span>
      )}

      {isBot && !isHost && (
        <span className="avatar-chip avatar-chip-bot" title="AI Bot">
          <Bot size={11} strokeWidth={2.6} />
        </span>
      )}

      {isCaller && <span className="avatar-kabo-tag">KABO!</span>}

      {reactionEmoji && (
        <div className="avatar-reaction-bubble" key={reactionEmoji + Math.random()}>
          {reactionEmoji}
        </div>
      )}
    </div>
  );
};
