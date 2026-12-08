'use strict';

const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const { Server } = require('socket.io');

const {
  FOOTBALLERS,
  normalize,
  findFootballer,
  isAmbiguousGuess,
  randomFootballer,
} = require('./lib/footballers');
const { getPlayerPhoto, photoCount } = require('./lib/player-photos');

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const MAX_PLAYERS = 100;
const MAX_HISTORY = 400;
const DISCONNECT_GRACE_MS = 3 * 60 * 1000;
const ROOM_TTL_MS = 4 * 60 * 60 * 1000;
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const POOL_NAMES = FOOTBALLERS.map((footballer) => footballer.name);
const GAME_MODES = new Set(['online', 'presencial']);

const app = express();
app.disable('x-powered-by');
app.use(express.static(path.join(__dirname, 'public')));

const rooms = new Map();

app.get('/health', (req, res) => {
  res.json({
    ok: true,
    rooms: rooms.size,
    players: [...rooms.values()].reduce((total, room) => total + room.players.length, 0),
    footballers: FOOTBALLERS.length,
    photos: photoCount,
  });
});

app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const server = http.createServer(app);
const io = new Server(server, {
  maxHttpBufferSize: 100_000,
  pingInterval: 20_000,
  pingTimeout: 20_000,
});

/* ──────────────────────────────────────────────────────────
   Helpers
   ────────────────────────────────────────────────────────── */

function makeRoomCode() {
  let code;
  do {
    code = Array.from({ length: 5 }, () => {
      return CODE_ALPHABET[crypto.randomInt(CODE_ALPHABET.length)];
    }).join('');
  } while (rooms.has(code));
  return code;
}

