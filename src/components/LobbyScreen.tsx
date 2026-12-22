import React, { useState } from 'react';
import {
  Users,
  Plus,
  Play,
  Copy,
  Check,
  Bot,
  Trash2,
  LogOut,
  BookOpen,
  Sparkles,
  KeyRound,
  ArrowRight,
} from 'lucide-react';
import { AVATAR_OPTIONS } from '../../shared/gameRules';
import type { AvatarId, RoomState } from '../../shared/types';
import { AvatarBadge } from './AvatarBadge';
import { KaboLogo } from './KaboLogo';
import { PlayingCard } from './PlayingCard';
import { ThemePicker, type GameThemeId } from './ThemePicker';

interface LobbyScreenProps {
  room: RoomState | null;
  playerId: string | null;
  connected: boolean;
  theme: GameThemeId;
  onChangeTheme: (theme: GameThemeId) => void;
  onCreateRoom: (name: string, avatar: AvatarId) => void;
  onJoinRoom: (name: string, avatar: AvatarId, code: string) => void;
  onAddBot: () => void;
  onRemoveBot: (botId: string) => void;
  onStartGame: () => void;
  onLeaveRoom: () => void;
  onOpenRules: () => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  room,
  playerId,
  connected,
  theme,
  onChangeTheme,
  onCreateRoom,
  onJoinRoom,
  onAddBot,
  onRemoveBot,
  onStartGame,
  onLeaveRoom,
  onOpenRules,
}) => {
  const [name, setName] = useState(() => localStorage.getItem('kabo_name') || '');
  const [avatar, setAvatar] = useState<AvatarId>(
    () => (localStorage.getItem('kabo_avatar') as AvatarId) || 'kitsune'
  );
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);

  const persistProfile = () => {
    const clean = name.trim() || 'Player';
    localStorage.setItem('kabo_name', clean);
    localStorage.setItem('kabo_avatar', avatar);
    return clean;
  };

  const handleCreate = (e?: React.FormEvent) => {
    e?.preventDefault();
    onCreateRoom(persistProfile(), avatar);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    onJoinRoom(persistProfile(), avatar, joinCode.trim().toUpperCase());
  };

  const handleCopyCode = async () => {
    if (!room) return;
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  // Waiting room view
  if (room && room.phase === 'lobby') {
    const isHost = room.hostId === playerId;
    const canStart = room.players.length >= 2;

    return (
      <div className="lobby-shell">
        <div className="waiting-card">
          <div className="waiting-header">
            <div>
              <span className="eyebrow">PRIVATE ROOM</span>
              <div className="room-code-display">
                <span>{room.code}</span>
                <button
                  type="button"
                  className="code-copy-btn"
                  onClick={handleCopyCode}
                  title="Copy room code"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
            <div className="waiting-header-actions">
              <ThemePicker theme={theme} onChangeTheme={onChangeTheme} size="md" align="right" />
              <button type="button" className="icon-btn" onClick={onOpenRules} title="Rules">
                <BookOpen size={19} />
              </button>
            </div>
          </div>

          <p className="waiting-hint">
            Share code <strong>{room.code}</strong> with friends (2–5 players) or add cute bots to play right now!
          </p>

          <div className="players-list">
            {room.players.map((p) => (
              <div key={p.id} className={`lobby-player-row ${p.id === playerId ? 'is-me' : ''}`}>
                <AvatarBadge
                  avatar={p.avatar}
                  size="sm"
                  isHost={p.isHost}
                  isBot={p.isBot}
                />
                <div className="lobby-player-info">
                  <div className="lobby-player-name">
                    {p.name}
                    {p.id === playerId && <span className="you-tag">YOU</span>}
                  </div>
                  <div className="lobby-player-sub">
                    {p.isHost ? 'Room Host' : p.isBot ? 'Friendly AI Bot' : 'Ready to play'}
                    {p.totalWins > 0 ? ` • ${p.totalWins} win${p.totalWins > 1 ? 's' : ''}` : ''}
                  </div>
                </div>
                {isHost && p.isBot && (
                  <button
                    type="button"
                    className="icon-btn icon-btn-danger"
                    onClick={() => onRemoveBot(p.id)}
                    title={`Remove ${p.name}`}
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}

            {room.players.length < 5 && (
              <div className="empty-slots-bar">
                <Users size={15} />
                <span>{5 - room.players.length} open seat{5 - room.players.length === 1 ? '' : 's'} left</span>
              </div>
            )}
          </div>

          <div className="waiting-actions">
            {isHost ? (
              <>
                {room.players.length < 5 && (
                  <button type="button" className="btn-secondary" onClick={onAddBot}>
                    <Bot size={18} />
                    <span>Add Bot</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn-primary btn-start-game"
                  disabled={!canStart}
                  onClick={onStartGame}
                >
                  <Play size={18} fill="currentColor" />
                  <span>{canStart ? "Let's Show!" : 'Need 2+ Players'}</span>
                </button>
              </>
            ) : (
              <div className="waiting-for-host">
                <Sparkles size={18} />
                <span>Waiting for host to start the match...</span>
              </div>
            )}
          </div>

          <button type="button" className="leave-link" onClick={onLeaveRoom}>
            <LogOut size={15} />
            <span>Leave Room</span>
          </button>
        </div>
      </div>
    );
  }

  // Entry screen view (wide, fun, cheerful 2-column showcase!)
  return (
    <div className="lobby-shell lobby-entry-shell">
      <div className="lobby-corner-controls">
        <ThemePicker theme={theme} onChangeTheme={onChangeTheme} size="md" align="right" />
        <button
          type="button"
          className="icon-btn lobby-rules-btn"
          onClick={onOpenRules}
          title="How to Play"
          aria-label="How to Play"
        >
          <BookOpen size={18} />
        </button>
      </div>

      <div className="lobby-wide-card">
        {/* LEFT: Vibrant Showcase Panel */}
        <div className="lobby-showcase-panel">
          <div className="lobby-sparkle sp-1" aria-hidden="true">✦</div>
          <div className="lobby-sparkle sp-2" aria-hidden="true">★</div>
          <div className="lobby-sparkle sp-3" aria-hidden="true">✦</div>

          <KaboLogo />

          <div className="lobby-fan-showcase" aria-hidden="true">
            <div className="fan-card fan-1">
              <PlayingCard
                card={{ id: 'f1', suit: 'hearts', rank: 'A', value: 1, power: null }}
                faceUp
                size="sm"
                tilt={-18}
              />
            </div>
            <div className="fan-card fan-2">
              <PlayingCard
                card={{ id: 'f2', suit: 'clubs', rank: 'J', value: -1, power: null }}
                faceUp
                size="sm"
                tilt={-6}
              />
            </div>
            <div className="fan-card fan-3">
              <PlayingCard
                card={{ id: 'f3', suit: 'spades', rank: 'Q', value: 12, power: 'swap_lower' }}
                faceUp
                size="sm"
                tilt={6}
              />
            </div>
            <div className="fan-card fan-4">
              <PlayingCard
                card={{ id: 'f4', suit: 'diamonds', rank: '7', value: 7, power: 'peek' }}
                faceUp
                size="sm"
                tilt={18}
              />
            </div>
          </div>

          <div className="lobby-feature-chips">
            <span className="feature-chip">⚡ Fast Bluffing</span>
            <span className="feature-chip">👀 Peek &amp; Spy</span>
            <span className="feature-chip">👑 Top &amp; Low Swap</span>
            <span className="feature-chip">🎨 4 Live Themes</span>
          </div>
        </div>

        {/* RIGHT: Player Setup & Room Controls */}
        <div className="lobby-form-panel">
          <div className="form-group">
            <label htmlFor="player-name" className="field-label">
              Your Name
            </label>
            <input
              id="player-name"
              type="text"
              maxLength={14}
              placeholder="Enter your nickname..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-input"
            />
          </div>

          <div className="form-group">
            <span className="field-label">Choose Your Avatar</span>
            <div className="avatar-picker-3d">
              {AVATAR_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`avatar-pick-card ${avatar === opt.id ? 'is-selected' : ''}`}
                  style={{ '--char-bg': opt.bg, '--char-accent': opt.accent } as React.CSSProperties}
                  onClick={() => setAvatar(opt.id)}
                  aria-label="Pick avatar"
                >
                  <div className="avatar-pick-frame">
                    <img src={opt.image} alt="" draggable={false} />
                  </div>
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            className="btn-primary w-full btn-create"
            disabled={!connected}
            onClick={() => handleCreate()}
          >
            <Plus size={20} strokeWidth={2.8} />
            <span>{connected ? 'Create Private Room' : 'Connecting...'}</span>
          </button>

          <div className="divider-row">
            <span>OR JOIN WITH CODE</span>
          </div>

          <form className="join-row" onSubmit={handleJoin}>
            <div className="join-input-wrap">
              <KeyRound size={17} className="join-input-icon" />
              <input
                type="text"
                maxLength={6}
                placeholder="ROOM CODE"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                className="text-input code-input"
              />
            </div>
            <button
              type="submit"
              className="btn-secondary btn-join"
              disabled={!connected || joinCode.trim().length < 2}
            >
              <span>Join</span>
              <ArrowRight size={17} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
