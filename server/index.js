import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '../dist');
const PORT = Number(process.env.PORT || 3001);

const SUITS = ['hearts', 'diamonds', 'clubs', 'spades'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const RANK_VALUE = {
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

const BOT_PROFILES = [
  { name: 'Mina', avatar: 'neko' },
  { name: 'Kaito', avatar: 'kitsune' },
  { name: 'Sora', avatar: 'shiba' },
  { name: 'Hana', avatar: 'bunny' },
  { name: 'Ren', avatar: 'panda' },
  { name: 'Yuki', avatar: 'tanuki' },
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function getCardPower(rank) {
  if (rank === '7' || rank === '8') return 'peek';
  if (rank === '9' || rank === '10') return 'spy';
  if (rank === 'K') return 'swap_upper';
  if (rank === 'Q') return 'swap_lower';
  return null;
}

function isCardInPowerZone(power, cardIndex, handLength) {
  if (handLength <= 3) return true;
  const cols = handLength > 6 ? 4 : 3;
  if (power === 'swap_upper') return cardIndex < cols;
  return cardIndex >= cols;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createDeck() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({
        id: `${suit}-${rank}-${Math.random().toString(36).slice(2, 8)}`,
        suit,
        rank,
        value: RANK_VALUE[rank],
        power: getCardPower(rank),
      });
    }
  }
  return shuffle(deck);
}

function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function makeRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? makeRoomCode() : code;
}

function cleanName(raw) {
  const s = String(raw || '').trim().slice(0, 14);
  return s || 'Player';
}

const rooms = new Map();
const clientMeta = new WeakMap(); // ws -> { playerId, roomCode }

function addLog(room, text, icon = 'info') {
  room.logs.push({ id: uid('log'), text, icon, at: Date.now() });
  if (room.logs.length > 24) {
    room.logs.shift();
  }
}

function setAnim(room, type, playerId, extra = {}) {
  room.lastAnimation = {
    id: uid('anim'),
    type,
    playerId,
    at: Date.now(),
    ...extra,
  };
}

function buildStateForViewer(room, viewerId) {
  const isRevealed = room.phase === 'revealing' || room.phase === 'ended';
  const isPeekingPhase = room.phase === 'peeking';

  const players = room.players.map((p) => {
    const visibleCards = p.cards.map((card, idx) => {
      if (!card) return null;
      if (isRevealed) return card;
      if (isPeekingPhase && p.id === viewerId && idx >= 3) {
        return card;
      }
      if (
        p.id === viewerId &&
        room.activePower &&
        room.turnSubPhase === 'viewing_peek' &&
        room.currentTurnPlayerId === viewerId &&
        room.activePower.peekedOwnerId === p.id &&
        room.activePower.peekedCardIndex === idx
      ) {
        return card;
      }
      if (
        p.id !== viewerId &&
        room.activePower &&
        room.turnSubPhase === 'viewing_peek' &&
        room.currentTurnPlayerId === viewerId &&
        room.activePower.peekedOwnerId === p.id &&
        room.activePower.peekedCardIndex === idx
      ) {
        return card;
      }
      return null;
    });

    return {
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      isBot: p.isBot,
      isHost: p.id === room.hostId,
      connected: p.isBot ? true : Boolean(p.ws && p.ws.readyState === 1),
      readyPeek: p.readyPeek,
      cardCount: p.cards.filter(Boolean).length,
      cards: visibleCards,
      occupied: p.cards.map((c) => Boolean(c)),
      penaltyFlags: p.cards.map((c) => Boolean(c && c.isPenalty)),
      score: isRevealed ? p.cards.reduce((sum, c) => sum + (c ? c.value : 0), 0) : null,
      totalWins: p.totalWins,
    };
  });

  const isViewerTurn = room.currentTurnPlayerId === viewerId;
  const discardTop = room.discard.length > 0 ? room.discard[room.discard.length - 1] : null;

  return {
    code: room.code,
    phase: room.phase,
    players,
    hostId: room.hostId,
    currentTurnPlayerId: room.currentTurnPlayerId,
    turnSubPhase: room.turnSubPhase,
    deckCount: room.deck.length,
    discardTop,
    discardCount: room.discard.length,
    drawnCard: isViewerTurn ? room.drawnCard : null,
    drawnSource: isViewerTurn ? room.drawnSource : null,
    activeHasDrawn: Boolean(room.drawnCard),
    kaboCallerId: room.kaboCallerId,
    finalTurnsRemaining: room.finalTurnsRemaining,
    activePower: isViewerTurn ? room.activePower : null,
    roundNumber: room.roundNumber,
    result: room.result,
    logs: room.logs.slice(-8),
    lastAnimation: room.lastAnimation,
  };
}

