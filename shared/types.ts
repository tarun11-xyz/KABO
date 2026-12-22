export type Suit = 'hearts' | 'diamonds' | 'clubs' | 'spades';
export type Rank =
  | 'A'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | '10'
  | 'J'
  | 'Q'
  | 'K';

export type PowerType = 'peek' | 'spy' | 'swap_upper' | 'swap_lower' | null;

export interface Card {
  id: string;
  suit: Suit;
  rank: Rank;
  value: number;
  power: PowerType;
  isPenalty?: boolean;
}

export type AvatarId =
  | 'kitsune'
  | 'shiba'
  | 'neko'
  | 'bunny'
  | 'panda'
  | 'frog'
  | 'bear'
  | 'tanuki';

export interface PlayerPublic {
  id: string;
  name: string;
  avatar: AvatarId;
  isBot: boolean;
  isHost: boolean;
  connected: boolean;
  readyPeek: boolean;
  cardCount: number;
  cards: (Card | null)[]; // null when face down & not visible to viewer (or empty)
  occupied: boolean[]; // true if slot holds a card, false if thrown/empty
  penaltyFlags?: boolean[]; // true for cards received as a penalty
  score: number | null; // revealed only at round end
  totalWins: number;
}

export type GamePhase =
  | 'lobby'
  | 'peeking'
  | 'playing'
  | 'final_round'
  | 'revealing'
  | 'ended';

export type TurnSubPhase =
  | 'choose_action' // draw deck, draw discard, or call KABO
  | 'drawn_choice' // player drew from deck: swap own, discard, or use power
  | 'power_peek' // pick 1 of own cards to secretly view
  | 'power_spy' // pick 1 opponent card to secretly view
  | 'power_swap_own' // pick 1 of own cards for blind swap
  | 'power_swap_opp' // pick 1 opponent card for blind swap
  | 'viewing_peek'; // temporarily viewing a peeked/spied card before ending turn

export interface ActivePowerPrompt {
  type: 'peek' | 'spy' | 'swap_upper' | 'swap_lower';
  selectedOwnIndex?: number;
  peekedCard?: Card;
  peekedOwnerId?: string;
  peekedCardIndex?: number;
  expiresAt?: number;
}

export interface RoundResult {
  callerId: string;
  callerWon: boolean;
  winnerIds: string[];
  standings: {
    playerId: string;
    name: string;
    avatar: AvatarId;
    score: number;
    isCaller: boolean;
    isWinner: boolean;
    cards: Card[];
  }[];
}

export interface ReactionEvent {
  id: string;
  playerId: string;
  emoji: string;
  at: number;
}

export interface GameLogEntry {
  id: string;
  text: string;
  icon: 'draw' | 'swap' | 'discard' | 'peek' | 'spy' | 'power_swap' | 'kabo' | 'win' | 'join' | 'info';
  at: number;
}

export interface RoomState {
  code: string;
  phase: GamePhase;
  players: PlayerPublic[];
  hostId: string;
  currentTurnPlayerId: string | null;
  turnSubPhase: TurnSubPhase;
  deckCount: number;
  discardTop: Card | null;
  discardCount: number;
  drawnCard: Card | null; // only populated for the active player when drawn from deck
  drawnSource: 'deck' | 'discard' | null;
  activeHasDrawn?: boolean; // true when current turn player holds a hidden drawn card
  kaboCallerId: string | null;
  finalTurnsRemaining: number;
  activePower: ActivePowerPrompt | null;
  roundNumber: number;
  result: RoundResult | null;
  logs: GameLogEntry[];
  lastAnimation: {
    id: string;
    type: 'draw_deck' | 'draw_discard' | 'swap' | 'discard' | 'peek' | 'spy' | 'power_swap' | 'kabo';
    playerId: string;
    targetPlayerId?: string;
    cardIndex?: number;
    targetCardIndex?: number;
    at: number;
  } | null;
}

export interface ClientToServerMessage {
  type:
    | 'create_room'
    | 'join_room'
    | 'leave_room'
    | 'add_bot'
    | 'remove_bot'
    | 'start_game'
    | 'ready_peek'
    | 'draw_deck'
    | 'draw_discard'
    | 'swap_with_hand'
    | 'discard_drawn'
    | 'trigger_power'
    | 'power_pick_own'
    | 'power_pick_opp'
    | 'finish_peek'
    | 'call_kabo'
    | 'throw_match'
    | 'throw_with_drawn'
    | 'send_reaction'
    | 'play_again'
    | 'back_to_lobby';
  name?: string;
  avatar?: AvatarId;
  code?: string;
  botId?: string;
  cardIndex?: number;
  cardIndices?: number[];
  targetPlayerId?: string;
  targetCardIndex?: number;
  emoji?: string;
}

export interface ServerToClientMessage {
  type: 'state' | 'welcome' | 'error' | 'reaction' | 'kabo_banner' | 'toast' | 'snap_result';
  playerId?: string;
  state?: RoomState;
  message?: string;
  reaction?: ReactionEvent;
  callerName?: string;
  snapSuccess?: boolean;
}
