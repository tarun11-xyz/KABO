import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  LogOut,
  Megaphone,
  Repeat2,
  RotateCcw,
  Sparkles,
  Trash2,
  Trophy,
  Volume2,
  VolumeX,
  ArrowLeftRight,
  Layers,
  Users,
  Zap,
  X,
} from 'lucide-react';
import { getPowerMeta, isCardInPowerZone } from '../../shared/gameRules';
import type { PlayerPublic, ReactionEvent, RoomState } from '../../shared/types';
import { AvatarBadge } from './AvatarBadge';
import { KaboLogo } from './KaboLogo';
import { PlayingCard } from './PlayingCard';
import { ThemePicker, type GameThemeId } from './ThemePicker';

interface GameBoardProps {
  room: RoomState;
  playerId: string;
  muted: boolean;
  onToggleMute: () => void;
  theme: GameThemeId;
  onChangeTheme: (theme: GameThemeId) => void;
  onOpenRules: () => void;
  onLeaveRoom: () => void;
  onReadyPeek: () => void;
  onDrawDeck: () => void;
  onDrawDiscard: () => void;
  onSwapWithHand: (cardIndex: number) => void;
  onDiscardDrawn: () => void;
  onTriggerPower: () => void;
  onPowerPickOwn: (cardIndex: number) => void;
  onPowerPickOpp: (targetPlayerId: string, targetCardIndex: number) => void;
  onFinishPeek: () => void;
  onCallKabo: () => void;
  onThrowMatch: (cardIndices: number[]) => void;
  onThrowWithDrawn: (cardIndices: number[]) => void;
  onSendReaction: (emoji: string) => void;
  onPlayAgain: () => void;
  onBackToLobby: () => void;
  activeReactions: Record<string, ReactionEvent>;
  kaboBannerName: string | null;
}