function send(ws, payload) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcastRoom(room) {
  for (const p of room.players) {
    if (!p.isBot && p.ws && p.ws.readyState === 1) {
      send(p.ws, { type: 'state', state: buildStateForViewer(room, p.id) });
    }
  }
}

function broadcastEvent(room, payload) {
  for (const p of room.players) {
    if (!p.isBot && p.ws && p.ws.readyState === 1) {
      send(p.ws, payload);
    }
  }
}

function ensureDeckHasCards(room) {
  if (room.deck.length > 0) return;
  if (room.discard.length <= 1) {
    room.deck = createDeck();
    return;
  }
  const top = room.discard.pop();
  room.deck = shuffle(room.discard);
  room.discard = [top];
  addLog(room, 'Discard pile reshuffled into draw deck!', 'info');
}

function clearBotTimer(room) {
  if (room.botTimer) {
    clearTimeout(room.botTimer);
    room.botTimer = null;
  }
}

function startRound(room) {
  clearBotTimer(room);
  room.deck = createDeck();
  room.discard = [];
  room.phase = 'peeking';
  room.turnSubPhase = 'choose_action';
  room.drawnCard = null;
  room.drawnSource = null;
  room.kaboCallerId = null;
  room.finalTurnsRemaining = 0;
  room.activePower = null;
  room.result = null;
  room.lastAnimation = null;
  room.turnsElapsed = 0;

  for (const p of room.players) {
    p.cards = [];
    for (let i = 0; i < 6; i++) {
      p.cards.push(room.deck.pop());
    }
    p.readyPeek = p.isBot ? false : false;
    p.memory = {};
    if (p.isBot) {
      p.memory[3] = p.cards[3].value;
      p.memory[4] = p.cards[4].value;
      p.memory[5] = p.cards[5].value;
    }
  }

  // Flip top card onto discard pile to start
  room.discard.push(room.deck.pop());

  const starterIdx = room.roundNumber % room.players.length;
  room.currentTurnPlayerId = room.players[starterIdx].id;

  addLog(room, `Round ${room.roundNumber} dealt! Peek at your bottom 3 cards.`, 'info');
  broadcastRoom(room);

  // Bots mark ready after a short playful pause
  setTimeout(() => {
    if (room.phase !== 'peeking') return;
    let changed = false;
    for (const p of room.players) {
      if (p.isBot && !p.readyPeek) {
        p.readyPeek = true;
        changed = true;
      }
    }
    if (changed) {
      checkAllPeekReady(room);
    }
  }, 1100);
}

function checkAllPeekReady(room) {
  if (room.phase !== 'peeking') return;
  const allReady = room.players.every((p) => p.readyPeek);
  if (allReady) {
    room.phase = 'playing';
    room.turnSubPhase = 'choose_action';
    const current = getPlayer(room, room.currentTurnPlayerId);
    addLog(room, `Let's Show! ${current ? current.name : 'First player'} starts.`, 'info');
    broadcastRoom(room);
    maybeScheduleBotTurn(room);
  } else {
    broadcastRoom(room);
  }
}

function getPlayer(room, playerId) {
  return room.players.find((p) => p.id === playerId) || null;
}

function finishRoundAndReveal(room) {
  clearBotTimer(room);
  room.phase = 'ended';
  room.turnSubPhase = 'choose_action';
  room.drawnCard = null;
  room.drawnSource = null;
  room.activePower = null;

  const standings = room.players.map((p) => {
    const liveCards = p.cards.filter(Boolean);
    const score = liveCards.reduce((sum, c) => sum + c.value, 0);
    return {
      playerId: p.id,
      name: p.name,
      avatar: p.avatar,
      score,
      isCaller: p.id === room.kaboCallerId,
      isWinner: false,
      cards: liveCards,
    };
  });

  standings.sort((a, b) => a.score - b.score);
  const lowestScore = standings[0].score;
  const callerStanding = standings.find((s) => s.isCaller);
  const callerTiedOrWon = callerStanding ? callerStanding.score === lowestScore : false;

  const winnerIds = [];
  for (const s of standings) {
    if (callerStanding && !callerTiedOrWon) {
      // Caller lost because someone has strictly lower score; lowest non-callers win
      if (s.score === lowestScore && !s.isCaller) {
        s.isWinner = true;
        winnerIds.push(s.playerId);
      }
    } else if (s.score === lowestScore) {
      s.isWinner = true;
      winnerIds.push(s.playerId);
    }
  }

  for (const wid of winnerIds) {
    const wp = getPlayer(room, wid);
    if (wp) wp.totalWins += 1;
  }

  room.result = {
    callerId: room.kaboCallerId || standings[0].playerId,
    callerWon: callerTiedOrWon,
    winnerIds,
    standings,
  };

  if (callerStanding) {
    if (callerTiedOrWon) {
      addLog(room, `${callerStanding.name}'s KABO succeeded! Lowest score: ${lowestScore}!`, 'win');
    } else {
      addLog(room, `${callerStanding.name}'s KABO failed! Someone beat them with ${lowestScore}!`, 'win');
    }
  }

  broadcastRoom(room);
}

