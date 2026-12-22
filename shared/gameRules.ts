import type { AvatarId, Card, PowerType, Rank, Suit } from './types';

export const SUITS: Suit[] = ['hearts', 'diamonds', 'clubs', 'spades'];
export const RANKS: Rank[] = [
  'A',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  'J',
  'Q',
  'K',
];

export const SUIT_SYMBOL: Record<Suit, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

export const SUIT_COLOR: Record<Suit, 'red' | 'dark'> = {
  hearts: 'red',
  diamonds: 'red',
  clubs: 'dark',
  spades: 'dark',
};

export const RANK_VALUE: Record<Rank, number> = {
  A: 1,
  '2': 2,
  '3': 3,
  '4': 4,
  '5': 5,
  '6': 6,
  '7': 7,
  '8': 8,
  '9': 9,
  '10': 10,
  J: -1,
  Q: 12,
  K: 13,
};

export function getCardPower(rank: Rank): PowerType {
  if (rank === '7' || rank === '8') return 'peek';
  if (rank === '9' || rank === '10') return 'spy';
  if (rank === 'K') return 'swap_upper';
  if (rank === 'Q') return 'swap_lower';
  return null;
}

export function isCardInPowerZone(
  power: 'swap_upper' | 'swap_lower',
  cardIndex: number,
  handLength: number
): boolean {
  if (handLength <= 3) return true;
  const cols = handLength > 6 ? 4 : 3;
  if (power === 'swap_upper') return cardIndex < cols;
  return cardIndex >= cols;
}

export function getPowerMeta(power: PowerType) {
  if (power === 'peek') {
    return {
      label: 'PEEK',
      short: 'Peek Own',
      description: 'Secretly look at 1 of your own cards',
      color: '#0ea5e9',
    };
  }
  if (power === 'spy') {
    return {
      label: 'SPY',
      short: 'Spy Rival',
      description: 'Secretly look at 1 opponent card',
      color: '#a855f7',
    };
  }
  if (power === 'swap_upper') {
    return {
      label: 'TOP SWAP',
      short: 'Swap Upper',
      description: 'Swap 1 of your UPPER row cards with an opponent UPPER card',
      color: '#f97316',
    };
  }
  if (power === 'swap_lower') {
    return {
      label: 'LOW SWAP',
      short: 'Swap Lower',
      description: 'Swap 1 of your LOWER row cards with an opponent LOWER card',
      color: '#ec4899',
    };
  }
  return null;
}

export function createDeck(): Card[] {
  const deck: Card[] = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${suit}-${rank}-${Math.random().toString(36).slice(2, 7)}`,
        suit,
        rank,
        value: RANK_VALUE[rank],
        power: getCardPower(rank),
      });
    }
  }
  return shuffle(deck);
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const AVATAR_OPTIONS: {
  id: AvatarId;
  label: string;
  emoji: string;
  image: string;
  bg: string;
  accent: string;
}[] = [
  { id: 'kitsune', label: 'Kitsune', emoji: '🦊', image: '/avatars/kitsune.jpg', bg: '#ffedd5', accent: '#f97316' },
  { id: 'shiba', label: 'Shiba', emoji: '🐶', image: '/avatars/shiba.jpg', bg: '#fef3c7', accent: '#d97706' },
  { id: 'neko', label: 'Neko', emoji: '🐱', image: '/avatars/neko.jpg', bg: '#fce7f3', accent: '#ec4899' },
  { id: 'bunny', label: 'Bunny', emoji: '🐰', image: '/avatars/bunny.jpg', bg: '#ede9fe', accent: '#8b5cf6' },
  { id: 'panda', label: 'Panda', emoji: '🐼', image: '/avatars/panda.jpg', bg: '#e2e8f0', accent: '#475569' },
  { id: 'frog', label: 'Froggy', emoji: '🐸', image: '/avatars/frog.jpg', bg: '#dcfce7', accent: '#16a34a' },
  { id: 'bear', label: 'Honey', emoji: '🐻', image: '/avatars/bear.jpg', bg: '#fde68a', accent: '#b45309' },
  { id: 'tanuki', label: 'Tanuki', emoji: '🦝', image: '/avatars/tanuki.jpg', bg: '#cffafe', accent: '#0891b2' },
];

export const REACTION_EMOJIS = ['👋', '😄', '😮', '🤫', '🔥', '😎'];