export const GameBoard: React.FC<GameBoardProps> = ({
  room,
  playerId,
  muted,
  onToggleMute,
  theme,
  onChangeTheme,
  onOpenRules,
  onLeaveRoom,
  onReadyPeek,
  onDrawDeck,
  onDrawDiscard,
  onSwapWithHand,
  onDiscardDrawn,
  onTriggerPower,
  onPowerPickOwn,
  onPowerPickOpp,
  onFinishPeek,
  onCallKabo,
  onThrowMatch,
  onThrowWithDrawn,
  onSendReaction,
  onPlayAgain,
  onBackToLobby,
  activeReactions,
  kaboBannerName,
}) => {
  const me = room.players.find((p) => p.id === playerId) || room.players[0];
  const opponents = room.players.filter((p) => p.id !== me.id);
  const isMyTurn = room.currentTurnPlayerId === me.id;
  const activePlayer = room.players.find((p) => p.id === room.currentTurnPlayerId);

  const isPeekingSetup = room.phase === 'peeking';
  const isActiveGame = room.phase === 'playing' || room.phase === 'final_round';
  const isEnded = room.phase === 'ended';

  const canDraw = isActiveGame && isMyTurn && room.turnSubPhase === 'choose_action';
  const canCallKabo = room.phase === 'playing' && isMyTurn && room.turnSubPhase === 'choose_action';
  const isChoosingSwapOwn =
    isMyTurn && (room.turnSubPhase === 'drawn_choice' || room.turnSubPhase === 'power_swap_own');
  const isChoosingPeekOwn = isMyTurn && room.turnSubPhase === 'power_peek';
  const isChoosingOpp =
    isMyTurn && (room.turnSubPhase === 'power_spy' || room.turnSubPhase === 'power_swap_opp');
  const isViewingPeek = isMyTurn && room.turnSubPhase === 'viewing_peek' && room.activePower?.peekedCard;

  const drawnPowerMeta = room.drawnCard ? getPowerMeta(room.drawnCard.power) : null;

  const [snapSelected, setSnapSelected] = useState<number[]>([]);
  const [throwWithDrawnMode, setThrowWithDrawnMode] = useState(false);

  useEffect(() => {
    setSnapSelected([]);
    setThrowWithDrawnMode(false);
  }, [room.phase, room.discardCount, room.turnSubPhase]);

  const canDirectThrow =
    isActiveGame &&
    Boolean(room.discardTop) &&
    me.cards.length > 0 &&
    !(isMyTurn && room.turnSubPhase === 'drawn_choice') &&
    !(isMyTurn && room.turnSubPhase === 'power_peek') &&
    !(isMyTurn && room.turnSubPhase === 'power_spy') &&
    !(isMyTurn && room.turnSubPhase === 'power_swap_own') &&
    !(isMyTurn && room.turnSubPhase === 'power_swap_opp') &&
    !(isMyTurn && room.turnSubPhase === 'viewing_peek');

  const toggleSnapCard = (idx: number) => {
    setSnapSelected((prev) => {
      if (prev.includes(idx)) return prev.filter((i) => i !== idx);
      if (prev.length >= 2) return [prev[1], idx];
      return [...prev, idx];
    });
  };

  const confirmSnapThrow = () => {
    if (snapSelected.length < 1) return;
    if (throwWithDrawnMode && isMyTurn && room.turnSubPhase === 'drawn_choice' && room.drawnSource === 'deck') {
      onThrowWithDrawn(snapSelected);
      setThrowWithDrawnMode(false);
    } else {
      onThrowMatch(snapSelected);
    }
    setSnapSelected([]);
  };

  const renderStatusPrompt = () => {
    if (throwWithDrawnMode && room.drawnCard) {
      return `Pick 1 or 2 cards matching drawn ${room.drawnCard.rank} to throw together!`;
    }
    if (snapSelected.length > 0 && room.discardTop) {
      return `Selected ${snapSelected.length} to throw against ${room.discardTop.rank} (wrong = PENALTY card!)`;
    }
    if (isPeekingSetup) {
      return me.readyPeek
        ? 'Waiting for other players to memorize...'
        : 'Memorize your BOTTOM 3 cards, then tap Ready!';
    }
    if (isEnded && room.result) {
      const iWon = room.result.winnerIds.includes(me.id);
      return iWon ? "You WON this round! Awesome memory!" : "Round finished! Check the reveal!";
    }
    if (!isMyTurn) {
      return `${activePlayer?.name || 'Player'}'s turn...`;
    }
    switch (room.turnSubPhase) {
      case 'choose_action':
        return room.phase === 'final_round'
          ? 'FINAL TURN! Draw from the Draw Pile!'
          : 'Your Turn: Draw from the Draw Pile or call KABO!';
      case 'drawn_choice':
        return room.drawnSource === 'discard'
          ? 'Tap one of your 6 cards to swap!'
          : 'Tap a card to swap, or Discard / Use Power!';
      case 'power_peek':
        return 'PEEK: Tap 1 of YOUR cards to secretly view it!';
      case 'power_spy':
        return 'SPY: Tap 1 OPPONENT card to secretly view it!';
      case 'power_swap_own':
        return room.activePower?.type === 'swap_upper'
          ? 'KING (K): Tap 1 of your UPPER row cards to swap!'
          : 'QUEEN (Q): Tap 1 of your LOWER row cards to swap!';
      case 'power_swap_opp':
        return room.activePower?.type === 'swap_upper'
          ? 'KING (K): Now tap 1 OPPONENT UPPER row card!'
          : 'QUEEN (Q): Now tap 1 OPPONENT LOWER row card!';
      case 'viewing_peek':
        return 'Memorize this card, then tap Done!';
      default:
        return '';
    }
  };

  const handleOwnCardClick = (idx: number) => {
    if (!isActiveGame) return;
    if (isMyTurn && room.turnSubPhase === 'drawn_choice') {
      if (throwWithDrawnMode && room.drawnSource === 'deck') {
        toggleSnapCard(idx);
      } else {
        onSwapWithHand(idx);
      }
      return;
    }
    if (isMyTurn && (room.turnSubPhase === 'power_peek' || room.turnSubPhase === 'power_swap_own')) {
      onPowerPickOwn(idx);
      return;
    }
    if (canDirectThrow) {
      toggleSnapCard(idx);
    }
  };

  const handleOppCardClick = (opp: PlayerPublic, idx: number) => {
    if (!isActiveGame || !isMyTurn) return;
    if (room.turnSubPhase === 'power_spy' || room.turnSubPhase === 'power_swap_opp') {
      onPowerPickOpp(opp.id, idx);
    }
  };

  const myWinResult = room.result?.standings.find((s) => s.playerId === me.id);

  return (
    <div className="game-screen">
      {/* TOP BAR */}
      <header className="game-topbar">
        <div className="topbar-left">
          <KaboLogo compact />
          <div className="room-badge">
            <Users size={13} />
            <span>{room.code}</span>
          </div>
          <div className="round-badge">R{room.roundNumber}</div>
          {room.phase === 'final_round' && (
            <div className="final-round-chip">
              <Megaphone size={12} />
              <span>FINAL ({room.finalTurnsRemaining})</span>
            </div>
          )}
        </div>

        <div className="topbar-right">
          <ThemePicker theme={theme} onChangeTheme={onChangeTheme} size="sm" align="right" />
          <button type="button" className="icon-btn icon-btn-sm" onClick={onToggleMute} title="Toggle Sound">
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
          <button type="button" className="icon-btn icon-btn-sm" onClick={onOpenRules} title="Rules">
            <BookOpen size={16} />
          </button>
          <button type="button" className="icon-btn icon-btn-sm" onClick={onLeaveRoom} title="Leave Room">
            <LogOut size={16} />
          </button>
        </div>
      </header>

      {/* KABO DRAMATIC BANNER */}
      {kaboBannerName && (
        <div className="kabo-flash-banner">
          <Megaphone size={28} />
          <div>
            <strong>KABO!</strong>
            <span>{kaboBannerName} called it — 1 final turn!</span>
          </div>
        </div>
      )}

      {/* 2.5D PERSPECTIVE ARENA */}
      <main className="table-stage">
        {/* Visual-only true 2.5D perspective table slab (never interferes with clicks!) */}
        <div className="table-3d-backdrop" aria-hidden="true">
          <div className="table-rim">
            <div className="table-felt-surface" />
          </div>
        </div>

        {/* Crisp interactive layer sitting cleanly over the 2.5D tabletop */}
        <div className="table-interactive-layer">
            {/* OPPONENTS ARC */}
            <section className={`opponents-arc opp-count-${Math.min(opponents.length, 4)}`}>
              {opponents.map((opp) => {
                const isOppActive = opp.id === room.currentTurnPlayerId && isActiveGame;
                const isOppCaller = opp.id === room.kaboCallerId;
                const rx = activeReactions[opp.id];

                return (
                  <div
                    key={opp.id}
                    className={`opponent-seat ${isOppActive ? 'seat-active' : ''}`}
                  >
                    <div className="opponent-header">
                      <AvatarBadge
                        avatar={opp.avatar}
                        size="sm"
                        active={isOppActive}
                        isBot={opp.isBot}
                        isHost={opp.isHost}
                        isCaller={isOppCaller}
                        reactionEmoji={rx?.emoji}
                      />
                      <div className="opp-meta">
                        <span className="opp-name">{opp.name}</span>
                        {opp.score !== null ? (
                          <span className="opp-score">{opp.score} pts</span>
                        ) : isPeekingSetup ? (
                          <span className={`opp-status ${opp.readyPeek ? 'ready' : ''}`}>
                            {opp.readyPeek ? 'Ready!' : 'Peeking...'}
                          </span>
                        ) : (
                          <span className="opp-status">
                            {isOppActive
                              ? room.activeHasDrawn
                                ? 'Holding drawn card...'
                                : 'Thinking...'
                              : `${opp.cardCount} cards`}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="opp-hand-grid">
                      {opp.cards.map((card, idx) => {
                        const isOccupied = opp.occupied ? opp.occupied[idx] : true;
                        const isPenalty = Boolean(opp.penaltyFlags?.[idx]);
                        if (!isOccupied) {
                          return (
                            <div
                              key={`${opp.id}-${idx}`}
                              className="empty-hand-slot-xs"
                              aria-label="Empty card slot"
                            />
                          );
                        }
                        const swapType = room.activePower?.type;
                        const oppZoneAllowed =
                          room.turnSubPhase === 'power_spy' ||
                          (room.turnSubPhase === 'power_swap_opp' &&
                            (swapType === 'swap_upper' || swapType === 'swap_lower') &&
                            isCardInPowerZone(swapType, idx, opp.cards.length));
                        const canClickOppCard = isChoosingOpp && oppZoneAllowed;

                        return (
                          <div key={`${opp.id}-${idx}`} style={isPenalty ? { order: -1 } : undefined}>
                            <PlayingCard
                              card={card}
                              faceUp={Boolean(card)}
                              size="xs"
                              isPenalty={isPenalty}
                              selectable={canClickOppCard}
                              highlightColor={room.turnSubPhase === 'power_spy' ? 'purple' : 'orange'}
                              onClick={canClickOppCard ? () => handleOppCardClick(opp, idx) : undefined}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>

            {/* CENTER PILES: DRAW DECK + DISCARD */}
            <section className="table-center">
              <div className="center-pile-group">
                <div className="deck-stack-wrap">
                  <div className="deck-shadow-layer layer-4" />
                  <div className="deck-shadow-layer layer-3" />
                  <div className="deck-shadow-layer layer-2" />
                  <div className="deck-shadow-layer layer-1" />
                  <PlayingCard
                    card={null}
                    faceUp={false}
                    size="md"
                    selectable={canDraw}
                    highlightColor="cyan"
                    onClick={canDraw ? onDrawDeck : undefined}
                  />
                  <span className="pile-count-badge">
                    <Layers size={11} />
                    {room.deckCount}
                  </span>
                </div>
                <span className="pile-label">Draw Pile</span>
              </div>

              <div className="center-status-pill">
                <span className={`status-dot ${isMyTurn ? 'pulse' : ''}`} />
                <span>{renderStatusPrompt()}</span>
              </div>

              <div className="center-pile-group">
                <div className="deck-stack-wrap">
                  {room.discardTop ? (
                    <PlayingCard
                      card={room.discardTop}
                      faceUp
                      size="md"
                      selectable={false}
                      highlightColor="gold"
                    />
                  ) : (
                    <div className="empty-discard-slot">Empty</div>
                  )}
                  <span className="pile-count-badge">{room.discardCount}</span>
                </div>
                <span className="pile-label">Discard</span>
              </div>
            </section>

            {/* DRAWN CARD ACTION TRAY */}
            {isMyTurn && room.turnSubPhase === 'drawn_choice' && room.drawnCard && (
              <div className="drawn-tray">
                <div className="drawn-tray-card">
                  <PlayingCard card={room.drawnCard} faceUp size="sm" />
                </div>
                <div className="drawn-tray-info">
                  <div className="drawn-tray-title">
                    {room.drawnSource === 'deck' ? 'Drawn Card' : 'From Discard'} •{' '}
                    <strong>{room.drawnCard.value} pt{room.drawnCard.value > 1 ? 's' : ''}</strong>
                  </div>
                  <div className="drawn-tray-sub">
                    {throwWithDrawnMode
                      ? `Select 1–2 hand cards matching ${room.drawnCard.rank}`
                      : 'Tap a hand card to swap, or choose:'}
                  </div>
                  <div className="drawn-tray-buttons">
                    {room.drawnSource === 'deck' && !throwWithDrawnMode && (
                      <>
                        <button type="button" className="btn-action btn-discard" onClick={onDiscardDrawn}>
                          <Trash2 size={14} />
                          <span>Discard</span>
                        </button>
                        <button
                          type="button"
                          className="btn-action btn-power"
                          style={{ background: '#9333ea' }}
                          onClick={() => {
                            setThrowWithDrawnMode(true);
                            setSnapSelected([]);
                          }}
                        >
                          <Zap size={14} fill="currentColor" />
                          <span>Throw Match</span>
                        </button>
                      </>
                    )}
                    {room.drawnSource === 'deck' && throwWithDrawnMode && (
                      <>
                        <button
                          type="button"
                          className="btn-action btn-power"
                          style={{ background: '#f59e0b', color: '#241e2f' }}
                          disabled={snapSelected.length === 0}
                          onClick={confirmSnapThrow}
                        >
                          <Zap size={14} fill="currentColor" />
                          <span>Throw All ({snapSelected.length})</span>
                        </button>
                        <button
                          type="button"
                          className="btn-action btn-discard"
                          onClick={() => {
                            setThrowWithDrawnMode(false);
                            setSnapSelected([]);
                          }}
                        >
                          <X size={14} />
                          <span>Cancel</span>
                        </button>
                      </>
                    )}
                    {room.drawnSource === 'deck' && drawnPowerMeta && !throwWithDrawnMode && (
                      <button
                        type="button"
                        className="btn-action btn-power"
                        style={{ background: drawnPowerMeta.color }}
                        onClick={onTriggerPower}
                      >
                        {room.drawnCard.power === 'peek' && <Eye size={14} />}
                        {room.drawnCard.power === 'spy' && <Sparkles size={14} />}
                        {(room.drawnCard.power === 'swap_upper' || room.drawnCard.power === 'swap_lower') && (
                          <Repeat2 size={14} />
                        )}
                        <span>Use {drawnPowerMeta.label}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* VIEWING PEEK/SPY OVERLAY */}
            {isViewingPeek && room.activePower?.peekedCard && (
              <div className="peek-spotlight">
                <div className="peek-spotlight-card">
                  <span className="peek-badge">
                    {room.activePower.type === 'spy' ? 'SPY REVEAL' : 'SECRET PEEK'}
                  </span>
                  <PlayingCard card={room.activePower.peekedCard} faceUp size="lg" />
                  <button type="button" className="btn-primary" onClick={onFinishPeek}>
                    <CheckCircle2 size={18} />
                    <span>Memorized! Done</span>
                  </button>
                </div>
              </div>
            )}

            {/* MY PLAYER HAND (3x2 GRID; penalty cards added at top) */}
            <section className={`my-seat ${isMyTurn && isActiveGame ? 'my-turn-glow' : ''}`}>
              {snapSelected.length > 0 && canDirectThrow && !throwWithDrawnMode && (
                <div className="snap-floating-bar">
                  <button
                    type="button"
                    className="btn-snap-confirm"
                    onClick={confirmSnapThrow}
                  >
                    <Zap size={14} fill="currentColor" />
                    <span>
                      {throwWithDrawnMode
                        ? `Throw All (${snapSelected.length})`
                        : `Throw (${snapSelected.length})`}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="btn-snap-cancel"
                    onClick={() => {
                      setSnapSelected([]);
                      setThrowWithDrawnMode(false);
                    }}
                    title="Cancel selection"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              <div className={`my-hand-grid ${me.cards.length > 6 ? 'hand-has-penalty' : ''}`}>
                {me.cards.map((card, idx) => {
                  const isOccupied = me.occupied ? me.occupied[idx] : true;
                  const isPenalty = Boolean(me.penaltyFlags?.[idx]);
                  if (!isOccupied) {
                    return (
                      <div key={`my-${idx}`} className="my-card-wrapper">
                        <div className="empty-hand-slot-md" aria-label="No card">
                          <span>NO CARD</span>
                        </div>
                      </div>
                    );
                  }
                  const isOwnSelected =
                    snapSelected.includes(idx) ||
                    (room.turnSubPhase === 'power_swap_opp' &&
                      room.activePower?.selectedOwnIndex === idx);
                  const swapType = room.activePower?.type;
                  const ownZoneAllowed =
                    room.turnSubPhase !== 'power_swap_own' ||
                    ((swapType === 'swap_upper' || swapType === 'swap_lower') &&
                      isCardInPowerZone(swapType, idx, me.cards.length));
                  const selectable = canDirectThrow || isChoosingSwapOwn || isChoosingPeekOwn;
                  const isCardActionable =
                    canDirectThrow ||
                    (isChoosingPeekOwn) ||
                    (room.turnSubPhase === 'drawn_choice') ||
                    (room.turnSubPhase === 'power_swap_own' && ownZoneAllowed);
                  const isBottomRow = isPeekingSetup && idx >= 3;

                  return (
                    <div
                      key={`my-${idx}`}
                      className="my-card-wrapper"
                      style={isPenalty ? { order: -1 } : undefined}
                    >
                      <PlayingCard
                        card={card}
                        faceUp={Boolean(card)}
                        size="md"
                        isPenalty={isPenalty}
                        selectable={isCardActionable}
                        selected={isOwnSelected}
                        highlightColor={
                          snapSelected.includes(idx)
                            ? 'purple'
                            : isChoosingPeekOwn
                            ? 'cyan'
                            : room.turnSubPhase === 'power_swap_own'
                            ? 'orange'
                            : canDirectThrow
                            ? 'purple'
                            : 'gold'
                        }
                        label={
                          isPeekingSetup && isBottomRow
                            ? 'MEMORIZE'
                            : canDirectThrow || throwWithDrawnMode
                            ? snapSelected.includes(idx)
                              ? 'SELECTED'
                              : 'THROW'
                            : isCardActionable && room.turnSubPhase === 'power_swap_own'
                            ? swapType === 'swap_upper'
                              ? 'UPPER'
                              : 'LOWER'
                            : isCardActionable && selectable
                            ? 'TAP'
                            : undefined
                        }
                        onClick={isCardActionable ? () => handleOwnCardClick(idx) : undefined}
                      />
                    </div>
                  );
                })}
              </div>

              <div className="my-seat-bar">
                <div className="my-profile">
                  <AvatarBadge
                    avatar={me.avatar}
                    size="md"
                    active={isMyTurn && isActiveGame}
                    isHost={me.isHost}
                    isCaller={me.id === room.kaboCallerId}
                    reactionEmoji={activeReactions[me.id]?.emoji}
                  />
                  <div>
                    <div className="my-name">{me.name}</div>
                    <div className="my-sub">
                      {me.score !== null ? `Final: ${me.score} pts` : `${me.totalWins} win${me.totalWins === 1 ? '' : 's'}`}
                    </div>
                  </div>
                </div>

                <div className="my-primary-controls">
                  {isPeekingSetup && !me.readyPeek && (
                    <button type="button" className="btn-primary btn-ready" onClick={onReadyPeek}>
                      <CheckCircle2 size={18} />
                      <span>Got It! Ready</span>
                    </button>
                  )}

                  {canCallKabo && (
                    <button type="button" className="btn-kabo" onClick={onCallKabo}>
                      <Megaphone size={18} />
                      <span>KABO!</span>
                    </button>
                  )}

                  {isChoosingOpp && (
                    <div className="mini-hint-chip">
                      <ArrowLeftRight size={14} />
                      <span>Tap rival card</span>
                    </div>
                  )}
                </div>
              </div>
            </section>
        </div>
      </main>

      {/* BOTTOM BAR: LIVE LOG */}
      {room.logs.length > 0 && (
        <footer className="game-footer">
          <div className="ticker-log">
            <Sparkles size={13} className="ticker-icon" />
            <span>{room.logs[room.logs.length - 1].text}</span>
          </div>
        </footer>
      )}

      {/* ROUND END RESULTS MODAL */}
      {isEnded && room.result && (
        <div className="modal-backdrop">
          <div className="modal-card results-modal">
            <div className="results-confetti" aria-hidden="true">
              {['🎉', '✨', '🏆', '🎊', '⭐', '💖'].map((c, i) => (
                <span key={i} style={{ left: `${10 + i * 15}%`, animationDelay: `${i * 0.15}s` }}>
                  {c}
                </span>
              ))}
            </div>

            <div className="results-header">
              <div className="results-trophy">
                <Trophy size={34} />
              </div>
              <h2>{myWinResult?.isWinner ? 'Victory!' : "Let's Show Results!"}</h2>
              <p>
                {room.result.callerWon
                  ? `${room.result.standings.find((s) => s.isCaller)?.name}'s KABO succeeded!`
                  : `${room.result.standings.find((s) => s.isCaller)?.name}'s KABO got beaten!`}
              </p>
            </div>

            <div className="standings-list">
              {room.result.standings.map((s, rankIdx) => (
                <div
                  key={s.playerId}
                  className={`standing-row ${s.isWinner ? 'is-winner' : ''} ${
                    s.playerId === me.id ? 'is-me' : ''
                  }`}
                >
                  <div className="standing-rank">#{rankIdx + 1}</div>
                  <AvatarBadge avatar={s.avatar} size="sm" isCaller={s.isCaller} />
                  <div className="standing-info">
                    <div className="standing-name">
                      {s.name}
                      {s.isWinner && <span className="winner-chip">WINNER</span>}
                    </div>
                    <div className="standing-cards-mini">
                      {s.cards.map((c) => (
                        <span
                          key={c.id}
                          className={`mini-card-pip ${
                            c.suit === 'hearts' || c.suit === 'diamonds' ? 'red' : 'dark'
                          }`}
                        >
                          {c.rank}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="standing-score">
                    <strong>{s.score}</strong>
                    <span>pts</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="results-actions">
              <button type="button" className="btn-secondary" onClick={onBackToLobby}>
                Lobby
              </button>
              <button type="button" className="btn-primary" onClick={onPlayAgain}>
                <RotateCcw size={17} />
                <span>Play Again</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