function advanceTurn(room) {
  room.drawnCard = null;
  room.drawnSource = null;
  room.activePower = null;
  room.turnSubPhase = 'choose_action';
  room.turnsElapsed += 1;

  if (room.phase === 'final_round') {
    room.finalTurnsRemaining -= 1;
    if (room.finalTurnsRemaining <= 0) {
      finishRoundAndReveal(room);
      return;
    }
  }

  const idx = room.players.findIndex((p) => p.id === room.currentTurnPlayerId);
  const nextIdx = (idx + 1) % room.players.length;
  room.currentTurnPlayerId = room.players[nextIdx].id;

  broadcastRoom(room);
  maybeScheduleBotTurn(room);
}

function maybeScheduleBotTurn(room) {
  clearBotTimer(room);
  if (room.phase !== 'playing' && room.phase !== 'final_round') return;
  const bot = getPlayer(room, room.currentTurnPlayerId);
  if (!bot || !bot.isBot) return;

  room.botTimer = setTimeout(() => {
    runBotTurn(room, bot);
  }, 1200 + Math.floor(Math.random() * 600));
}

function estimateBotScore(bot) {
  let total = 0;
  for (let i = 0; i < bot.cards.length; i++) {
    if (!bot.cards[i]) continue;
    total += bot.memory[i] !== undefined ? bot.memory[i] : 6.5;
  }
  return total;
}

function findWorstKnownSlot(bot) {
  let worstIdx = -1;
  let worstVal = -99;
  for (let i = 0; i < bot.cards.length; i++) {
    if (!bot.cards[i]) continue;
    const v = bot.memory[i];
    if (v !== undefined && v > worstVal) {
      worstVal = v;
      worstIdx = i;
    }
  }
  return { index: worstIdx, value: worstVal };
}

function shiftMemoryAfterRemovals(memory, removedIndices) {
  const removed = new Set(removedIndices);
  const next = {};
  let writeIdx = 0;
  const maxIdx = Math.max(-1, ...Object.keys(memory).map(Number));
  for (let i = 0; i <= maxIdx; i++) {
    if (removed.has(i)) continue;
    if (memory[i] !== undefined) {
      next[writeIdx] = memory[i];
    }
    writeIdx += 1;
  }
  return next;
}

