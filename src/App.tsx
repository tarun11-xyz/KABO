import React, { useCallback, useEffect, useRef, useState } from 'react';
import type {
  AvatarId,
  ClientToServerMessage,
  ReactionEvent,
  RoomState,
  ServerToClientMessage,
} from '../shared/types';
import { GameBoard } from './components/GameBoard';
import { LobbyScreen } from './components/LobbyScreen';
import { RulesModal } from './components/RulesModal';
import type { GameThemeId } from './components/ThemePicker';
import { sound } from './utils/sound';

function getWsUrl(): string {
  const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return `${proto}://${window.location.host}/ws`;
}

export function App() {
  const wsRef = useRef<WebSocket | null>(null);
  const [connected, setConnected] = useState(false);
  const [playerId, setPlayerId] = useState<string | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [theme, setTheme] = useState<GameThemeId>(() => {
    const saved = localStorage.getItem('kabo_theme');
    if (saved === 'meadow' || saved === 'sakura' || saved === 'beach' || saved === 'candy') {
      return saved;
    }
    return 'meadow';
  });
  const handleChangeTheme = useCallback((next: GameThemeId) => {
    sound.playPop();
    setTheme(next);
    localStorage.setItem('kabo_theme', next);
  }, []);
  const [toast, setToast] = useState<string | null>(null);
  const [kaboBannerName, setKaboBannerName] = useState<string | null>(null);
  const [activeReactions, setActiveReactions] = useState<Record<string, ReactionEvent>>({});
  const lastPhaseRef = useRef<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const send = useCallback((msg: ClientToServerMessage) => {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }, []);

  useEffect(() => {
    const isMobileDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia('(pointer: coarse)').matches ||
        window.innerWidth <= 900 ||
        /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent));

    if (!isMobileDevice) return;

    let enteredOnce = false;

    const enterFullscreen = () => {
      if (enteredOnce) return;
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
      };
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        enteredOnce = true;
        return;
      }

      const el = document.documentElement as HTMLElement & {
        webkitRequestFullscreen?: () => Promise<void> | void;
      };
      try {
        if (typeof el.requestFullscreen === 'function') {
          enteredOnce = true;
          Promise.resolve(el.requestFullscreen()).catch(() => {
            enteredOnce = false;
          });
        } else if (typeof el.webkitRequestFullscreen === 'function') {
          enteredOnce = true;
          Promise.resolve(el.webkitRequestFullscreen()).catch(() => {
            enteredOnce = false;
          });
        }
      } catch {
        // Ignore browsers that block fullscreen (e.g., restricted webviews)
      }
    };

    document.addEventListener('click', enterFullscreen, { passive: true });
    document.addEventListener('touchend', enterFullscreen, { passive: true });

    return () => {
      document.removeEventListener('click', enterFullscreen);
      document.removeEventListener('touchend', enterFullscreen);
    };
  }, []);

  useEffect(() => {
    let alive = true;
    let reconnectTimer: number | null = null;

    const connect = () => {
      if (!alive) return;
      const ws = new WebSocket(getWsUrl());
      wsRef.current = ws;

      ws.onopen = () => {
        if (!alive) return;
        setConnected(true);
      };

      ws.onmessage = (event) => {
        if (!alive) return;
        let data: ServerToClientMessage;
        try {
          data = JSON.parse(event.data);
        } catch {
          return;
        }

        if (data.type === 'welcome' && data.playerId) {
          setPlayerId(data.playerId);
        } else if (data.type === 'state' && data.state) {
          const prevPhase = lastPhaseRef.current;
          lastPhaseRef.current = data.state.phase;
          if (prevPhase !== 'ended' && data.state.phase === 'ended') {
            sound.playWin();
          }
          setRoom(data.state);
        } else if (data.type === 'error' && data.message) {
          showToast(data.message);
        } else if (data.type === 'kabo_banner' && data.callerName) {
          sound.playKabo();
          setKaboBannerName(data.callerName);
          setTimeout(() => setKaboBannerName(null), 2600);
        } else if (data.type === 'snap_result' && data.message) {
          if (data.snapSuccess) {
            sound.playPower();
          } else {
            sound.playCardFlip();
          }
          showToast(data.message);
        } else if (data.type === 'reaction' && data.reaction) {
          const rx = data.reaction;
          sound.playPop();
          setActiveReactions((prev) => ({ ...prev, [rx.playerId]: rx }));
          setTimeout(() => {
            setActiveReactions((prev) => {
              if (prev[rx.playerId]?.id !== rx.id) return prev;
              const next = { ...prev };
              delete next[rx.playerId];
              return next;
            });
          }, 2200);
        }
      };

      ws.onclose = () => {
        if (!alive) return;
        setConnected(false);
        reconnectTimer = window.setTimeout(connect, 1800);
      };
    };

    connect();

    return () => {
      alive = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      wsRef.current?.close();
    };
  }, [showToast]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sound.muted = next;
  };

  const inGame = Boolean(room && room.phase !== 'lobby' && playerId);

  return (
    <div className="app-root" data-theme={theme}>
      {/* Decorative sunlit anime sky clouds & sparkles */}
      <div className="bg-clouds" aria-hidden="true">
        <div className="cloud cloud-1" />
        <div className="cloud cloud-2" />
        <div className="cloud cloud-3" />
      </div>

      {toast && <div className="toast-pill">{toast}</div>}

      {inGame && room && playerId ? (
        <GameBoard
          room={room}
          playerId={playerId}
          muted={muted}
          onToggleMute={toggleMute}
          theme={theme}
          onChangeTheme={handleChangeTheme}
          onOpenRules={() => {
            sound.playPop();
            setRulesOpen(true);
          }}
          onLeaveRoom={() => {
            sound.playPop();
            send({ type: 'leave_room' });
            setRoom(null);
          }}
          onReadyPeek={() => {
            sound.playCardFlip();
            send({ type: 'ready_peek' });
          }}
          onDrawDeck={() => {
            sound.playCardDraw();
            send({ type: 'draw_deck' });
          }}
          onDrawDiscard={() => {
            sound.playCardDraw();
            send({ type: 'draw_discard' });
          }}
          onSwapWithHand={(cardIndex) => {
            sound.playSwap();
            send({ type: 'swap_with_hand', cardIndex });
          }}
          onDiscardDrawn={() => {
            sound.playCardFlip();
            send({ type: 'discard_drawn' });
          }}
          onTriggerPower={() => {
            sound.playPower();
            send({ type: 'trigger_power' });
          }}
          onPowerPickOwn={(cardIndex) => {
            sound.playCardFlip();
            send({ type: 'power_pick_own', cardIndex });
          }}
          onPowerPickOpp={(targetPlayerId, targetCardIndex) => {
            sound.playSwap();
            send({ type: 'power_pick_opp', targetPlayerId, targetCardIndex });
          }}
          onFinishPeek={() => {
            sound.playPop();
            send({ type: 'finish_peek' });
          }}
          onCallKabo={() => {
            sound.playKabo();
            send({ type: 'call_kabo' });
          }}
          onThrowMatch={(cardIndices) => {
            send({ type: 'throw_match', cardIndices });
          }}
          onThrowWithDrawn={(cardIndices) => {
            send({ type: 'throw_with_drawn', cardIndices });
          }}
          onSendReaction={(emoji) => {
            send({ type: 'send_reaction', emoji });
          }}
          onPlayAgain={() => {
            sound.playCardDraw();
            send({ type: 'play_again' });
          }}
          onBackToLobby={() => {
            sound.playPop();
            send({ type: 'back_to_lobby' });
          }}
          activeReactions={activeReactions}
          kaboBannerName={kaboBannerName}
        />
      ) : (
        <LobbyScreen
          room={room}
          playerId={playerId}
          connected={connected}
          theme={theme}
          onChangeTheme={handleChangeTheme}
          onCreateRoom={(name: string, avatar: AvatarId) => {
            sound.playPop();
            send({ type: 'create_room', name, avatar });
          }}
          onJoinRoom={(name: string, avatar: AvatarId, code: string) => {
            sound.playPop();
            send({ type: 'join_room', name, avatar, code });
          }}
          onAddBot={() => {
            sound.playPop();
            send({ type: 'add_bot' });
          }}
          onRemoveBot={(botId) => {
            sound.playPop();
            send({ type: 'remove_bot', botId });
          }}
          onStartGame={() => {
            sound.playPower();
            send({ type: 'start_game' });
          }}
          onLeaveRoom={() => {
            sound.playPop();
            send({ type: 'leave_room' });
            setRoom(null);
          }}
          onOpenRules={() => {
            sound.playPop();
            setRulesOpen(true);
          }}
        />
      )}

      <RulesModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </div>
  );
}

export default App;