function normalizeCode(value) {
  return String(value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
}

function cleanName(value) {
  return String(value || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 18);
}

function cleanText(value, maxLength) {
  return String(value || '')
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

function cleanMode(value) {
  return GAME_MODES.has(value) ? value : 'online';
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function addHistory(room, entry) {
  const storedEntry = { id: crypto.randomUUID(), createdAt: Date.now(), ...entry };
  room.history.push(storedEntry);
  if (room.history.length > MAX_HISTORY) {
    room.history.splice(0, room.history.length - MAX_HISTORY);
  }
  return storedEntry;
}

function addSystem(room, text, tone = 'normal') {
  addHistory(room, { type: 'system', tone, text });
}

function currentPlayerId(room) {
  if (room.status !== 'playing') return null;
  return room.order[room.turnIndex] || null;
}

function playerById(room, id) {
  return room.players.find((player) => player.id === id) || null;
}

function nameOf(room, id) {
  const player = playerById(room, id);
  return player ? player.name : 'Jogador';
}

function secretPayload(footballer) {
  if (!footballer) return null;
  return {
    name: footballer.name,
    country: footballer.country,
    position: footballer.position,
    era: footballer.era,
  };
}

function buildHintPlan(footballer) {
  if (!footballer) return [];
  const letters = footballer.name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z]/g, '');
  return [
    { label: 'País', value: footballer.country },
    { label: 'Posição', value: footballer.position },
    { label: 'Época', value: footballer.era },
    {
      label: 'Inicial',
      value: `${(letters[0] || '?').toUpperCase()} — nome com ${letters.length} letras`,
    },
  ];
}

function buildState(room, viewer) {
  const currentId = currentPlayerId(room);
  const oracle = playerById(room, room.oracleId);
  const winner = playerById(room, room.winnerId);
  const revealSecret = room.status === 'finished' && room.secret;
  const canSeeSecret = revealSecret || (viewer.id === room.oracleId && room.status === 'playing');

  return {
    code: room.code,
    status: room.status,
    phase: room.phase,
    round: room.round,
    mode: room.mode || 'online',
    hostId: room.hostId,
    yourId: viewer.id,
    isHost: viewer.id === room.hostId,
    isOracle: viewer.id === room.oracleId,
    isCurrent: viewer.id === currentId,
    currentPlayerId: currentId,
    currentPlayerName: nameOf(room, currentId),
    oracleId: room.oracleId,
    oracleName: oracle ? oracle.name : null,
    winnerId: room.winnerId,
    winnerName: winner ? winner.name : null,
    players: room.players.map((player) => ({
      id: player.id,
      name: player.name,
      connected: player.connected,
      isHost: player.id === room.hostId,
      isOracle: player.id === room.oracleId,
      isCurrent: player.id === currentId,
    })),
    history: room.history,
    pending: room.pending
      ? {
          text: room.pending.text,
          playerId: room.pending.playerId,
          playerName: nameOf(room, room.pending.playerId),
        }
      : null,
    lastAnswer: room.lastAnswer,
    secret: canSeeSecret ? secretPayload(room.secret) : null,
    photo: revealSecret ? getPlayerPhoto(room.secret.id) : null,
    hints: (room.hintsRevealed || []).map((hint) => ({
      label: hint.label,
      value: hint.value,
      byName: hint.byName,
    })),
    hintsTotal: (room.hintPlan || []).length,
    hintsLeft: Math.max(0, (room.hintPlan || []).length - (room.hintsRevealed || []).length),
    usedHint: viewer.usedHint === true,
    canRequestHint: room.status === 'playing'
      && room.phase === 'asking'
      && viewer.id === currentId
      && viewer.usedHint !== true
      && (room.hintsRevealed || []).length < (room.hintPlan || []).length,
    finishedReason: room.finishedReason || null,
    minPlayers: 2,
    maxPlayers: MAX_PLAYERS,
  };
}

function broadcast(room) {
  if (!room || !rooms.has(room.code)) return;
  room.updatedAt = Date.now();
  for (const player of room.players) {
    if (!player.socketId) continue;
    io.to(player.socketId).emit('state', buildState(room, player));
  }
}

function sendError(socket, message) {
  socket.emit('game_error', message);
}

function context(socket) {
  const code = socket.data.roomCode;
  if (!code) return {};
  const room = rooms.get(code);
  if (!room) return {};
  const player = playerById(room, socket.data.playerId);
  return { room, player };
}

function startRound(room) {
  if (room.players.length < 2) {
    return { error: 'São necessários pelo menos 2 jogadores na sala.' };
  }

  const connected = room.players.filter((player) => player.connected);
  if (connected.length < 2) {
    return { error: 'É preciso pelo menos 2 jogadores conectados para começar.' };
  }

  const oracle = pick(connected);
  const order = shuffle(connected.filter((player) => player.id !== oracle.id));
  if (!order.length) {
    return { error: 'É preciso pelo menos 1 acertador além do Guardião.' };
  }

  room.status = 'playing';
  room.oracleId = oracle.id;
  room.secret = randomFootballer();
  room.order = order.map((player) => player.id);
  room.turnIndex = 0;
  room.round = 1;
  room.phase = 'asking';
  room.pending = null;
  room.lastAnswer = null;
  room.winnerId = null;
  room.finishedReason = null;
  room.history = [];
  room.hintsRevealed = [];
  room.hintPlan = buildHintPlan(room.secret);
  for (const player of room.players) player.usedHint = false;

  addSystem(room, `🎲 Sorteio feito: ${oracle.name} é o Guardião do Segredo.`, 'highlight');
  addSystem(
    room,
    `${oracle.name} recebeu um jogador de futebol secreto. Os outros jogadores fazem perguntas de sim ou não.`,
  );
  addSystem(room, `A primeira pergunta é de ${nameOf(room, room.order[0])}.`, 'highlight');

  return { ok: true };
}

function advanceTurn(room) {
  if (!room.order.length) return;
  room.turnIndex = (room.turnIndex + 1) % room.order.length;
  if (room.turnIndex === 0) {
    room.round += 1;
    addSystem(room, `Rodada ${room.round}`, 'round');
  }
}

function resetToLobby(room, message) {
  room.status = 'lobby';
  room.oracleId = null;
  room.secret = null;
  room.order = [];
  room.turnIndex = 0;
  room.round = 0;
  room.phase = null;
  room.pending = null;
  room.lastAnswer = null;
  room.winnerId = null;
  room.finishedReason = null;
  room.hintsRevealed = [];
  room.hintPlan = [];
  for (const player of room.players) player.usedHint = false;
  room.history = [];
  if (message) addSystem(room, message);
}

function removePlayer(room, playerId, reason) {
  const index = room.players.findIndex((player) => player.id === playerId);
  if (index === -1) return;

  const [player] = room.players.splice(index, 1);
  if (player.disconnectTimer) {
    clearTimeout(player.disconnectTimer);
    player.disconnectTimer = null;
  }

  const wasOracle = room.oracleId === playerId;
  const wasPendingAsker = room.pending && room.pending.playerId === playerId;
  const wasGuesser = room.lastAnswer && room.lastAnswer.playerId === playerId;
  const orderIndex = room.order.indexOf(playerId);

  if (orderIndex !== -1) {
    room.order.splice(orderIndex, 1);
    if (orderIndex < room.turnIndex) room.turnIndex -= 1;
    if (room.turnIndex >= room.order.length) room.turnIndex = 0;
  }

  if (room.hostId === playerId) {
    const nextHost = room.players.find((candidate) => candidate.connected) || room.players[0];
    room.hostId = nextHost ? nextHost.id : null;
    if (nextHost) addSystem(room, `${nextHost.name} agora é o anfitrião.`, 'highlight');
  }

  if (!room.players.length) {
    rooms.delete(room.code);
    return;
  }

  if (room.status === 'playing') {
    const connectedCount = room.players.filter((candidate) => candidate.connected).length;
    if (wasOracle) {
      resetToLobby(room, `${player.name} saiu e a partida foi encerrada.`);
    } else if (connectedCount < 2) {
      resetToLobby(room, 'A partida foi encerrada porque não há jogadores conectados suficientes.');
    } else if (wasPendingAsker || wasGuesser) {
      if (wasPendingAsker && room.pending?.entryId) {
        const pendingEntry = room.history.find((entry) => entry.id === room.pending.entryId);
        if (pendingEntry) pendingEntry.canceled = true;
      }
      room.pending = null;
      room.lastAnswer = null;
      room.phase = 'asking';
      addSystem(room, `${player.name} saiu durante a vez. A pergunta foi cancelada.`);
    } else if (!room.order.length) {
      resetToLobby(room, 'A partida foi encerrada porque não há mais acertadores.');
    } else {
      addSystem(room, `${player.name} saiu da partida.`);
    }

    if (room.status === 'playing' && !room.order.includes(room.oracleId)) {
      resetToLobby(room, 'A partida foi encerrada porque o Guardião saiu.');
    }
  } else {
    addSystem(room, `${player.name} saiu da sala.`);
  }
}

/* ──────────────────────────────────────────────────────────
   Socket.IO
   ────────────────────────────────────────────────────────── */

io.on('connection', (socket) => {
  socket.data.roomCode = null;
  socket.data.playerId = null;

  socket.on('create_room', (payload = {}, ack) => {
    try {
      if (socket.data.roomCode) {
        return ack?.({ ok: false, error: 'Você já está em uma sala.' });
      }

      const name = cleanName(payload.name);
      if (name.length < 2) {
        return ack?.({ ok: false, error: 'Escolha um nome com pelo menos 2 letras.' });
      }

      const code = makeRoomCode();
      const player = {
        id: crypto.randomUUID(),
        name,
        socketId: socket.id,
        connected: true,
        disconnectTimer: null,
      };

      const room = {
        code,
        hostId: player.id,
        players: [player],
        status: 'lobby',
        mode: cleanMode(payload.mode),
        oracleId: null,
        secret: null,
        order: [],
        turnIndex: 0,
        round: 0,
        phase: null,
        pending: null,
        lastAnswer: null,
        winnerId: null,
        finishedReason: null,
        hintsRevealed: [],
        hintPlan: [],
        history: [],
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      room.history = [];
      addSystem(room, `Sala criada por ${name}.`, 'highlight');
      rooms.set(code, room);

      socket.join(code);
      socket.data.roomCode = code;
      socket.data.playerId = player.id;

      ack?.({ ok: true, code, playerId: player.id, name });
      socket.emit('pool', { names: POOL_NAMES });
      broadcast(room);
    } catch (error) {
      console.error('[create_room]', error);
      ack?.({ ok: false, error: 'Não foi possível criar a sala.' });
    }
  });

  socket.on('join_room', (payload = {}, ack) => {
    try {
      if (socket.data.roomCode) {
        return ack?.({ ok: false, error: 'Você já está em uma sala.' });
      }

      const code = normalizeCode(payload.code);
      const name = cleanName(payload.name);
      const room = rooms.get(code);

      if (!room) return ack?.({ ok: false, error: 'Sala não encontrada. Confira o código.' });
      if (room.status !== 'lobby') {
        return ack?.({ ok: false, error: 'A partida já começou. Peça para voltarem ao lobby.' });
      }
      if (name.length < 2) {
        return ack?.({ ok: false, error: 'Escolha um nome com pelo menos 2 letras.' });
      }
      if (room.players.length >= MAX_PLAYERS) {
        return ack?.({ ok: false, error: `A sala está cheia (${MAX_PLAYERS} jogadores).` });
      }
      if (room.players.some((player) => normalize(player.name) === normalize(name))) {
        return ack?.({ ok: false, error: 'Já existe alguém com esse nome na sala.' });
      }

      const player = {
        id: crypto.randomUUID(),
        name,
        socketId: socket.id,
        connected: true,
        disconnectTimer: null,
      };

      room.players.push(player);
      addSystem(room, `${name} entrou na sala.`);
      socket.join(code);
      socket.data.roomCode = code;
      socket.data.playerId = player.id;

      ack?.({ ok: true, code, playerId: player.id, name });
      socket.emit('pool', { names: POOL_NAMES });
      broadcast(room);
    } catch (error) {
      console.error('[join_room]', error);
      ack?.({ ok: false, error: 'Não foi possível entrar na sala.' });
    }
  });

  socket.on('rejoin', (payload = {}, ack) => {
    try {
      const code = normalizeCode(payload.code);
      const playerId = String(payload.playerId || '');
      const room = rooms.get(code);

      if (!room) return ack?.({ ok: false, error: 'Sala não encontrada.' });
      const player = playerById(room, playerId);
      if (!player) return ack?.({ ok: false, error: 'Seu lugar não foi encontrado nesta sala.' });

      if (player.disconnectTimer) {
        clearTimeout(player.disconnectTimer);
        player.disconnectTimer = null;
      }

      if (player.socketId && player.socketId !== socket.id) {
        const oldSocket = io.sockets.sockets.get(player.socketId);
        if (oldSocket) oldSocket.disconnect(true);
      }

      player.socketId = socket.id;
      player.connected = true;

      socket.join(code);
      socket.data.roomCode = code;
      socket.data.playerId = player.id;

      if (
        room.status === 'playing'
        && room.oracleId !== player.id
        && !room.order.includes(player.id)
      ) {
        room.order.push(player.id);
        addSystem(room, `${player.name} voltou e entrou na fila da rodada.`);
      } else {
        addSystem(room, `${player.name} está de volta.`);
      }

      ack?.({ ok: true, code, playerId: player.id, name: player.name });
      socket.emit('pool', { names: POOL_NAMES });
      broadcast(room);
    } catch (error) {
      console.error('[rejoin]', error);
      ack?.({ ok: false, error: 'Não foi possível retomar a sala.' });
    }
  });

  socket.on('set_mode', (payload = {}) => {
    const { room, player } = context(socket);
    if (!room || !player) return;
    if (room.hostId !== player.id) return sendError(socket, 'Só o anfitrião pode mudar o modo.');
    if (room.status !== 'lobby') return sendError(socket, 'O modo só pode ser mudado antes do sorteio.');
    if (!GAME_MODES.has(payload.mode)) return sendError(socket, 'Modo de jogo inválido.');
    if ((room.mode || 'online') === payload.mode) return;

    room.mode = payload.mode;
    broadcast(room);
  });

  socket.on('start_game', () => {
    const { room, player } = context(socket);
    if (!room || !player) return;
    if (room.hostId !== player.id) return sendError(socket, 'Só o anfitrião pode iniciar a partida.');
    if (room.status !== 'lobby') return sendError(socket, 'A partida não está no lobby.');

    const result = startRound(room);
    if (result.error) return sendError(socket, result.error);
    broadcast(room);
  });

  socket.on('ask_question', (payload = {}) => {
    const { room, player } = context(socket);
    if (!room || !player) return;
    if (room.status !== 'playing') return;
    if (room.phase !== 'asking') return sendError(socket, 'Aguarde a resposta atual antes de perguntar.');
    if (currentPlayerId(room) !== player.id) return sendError(socket, 'Agora não é a sua vez.');

    let text = cleanText(payload.text, 180);
    if (text.length < 3) return sendError(socket, 'Escreva uma pergunta um pouco maior.');
    if (!text.endsWith('?')) text += '?';

    const entry = addHistory(room, {
      type: 'question',
      playerId: player.id,
      playerName: player.name,
      text,
      answer: null,
      round: room.round,
    });
    room.pending = { entryId: entry.id, playerId: player.id, text };
    room.lastAnswer = null;
    room.phase = 'answering';
    broadcast(room);
  });

  socket.on('answer_question', (payload = {}) => {
    const { room, player } = context(socket);
    if (!room || !player) return;
    if (room.status !== 'playing') return;
    if (room.phase !== 'answering' || !room.pending) {
      return sendError(socket, 'Não há pergunta aguardando resposta.');
    }
    if (room.oracleId !== player.id) return sendError(socket, 'Só o Guardião do Segredo responde.');

    const answer = payload.answer === 'sim' ? 'sim' : payload.answer === 'nao' ? 'nao' : null;
    if (!answer) return sendError(socket, 'Responda apenas com sim ou não.');

    const entry = room.history.find((item) => item.id === room.pending.entryId);
    if (entry) {
      entry.answer = answer;
      entry.answeredAt = Date.now();
    }

    room.lastAnswer = {
      entryId: room.pending.entryId,
      playerId: room.pending.playerId,
      text: room.pending.text,
      answer,
    };
    room.pending = null;
    room.phase = 'guess';
    broadcast(room);
  });

  socket.on('request_hint', () => {
    const { room, player } = context(socket);
    if (!room || !player) return;
    if (room.status !== 'playing') return sendError(socket, 'A partida não está em andamento.');
    if (room.phase !== 'asking') return sendError(socket, 'Peça a dica antes de fazer sua pergunta.');
    if (currentPlayerId(room) !== player.id) return sendError(socket, 'Só o jogador da vez pode pedir dica.');
    if (player.usedHint) return sendError(socket, 'Você já usou sua dica nesta partida.');

    const plan = room.hintPlan || [];
    if (room.hintsRevealed.length >= plan.length) {
      return sendError(socket, 'Todas as dicas desta partida já foram reveladas.');
    }

    const hint = plan[room.hintsRevealed.length];
    room.hintsRevealed.push({ ...hint, byName: player.name });
    player.usedHint = true;

    addHistory(room, {
      type: 'hint',
      playerId: player.id,
      playerName: player.name,
      label: hint.label,
      value: hint.value,
      round: room.round,
    });
    addSystem(room, `💡 ${player.name} pediu uma dica: ${hint.label} — ${hint.value}.`, 'hint');

    room.lastAnswer = null;
    room.pending = null;
    room.phase = 'guess';
    broadcast(room);
  });

  socket.on('give_up', () => {
    const { room, player } = context(socket);
    if (!room || !player) return;
    if (room.status !== 'playing' || !room.secret) {
      return sendError(socket, 'A partida não está em andamento.');
    }
    if (room.hostId !== player.id) return sendError(socket, 'Só o anfitrião pode encerrar a partida.');

    room.status = 'finished';
    room.phase = null;
    room.pending = null;
    room.lastAnswer = null;
    room.winnerId = null;
    room.finishedReason = 'give_up';
    addSystem(
      room,
      `🙈 ${player.name} encerrou a partida: a mesa desistiu. O jogador secreto era ${room.secret.name}.`,
      'reveal',
    );
    broadcast(room);
  });

  socket.on('make_guess', (payload = {}) => {
    const { room, player } = context(socket);
    if (!room || !player) return;
    if (room.status !== 'playing' || room.phase !== 'guess') {
      return sendError(socket, 'Agora não é um momento de adivinhar.');
    }
    if (currentPlayerId(room) !== player.id) return sendError(socket, 'Só quem fez a pergunta pode adivinhar.');

    const guessText = cleanText(payload.guess, 60);
    const found = findFootballer(guessText);
    if (!found) {
      if (isAmbiguousGuess(guessText)) {
        return sendError(socket, 'Há mais de um jogador com esse nome. Use o nome completo.');
      }
      return sendError(socket, 'Esse jogador não está no banco. Confira o nome e tente de novo.');
    }

    const correct = found.id === room.secret.id;
    addHistory(room, {
      type: 'guess',
      playerId: player.id,
      playerName: player.name,
      guess: found.name,
      correct,
      round: room.round,
    });

    if (correct) {
      room.status = 'finished';
      room.phase = null;
      room.pending = null;
      room.lastAnswer = null;
      room.winnerId = player.id;
      room.finishedReason = 'guess';
      addSystem(room, `🏆 ${player.name} acertou! O jogador secreto era ${room.secret.name}.`, 'win');
      broadcast(room);
      return;
    }

    addSystem(room, `${player.name} tentou ${found.name} e errou.`, 'miss');
    room.lastAnswer = null;
    room.phase = 'asking';
    advanceTurn(room);
    if (room.status === 'playing' && room.order.length) {
      addSystem(room, `Vez de ${nameOf(room, currentPlayerId(room))}.`, 'highlight');
    }
    broadcast(room);
  });

  socket.on('pass_turn', () => {
    const { room, player } = context(socket);
    if (!room || !player) return;
    if (room.status !== 'playing' || room.phase !== 'guess') return;
    if (currentPlayerId(room) !== player.id) return sendError(socket, 'Só quem fez a pergunta pode passar a vez.');

    room.lastAnswer = null;
    room.phase = 'asking';
    advanceTurn(room);
    addSystem(room, `${player.name} passou a vez.`);
    if (room.status === 'playing' && room.order.length) {
      addSystem(room, `Vez de ${nameOf(room, currentPlayerId(room))}.`, 'highlight');
    }
    broadcast(room);
  });

  socket.on('play_again', () => {
    const { room, player } = context(socket);
    if (!room || !player) return;
    if (room.hostId !== player.id) return sendError(socket, 'Só o anfitrião pode iniciar outra partida.');
    if (room.status !== 'finished') return sendError(socket, 'A partida atual ainda não terminou.');

    const result = startRound(room);
    if (result.error) return sendError(socket, result.error);
    broadcast(room);
  });

  socket.on('back_to_lobby', () => {
    const { room, player } = context(socket);
    if (!room || !player) return;
    if (room.hostId !== player.id) return sendError(socket, 'Só o anfitrião pode voltar ao lobby.');
    if (room.status === 'lobby') return;

    resetToLobby(room, 'O anfitrião levou todos de volta ao lobby.');
    broadcast(room);
  });

  socket.on('leave_room', () => {
    const { room, player } = context(socket);
    if (room && player) {
      removePlayer(room, player.id, 'saiu');
      if (rooms.has(room.code)) broadcast(room);
    }
    const code = socket.data.roomCode;
    if (code) socket.leave(code);
    socket.data.roomCode = null;
    socket.data.playerId = null;
  });

  socket.on('disconnect', () => {
    const { room, player } = context(socket);
    if (!room || !player) return;
    if (player.socketId !== socket.id) return;

    player.connected = false;
    player.socketId = null;
    broadcast(room);

    player.disconnectTimer = setTimeout(() => {
      const activeRoom = rooms.get(room.code);
      if (!activeRoom) return;
      const activePlayer = playerById(activeRoom, player.id);
      if (!activePlayer || activePlayer.connected) return;
      removePlayer(activeRoom, activePlayer.id, 'desconectou');
      broadcast(activeRoom);
    }, DISCONNECT_GRACE_MS);
    player.disconnectTimer.unref?.();
  });
});

/* ──────────────────────────────────────────────────────────
   Limpeza de salas antigas
   ────────────────────────────────────────────────────────── */

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    const hasConnected = room.players.some((player) => player.connected);
    if (!hasConnected && now - room.updatedAt > ROOM_TTL_MS) {
      rooms.delete(code);
    }
  }
}, 10 * 60 * 1000);
cleanupTimer.unref?.();

/* ──────────────────────────────────────────────────────────
   Start
   ────────────────────────────────────────────────────────── */

function localAddresses() {
  const addresses = [];
  for (const entries of Object.values(os.networkInterfaces())) {
    for (const entry of entries || []) {
      if (entry.family === 'IPv4' && !entry.internal) addresses.push(entry.address);
    }
  }
  return addresses;
}

server.listen(PORT, HOST, () => {
  console.log('');
  console.log('  ACERTADORES');
  console.log(`  Local:  http://localhost:${PORT}`);
  for (const address of localAddresses()) {
    console.log(`  Rede:   http://${address}:${PORT}`);
  }
  console.log('');
  console.log(`  ${FOOTBALLERS.length} jogadores no banco de sorteio.`);
  console.log(`  ${photoCount} fotos disponíveis para a revelação.`);
  console.log('');
});

module.exports = { app, server, io, rooms };