function runBotTurn(room, bot) {
  if (room.currentTurnPlayerId !== bot.id) return;
  if (room.phase !== 'playing' && room.phase !== 'final_round') return;

  const est = estimateBotScore(bot);

  // Consider calling KABO
  if (
    room.phase === 'playing' &&
    room.turnsElapsed >= room.players.length * 2 &&
    est <= 18
  ) {
    handleCallKabo(room, bot);
    return;
  }

  const knownWorst = findWorstKnownSlot(bot);
  const unknownIdx = bot.cards.findIndex((c, i) => Boolean(c) && bot.memory[i] === undefined);
  const safeUnknownIdx = unknownIdx === -1 ? undefined : unknownIdx;

  // Draw from deck ONLY (players and bots cannot take from the Discard Pile)
  ensureDeckHasCards(room);
  const drawn = room.deck.pop();
  if (!drawn) {
    advanceTurn(room);
    return;
  }

  // Small chance to trigger power card
  if (drawn.power === 'peek' && safeUnknownIdx !== undefined && bot.cards[safeUnknownIdx] && Math.random() < 0.75) {
    room.discard.push(drawn);
    bot.memory[safeUnknownIdx] = bot.cards[safeUnknownIdx].value;
    setAnim(room, 'peek', bot.id, { cardIndex: safeUnknownIdx });
    addLog(room, `${bot.name} discarded ${drawn.rank} to PEEK their own card!`, 'peek');
    advanceTurn(room);
    return;
  }

  if (drawn.power === 'spy' && Math.random() < 0.55) {
    const opps = room.players.filter((p) => p.id !== bot.id && p.cards.some(Boolean));
    if (opps.length > 0) {
      const target = opps[Math.floor(Math.random() * opps.length)];
      const validOpp = target.cards.map((c, i) => (c ? i : -1)).filter((i) => i !== -1);
      if (validOpp.length > 0) {
        const tIdx = validOpp[Math.floor(Math.random() * validOpp.length)];
        room.discard.push(drawn);
        setAnim(room, 'spy', bot.id, { targetPlayerId: target.id, targetCardIndex: tIdx });
        addLog(room, `${bot.name} used ${drawn.rank} to SPY on ${target.name}!`, 'spy');
        advanceTurn(room);
        return;
      }
    }
  }

  if (
    (drawn.power === 'swap_upper' || drawn.power === 'swap_lower') &&
    knownWorst.index !== -1 &&
    knownWorst.value >= 8 &&
    Math.random() < 0.6
  ) {
    const validOwn = bot.cards
      .map((c, i) => (c && isCardInPowerZone(drawn.power, i, bot.cards.length) ? i : -1))
      .filter((i) => i !== -1);
    const opps = room.players.filter((p) => p.id !== bot.id && p.cards.some(Boolean));
    if (opps.length > 0 && validOwn.length > 0) {
      const target = opps[Math.floor(Math.random() * opps.length)];
      const validOpp = target.cards
        .map((c, i) => (c && isCardInPowerZone(drawn.power, i, target.cards.length) ? i : -1))
        .filter((i) => i !== -1);
      if (validOpp.length > 0) {
        const ownIdx = validOwn.includes(knownWorst.index)
          ? knownWorst.index
          : validOwn[Math.floor(Math.random() * validOwn.length)];
        const tIdx = validOpp[Math.floor(Math.random() * validOpp.length)];
        const temp = bot.cards[ownIdx];
        bot.cards[ownIdx] = target.cards[tIdx];
        target.cards[tIdx] = temp;
        delete bot.memory[ownIdx];
        if (target.isBot) delete target.memory[tIdx];
        room.discard.push(drawn);
        setAnim(room, 'power_swap', bot.id, {
          cardIndex: ownIdx,
          targetPlayerId: target.id,
          targetCardIndex: tIdx,
        });
        const zoneLabel = drawn.power === 'swap_upper' ? 'UPPER' : 'LOWER';
        addLog(room, `${bot.name} used ${drawn.rank} (${zoneLabel} SWAP) with ${target.name}!`, 'power_swap');
        advanceTurn(room);
        return;
      }
    }
  }

  // Otherwise swap if lower than worst known (or unknown if drawn <= 5)
  if (knownWorst.index !== -1 && drawn.value < knownWorst.value && bot.cards[knownWorst.index]) {
    const oldCard = bot.cards[knownWorst.index];
    bot.cards[knownWorst.index] = drawn;
    bot.memory[knownWorst.index] = drawn.value;
    room.discard.push(oldCard);
    setAnim(room, 'swap', bot.id, { cardIndex: knownWorst.index });
    addLog(room, `${bot.name} drew a card and swapped slot #${knownWorst.index + 1}.`, 'swap');
  } else if (drawn.value <= 4 && safeUnknownIdx !== undefined && bot.cards[safeUnknownIdx]) {
    const oldCard = bot.cards[safeUnknownIdx];
    bot.cards[safeUnknownIdx] = drawn;
    bot.memory[safeUnknownIdx] = drawn.value;
    room.discard.push(oldCard);
    setAnim(room, 'swap', bot.id, { cardIndex: safeUnknownIdx });
    addLog(room, `${bot.name} drew a card and swapped slot #${safeUnknownIdx + 1}.`, 'swap');
  } else {
    room.discard.push(drawn);
    setAnim(room, 'discard', bot.id);
    addLog(room, `${bot.name} drew and discarded ${drawn.rank}.`, 'discard');
  }

  advanceTurn(room);
}

// (findWorstKnownSlot defined above with null-safe checks)

function handleCallKabo(room, player) {
  if (room.phase !== 'playing') return;
  if (room.turnSubPhase !== 'choose_action') return;
  room.kaboCallerId = player.id;
  room.phase = 'final_round';
  room.finalTurnsRemaining = room.players.length - 1;
  setAnim(room, 'kabo', player.id);
  addLog(room, `${player.name} called KABO! Everyone gets 1 final turn!`, 'kabo');
  broadcastEvent(room, { type: 'kabo_banner', callerName: player.name });

  if (room.finalTurnsRemaining <= 0) {
    finishRoundAndReveal(room);
    return;
  }

  // Advance to next player for final turns
  const idx = room.players.findIndex((p) => p.id === room.currentTurnPlayerId);
  const nextIdx = (idx + 1) % room.players.length;
  room.currentTurnPlayerId = room.players[nextIdx].id;
  broadcastRoom(room);
  maybeScheduleBotTurn(room);
}

function removePlayerFromRoom(room, playerId) {
  const idx = room.players.findIndex((p) => p.id === playerId);
  if (idx === -1) return;
  const [removed] = room.players.splice(idx, 1);

  if (room.players.filter((p) => !p.isBot).length === 0) {
    clearBotTimer(room);
    rooms.delete(room.code);
    return;
  }

  if (room.hostId === playerId) {
    const nextHuman = room.players.find((p) => !p.isBot) || room.players[0];
    room.hostId = nextHuman.id;
  }

  addLog(room, `${removed.name} left the room.`, 'info');

  if (room.phase !== 'lobby' && room.players.length < 2) {
    room.phase = 'lobby';
    room.result = null;
    addLog(room, 'Not enough players. Returned to lobby.', 'info');
  } else if (room.currentTurnPlayerId === playerId) {
    room.currentTurnPlayerId = room.players[idx % room.players.length].id;
    room.turnSubPhase = 'choose_action';
    room.drawnCard = null;
    room.activePower = null;
    maybeScheduleBotTurn(room);
  }

  broadcastRoom(room);
}

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];

  if (urlPath === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size }));
    return;
  }

  if (fs.existsSync(DIST_DIR)) {
    let filePath = path.join(DIST_DIR, urlPath === '/' ? 'index.html' : urlPath);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end('KABO WebSocket server running. Build frontend with npm run build.');
});

const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws) => {
  const playerId = uid('p');
  clientMeta.set(ws, { playerId, roomCode: null });
  send(ws, { type: 'welcome', playerId });

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(String(raw));
    } catch {
      return;
    }

    const meta = clientMeta.get(ws);
    if (!meta) return;

    if (msg.type === 'create_room') {
      if (meta.roomCode && rooms.has(meta.roomCode)) {
        removePlayerFromRoom(rooms.get(meta.roomCode), meta.playerId);
      }
      const code = makeRoomCode();
      const player = {
        id: meta.playerId,
        name: cleanName(msg.name),
        avatar: msg.avatar || 'kitsune',
        isBot: false,
        ws,
        readyPeek: false,
        cards: [],
        memory: {},
        totalWins: 0,
      };
      const room = {
        code,
        phase: 'lobby',
        players: [player],
        hostId: player.id,
        currentTurnPlayerId: null,
        turnSubPhase: 'choose_action',
        deck: [],
        discard: [],
        drawnCard: null,
        drawnSource: null,
        kaboCallerId: null,
        finalTurnsRemaining: 0,
        activePower: null,
        roundNumber: 1,
        result: null,
        logs: [],
        lastAnimation: null,
        turnsElapsed: 0,
        botTimer: null,
      };
      rooms.set(code, room);
      meta.roomCode = code;
      addLog(room, `${player.name} created room ${code}!`, 'join');
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'join_room') {
      const code = String(msg.code || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) {
        send(ws, { type: 'error', message: `Room "${code}" not found!` });
        return;
      }
      if (room.phase !== 'lobby') {
        send(ws, { type: 'error', message: 'Game already in progress in that room!' });
        return;
      }
      if (room.players.length >= 5) {
        send(ws, { type: 'error', message: 'Room is full (max 5 players)!' });
        return;
      }
      if (meta.roomCode && rooms.has(meta.roomCode)) {
        removePlayerFromRoom(rooms.get(meta.roomCode), meta.playerId);
      }
      const player = {
        id: meta.playerId,
        name: cleanName(msg.name),
        avatar: msg.avatar || 'neko',
        isBot: false,
        ws,
        readyPeek: false,
        cards: [],
        memory: {},
        totalWins: 0,
      };
      room.players.push(player);
      meta.roomCode = code;
      addLog(room, `${player.name} joined the party!`, 'join');
      broadcastRoom(room);
      return;
    }

    const room = meta.roomCode ? rooms.get(meta.roomCode) : null;
    if (!room) return;
    const player = getPlayer(room, meta.playerId);
    if (!player) return;

    if (msg.type === 'leave_room') {
      meta.roomCode = null;
      removePlayerFromRoom(room, player.id);
      return;
    }

    if (msg.type === 'add_bot') {
      if (room.hostId !== player.id || room.phase !== 'lobby') return;
      if (room.players.length >= 5) {
        send(ws, { type: 'error', message: 'Room already has 5 players!' });
        return;
      }
      const usedNames = new Set(room.players.map((p) => p.name));
      const profile =
        BOT_PROFILES.find((b) => !usedNames.has(b.name)) ||
        BOT_PROFILES[Math.floor(Math.random() * BOT_PROFILES.length)];
      const bot = {
        id: uid('bot'),
        name: profile.name,
        avatar: profile.avatar,
        isBot: true,
        ws: null,
        readyPeek: false,
        cards: [],
        memory: {},
        totalWins: 0,
      };
      room.players.push(bot);
      addLog(room, `Bot ${bot.name} joined!`, 'join');
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'remove_bot') {
      if (room.hostId !== player.id || room.phase !== 'lobby') return;
      const idx = room.players.findIndex((p) => p.id === msg.botId && p.isBot);
      if (idx !== -1) {
        const [removed] = room.players.splice(idx, 1);
        addLog(room, `Removed ${removed.name}.`, 'info');
        broadcastRoom(room);
      }
      return;
    }

    if (msg.type === 'start_game') {
      if (room.hostId !== player.id || room.phase !== 'lobby') return;
      if (room.players.length < 2) {
        send(ws, { type: 'error', message: 'Need at least 2 players (or add a Bot)!' });
        return;
      }
      room.roundNumber = 1;
      startRound(room);
      return;
    }

    if (msg.type === 'ready_peek') {
      if (room.phase !== 'peeking') return;
      player.readyPeek = true;
      checkAllPeekReady(room);
      return;
    }

    if (msg.type === 'send_reaction') {
      const emoji = String(msg.emoji || '👋').slice(0, 4);
      broadcastEvent(room, {
        type: 'reaction',
        reaction: { id: uid('rx'), playerId: player.id, emoji, at: Date.now() },
      });
      return;
    }

    if (msg.type === 'play_again') {
      if (room.phase !== 'ended') return;
      room.roundNumber += 1;
      startRound(room);
      return;
    }

    if (msg.type === 'back_to_lobby') {
      clearBotTimer(room);
      room.phase = 'lobby';
      room.result = null;
      room.drawnCard = null;
      room.activePower = null;
      room.kaboCallerId = null;
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'throw_match') {
      if (room.phase !== 'playing' && room.phase !== 'final_round') return;
      const discardTop = room.discard.length > 0 ? room.discard[room.discard.length - 1] : null;
      if (!discardTop) {
        send(ws, { type: 'error', message: 'No discard card to match yet!' });
        return;
      }
      const rawIndices = Array.isArray(msg.cardIndices) ? msg.cardIndices : [];
      const uniqueIndices = [...new Set(rawIndices.map(Number))]
        .filter((idx) => Number.isInteger(idx) && idx >= 0 && idx < player.cards.length)
        .sort((a, b) => b - a);

      if (uniqueIndices.length < 1 || uniqueIndices.length > 2) {
        send(ws, { type: 'error', message: 'Select 1 or 2 cards to throw!' });
        return;
      }

      const selectedCards = uniqueIndices.map((idx) => player.cards[idx]);
      const allMatch = selectedCards.every(
        (c) => c && (c.rank === discardTop.rank || c.value === discardTop.value)
      );

      if (allMatch) {
        // Keep exact slot positions intact! Mark thrown slots as null (empty)
        for (const idx of uniqueIndices) {
          const removed = player.cards[idx];
          if (removed) {
            removed.isPenalty = false;
            room.discard.push(removed);
            player.cards[idx] = null;
          }
          if (player.isBot && player.memory) {
            delete player.memory[idx];
          }
        }
        const label =
          uniqueIndices.length === 2
            ? `DOUBLE MATCH! ${player.name} threw 2× ${discardTop.rank}!`
            : `MATCH! ${player.name} threw ${discardTop.rank}!`;
        addLog(room, label, 'discard');
        broadcastEvent(room, {
          type: 'snap_result',
          snapSuccess: true,
          message: label,
        });
        broadcastRoom(room);
        return;
      } else {
        // Wrong throw! Keep ALL existing slot positions intact, add PENALTY card in a new slot
        ensureDeckHasCards(room);
        const penalty = room.deck.pop();
        if (penalty) {
          penalty.isPenalty = true;
          player.cards.push(penalty);
        }
        const label = `Oops! ${player.name} threw wrong card(s) — +1 penalty card!`;
        addLog(room, label, 'info');
        broadcastEvent(room, {
          type: 'snap_result',
          snapSuccess: false,
          message: label,
        });
        broadcastRoom(room);
        return;
      }
    }

    // Turn-gated actions below
    if (room.currentTurnPlayerId !== player.id) return;
    if (room.phase !== 'playing' && room.phase !== 'final_round') return;

    if (msg.type === 'call_kabo') {
      handleCallKabo(room, player);
      return;
    }

    if (msg.type === 'draw_deck') {
      if (room.turnSubPhase !== 'choose_action') return;
      ensureDeckHasCards(room);
      const card = room.deck.pop();
      if (!card) return;
      room.drawnCard = card;
      room.drawnSource = 'deck';
      room.turnSubPhase = 'drawn_choice';
      setAnim(room, 'draw_deck', player.id);
      addLog(room, `${player.name} drew from the deck.`, 'draw');
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'draw_discard') {
      send(ws, { type: 'error', message: 'You can only draw from the Draw Pile!' });
      return;
    }

    if (msg.type === 'throw_with_drawn') {
      if (room.turnSubPhase !== 'drawn_choice' || !room.drawnCard || room.drawnSource !== 'deck') return;
      const rawIndices = Array.isArray(msg.cardIndices) ? msg.cardIndices : [];
      const uniqueIndices = [...new Set(rawIndices.map(Number))]
        .filter((idx) => Number.isInteger(idx) && idx >= 0 && idx < player.cards.length)
        .sort((a, b) => b - a);

      if (uniqueIndices.length < 1 || uniqueIndices.length > 2) {
        send(ws, { type: 'error', message: 'Select 1 or 2 cards matching your drawn card!' });
        return;
      }

      const drawn = room.drawnCard;
      const selectedCards = uniqueIndices.map((idx) => player.cards[idx]);
      const allMatch = selectedCards.every(
        (c) => c && (c.rank === drawn.rank || c.value === drawn.value)
      );

      if (allMatch) {
        // Keep exact slot positions intact! Mark thrown slots as null (empty)
        for (const idx of uniqueIndices) {
          const removed = player.cards[idx];
          if (removed) {
            removed.isPenalty = false;
            room.discard.push(removed);
            player.cards[idx] = null;
          }
          if (player.isBot && player.memory) {
            delete player.memory[idx];
          }
        }
        room.discard.push(drawn);
        const label = `MATCH THROW! ${player.name} threw drawn ${drawn.rank} + ${uniqueIndices.length} card${
          uniqueIndices.length > 1 ? 's' : ''
        } together!`;
        addLog(room, label, 'discard');
        broadcastEvent(room, {
          type: 'snap_result',
          snapSuccess: true,
          message: label,
        });
        advanceTurn(room);
        return;
      } else {
        // Wrong match! Discard drawn card, keep ALL existing slot positions intact, add PENALTY card
        room.discard.push(drawn);
        ensureDeckHasCards(room);
        const penalty = room.deck.pop();
        if (penalty) {
          penalty.isPenalty = true;
          player.cards.push(penalty);
        }
        const label = `Oops! Wrong card(s) for drawn ${drawn.rank} — +1 PENALTY card!`;
        addLog(room, label, 'info');
        broadcastEvent(room, {
          type: 'snap_result',
          snapSuccess: false,
          message: label,
        });
        advanceTurn(room);
        return;
      }
    }

    if (msg.type === 'swap_with_hand') {
      if (room.turnSubPhase !== 'drawn_choice' || !room.drawnCard) return;
      const idx = Number(msg.cardIndex);
      if (!Number.isInteger(idx) || idx < 0 || idx >= player.cards.length) return;
      const oldCard = player.cards[idx];
      if (!oldCard) return;
      oldCard.isPenalty = false;
      player.cards[idx] = room.drawnCard;
      room.discard.push(oldCard);
      setAnim(room, 'swap', player.id, { cardIndex: idx });
      addLog(room, `${player.name} swapped slot #${idx + 1} (discarded ${oldCard.rank}).`, 'swap');
      advanceTurn(room);
      return;
    }

    if (msg.type === 'discard_drawn') {
      if (room.turnSubPhase !== 'drawn_choice' || !room.drawnCard) return;
      if (room.drawnSource !== 'deck') return;
      const discarded = room.drawnCard;
      room.discard.push(discarded);
      setAnim(room, 'discard', player.id);
      addLog(room, `${player.name} discarded ${discarded.rank}.`, 'discard');
      advanceTurn(room);
      return;
    }

    if (msg.type === 'trigger_power') {
      if (room.turnSubPhase !== 'drawn_choice' || !room.drawnCard) return;
      if (room.drawnSource !== 'deck' || !room.drawnCard.power) return;
      const power = room.drawnCard.power;
      room.discard.push(room.drawnCard);
      addLog(
        room,
        `${player.name} discarded ${room.drawnCard.rank} to use ${power.toUpperCase()}!`,
        power === 'peek' ? 'peek' : power === 'spy' ? 'spy' : 'power_swap'
      );
      room.drawnCard = null;
      room.drawnSource = null;

      if (power === 'peek') {
        room.turnSubPhase = 'power_peek';
        room.activePower = { type: 'peek' };
      } else if (power === 'spy') {
        room.turnSubPhase = 'power_spy';
        room.activePower = { type: 'spy' };
      } else {
        room.turnSubPhase = 'power_swap_own';
        room.activePower = { type: power }; // 'swap_upper' or 'swap_lower'
      }
      broadcastRoom(room);
      return;
    }

    if (msg.type === 'power_pick_own') {
      const idx = Number(msg.cardIndex);
      if (!Number.isInteger(idx) || idx < 0 || idx >= player.cards.length) return;
      if (!player.cards[idx]) return;

      if (room.turnSubPhase === 'power_peek') {
        room.turnSubPhase = 'viewing_peek';
        room.activePower = {
          type: 'peek',
          peekedOwnerId: player.id,
          peekedCardIndex: idx,
          peekedCard: player.cards[idx],
        };
        setAnim(room, 'peek', player.id, { cardIndex: idx });
        broadcastRoom(room);
        return;
      }

      if (room.turnSubPhase === 'power_swap_own' && room.activePower) {
        const swapType = room.activePower.type;
        if (
          (swapType === 'swap_upper' || swapType === 'swap_lower') &&
          !isCardInPowerZone(swapType, idx, player.cards.length)
        ) {
          send(ws, {
            type: 'error',
            message:
              swapType === 'swap_upper'
                ? 'King (K) can only swap UPPER row cards!'
                : 'Queen (Q) can only swap LOWER row cards!',
          });
          return;
        }
        room.turnSubPhase = 'power_swap_opp';
        room.activePower = {
          type: swapType,
          selectedOwnIndex: idx,
        };
        broadcastRoom(room);
        return;
      }
    }

    if (msg.type === 'power_pick_opp') {
      const target = getPlayer(room, msg.targetPlayerId);
      const tIdx = Number(msg.targetCardIndex);
      if (!target || target.id === player.id) return;
      if (!Number.isInteger(tIdx) || tIdx < 0 || tIdx >= target.cards.length) return;
      if (!target.cards[tIdx]) return;

      if (room.turnSubPhase === 'power_spy') {
        room.turnSubPhase = 'viewing_peek';
        room.activePower = {
          type: 'spy',
          peekedOwnerId: target.id,
          peekedCardIndex: tIdx,
          peekedCard: target.cards[tIdx],
        };
        setAnim(room, 'spy', player.id, { targetPlayerId: target.id, targetCardIndex: tIdx });
        addLog(room, `${player.name} peeked at ${target.name}'s card #${tIdx + 1}!`, 'spy');
        broadcastRoom(room);
        return;
      }

      if (room.turnSubPhase === 'power_swap_opp' && room.activePower?.selectedOwnIndex !== undefined) {
        const swapType = room.activePower.type;
        if (
          (swapType === 'swap_upper' || swapType === 'swap_lower') &&
          !isCardInPowerZone(swapType, tIdx, target.cards.length)
        ) {
          send(ws, {
            type: 'error',
            message:
              swapType === 'swap_upper'
                ? 'King (K) can only swap with an opponent UPPER row card!'
                : 'Queen (Q) can only swap with an opponent LOWER row card!',
          });
          return;
        }
        const ownIdx = room.activePower.selectedOwnIndex;
        const temp = player.cards[ownIdx];
        player.cards[ownIdx] = target.cards[tIdx];
        target.cards[tIdx] = temp;
        if (target.isBot) delete target.memory[tIdx];
        setAnim(room, 'power_swap', player.id, {
          cardIndex: ownIdx,
          targetPlayerId: target.id,
          targetCardIndex: tIdx,
        });
        const zoneLabel = swapType === 'swap_upper' ? 'UPPER' : 'LOWER';
        addLog(
          room,
          `${player.name} swapped (${zoneLabel}) #${ownIdx + 1} with ${target.name}'s #${tIdx + 1}!`,
          'power_swap'
        );
        advanceTurn(room);
        return;
      }
    }

    if (msg.type === 'finish_peek') {
      if (room.turnSubPhase === 'viewing_peek') {
        advanceTurn(room);
      }
      return;
    }
  });

  ws.on('close', () => {
    const meta = clientMeta.get(ws);
    if (meta && meta.roomCode && rooms.has(meta.roomCode)) {
      removePlayerFromRoom(rooms.get(meta.roomCode), meta.playerId);
    }
  });
});

server.listen(PORT, () => {
  console.log(`KABO server listening on http://localhost:${PORT}`);
});
