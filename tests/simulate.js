'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { io } = require('socket.io-client');

const URL = process.env.URL || 'http://localhost:3100';
const clients = [];

function connectClient(name) {
  return new Promise((resolve, reject) => {
    const socket = io(URL, {
      transports: ['websocket'],
      forceNew: true,
      reconnection: false,
    });
    const client = { name, socket, state: null, errors: [] };
    socket.on('connect', () => resolve(client));
    socket.on('connect_error', reject);
    socket.on('state', (state) => { client.state = state; });
    socket.on('game_error', (message) => client.errors.push(message));
  });
}

function ack(socket, event, payload) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Ack timeout: ${event}`)), 5000);
    socket.emit(event, payload, (response) => {
      clearTimeout(timer);
      resolve(response);
    });
  });
}

function waitFor(check, label, timeout = 6000) {
  return new Promise((resolve, reject) => {
    const startedAt = Date.now();
    const tick = () => {
      let value;
      try {
        value = check();
      } catch (error) {
        clearInterval(timer);
        reject(error);
        return;
      }
      if (value) {
        clearInterval(timer);
        resolve(value);
        return;
      }
      if (Date.now() - startedAt > timeout) {
        clearInterval(timer);
        reject(new Error(`Timeout: ${label}`));
      }
    };
    const timer = setInterval(tick, 40);
    tick();
  });
}

async function main() {
  const host = await connectClient('Ana');
  clients.push(host);
  const created = await ack(host.socket, 'create_room', { name: 'Ana' });
  assert.equal(created.ok, true, 'should create room');
  assert.match(created.code, /^[A-Z0-9]{5}$/);

  const guests = await Promise.all([connectClient('Beto'), connectClient('Carla')]);
  clients.push(...guests);

  for (const guest of guests) {
    const joined = await ack(guest.socket, 'join_room', { name: guest.name, code: created.code });
    assert.equal(joined.ok, true, `should join as ${guest.name}`);
  }

  await waitFor(
    () => clients.every((client) => client.state?.status === 'lobby' && client.state.players.length === 3),
    'all three players in lobby',
  );

  const meInLobby = host.state.players.find((player) => player.id === host.state.yourId);
  assert.equal(meInLobby.isHost, true, 'host should be host');
  assert.equal(host.state.mode, 'online', 'the default game mode should be online');

  const guest = guests[0];
  guest.errors.length = 0;
  guest.socket.emit('set_mode', { mode: 'presencial' });
  await waitFor(() => guest.errors.length > 0, 'only the host should change the game mode');

  host.errors.length = 0;
  host.socket.emit('set_mode', { mode: 'invalido' });
  await waitFor(() => host.errors.length > 0, 'an invalid game mode should be rejected');

  host.socket.emit('set_mode', { mode: 'presencial' });
  await waitFor(
    () => clients.every((client) => client.state.mode === 'presencial'),
    'host changes the mode to presencial',
  );

  host.socket.emit('set_mode', { mode: 'online' });
  await waitFor(
    () => clients.every((client) => client.state.mode === 'online'),
    'host changes the mode back to online',
  );

  host.socket.emit('start_game');
  await waitFor(
    () => clients.every((client) => client.state?.status === 'playing'),
    'game starts',
  );

  host.errors.length = 0;
  host.socket.emit('set_mode', { mode: 'presencial' });
  await waitFor(() => host.errors.length > 0, 'the mode should not change after the game starts');

  const oracle = clients.find((client) => client.state.isOracle);
  assert.ok(oracle, 'there should be an oracle');
  const secretName = oracle.state.secret?.name;
  assert.ok(secretName, 'oracle must see the secret');

  for (const client of clients) {
    if (client === oracle) {
      assert.equal(client.state.secret.name, secretName);
    } else {
      assert.equal(client.state.secret, null, 'secret must stay hidden from guessers');
      assert.equal(client.state.oracleName, oracle.state.players.find((p) => p.id === oracle.state.yourId).name);
    }
    assert.equal(client.state.photo, null, 'photo must stay hidden while the game is running');
  }

  const firstCurrentId = host.state.currentPlayerId;
  const firstGuesser = clients.find((client) => client.state.yourId === firstCurrentId);
  assert.ok(firstGuesser, 'there should be a current player');
  assert.equal(firstGuesser.state.isOracle, false, 'oracle should not be the first guesser');

  const outsider = clients.find((client) => !client.state.isOracle && client !== firstGuesser);
  outsider.errors.length = 0;
  outsider.socket.emit('ask_question', { text: 'Posso perguntar fora da vez?' });
  await waitFor(() => outsider.errors.length > 0, 'server should reject out-of-turn questions');

  firstGuesser.socket.emit('ask_question', { text: 'Ele é brasileiro?' });
  await waitFor(
    () => clients.every((client) => client.state.phase === 'answering' && client.state.pending),
    'question reaches the table',
  );

  oracle.socket.emit('answer_question', { answer: 'sim' });
  await waitFor(
    () => clients.every((client) => client.state.phase === 'guess'),
    'oracle answers',
  );

  assert.ok(
    clients.every((client) => client.state.history.some(
      (entry) => entry.type === 'question' && entry.answer === 'sim',
    )),
    'the answer must be attached to the question entry',
  );

  const wrongGuess = secretName === 'Pelé' ? 'Messi' : 'Pelé';
  firstGuesser.socket.emit('make_guess', { guess: wrongGuess });
  await waitFor(
    () => clients.every(
      (client) => client.state.phase === 'asking' && client.state.currentPlayerId !== firstCurrentId,
    ),
    'turn advances after a wrong guess',
  );

  assert.ok(
    firstGuesser.state.history.some((entry) => entry.type === 'guess' && entry.correct === false),
    'wrong guess should be recorded',
  );

  const secondCurrentId = host.state.currentPlayerId;
  const secondGuesser = clients.find((client) => client.state.yourId === secondCurrentId);
  assert.ok(secondGuesser);
  assert.equal(secondGuesser.state.isOracle, false);

  secondGuesser.socket.emit('ask_question', { text: 'Ele é atacante?' });
  await waitFor(
    () => clients.every((client) => client.state.phase === 'answering'),
    'second question',
  );

  oracle.socket.emit('answer_question', { answer: 'nao' });
  await waitFor(
    () => clients.every((client) => client.state.phase === 'guess'),
    'second answer',
  );

  secondGuesser.socket.emit('make_guess', { guess: secretName });
  await waitFor(
    () => clients.every((client) => client.state.status === 'finished'),
    'game finishes after correct guess',
  );

  for (const client of clients) {
    assert.equal(client.state.winnerId, secondGuesser.state.yourId);
    assert.equal(client.state.secret?.name, secretName, 'secret is revealed at the end');
    assert.ok(
      client.state.history.some((entry) => entry.type === 'guess' && entry.correct === true),
      'correct guess should be recorded',
    );
    if (client.state.photo) {
      assert.match(client.state.photo.url, /^\/photos\/[\w-]+\.(jpg|png|webp)$/);
      assert.ok(client.state.photo.page.startsWith('https://'), 'photo should link to its source page');
      const localFile = path.join(__dirname, '..', 'public', client.state.photo.url);
      assert.ok(fs.existsSync(localFile), `photo file should exist: ${localFile}`);
    }
  }

  host.socket.emit('play_again');
  await waitFor(
    () => clients.every((client) => client.state.status === 'playing' && client.state.round === 1 && !client.state.winnerId),
    'rematch starts',
  );

  const rematchCurrent = clients.find((client) => client.state.isCurrent);
  assert.ok(rematchCurrent, 'rematch should have a current player');

  const notCurrent = clients.find((client) => client !== rematchCurrent);
  notCurrent.errors.length = 0;
  notCurrent.socket.emit('request_hint');
  await waitFor(() => notCurrent.errors.length > 0, 'only the current player can request a hint');

  rematchCurrent.socket.emit('request_hint');
  await waitFor(
    () => clients.every((client) => client.state.hints.length === 1 && client.state.phase === 'guess'),
    'hint revealed to the whole table',
  );

  const revealedHint = clients[0].state.hints[0];
  assert.ok(
    ['País', 'Posição', 'Época', 'Inicial'].includes(revealedHint.label),
    'hint should have a known label',
  );
  assert.ok(revealedHint.value, 'hint should carry a value');
  assert.equal(rematchCurrent.state.usedHint, true, 'requester spends the hint');
  assert.equal(notCurrent.state.usedHint, false, 'other players keep their hint');
  assert.equal(clients[0].state.hintsLeft, 3, 'there should be three hints left');
  assert.ok(
    clients.every((client) => client.state.history.some((entry) => entry.type === 'hint')),
    'hint should be recorded in history',
  );

  const nonHost = clients.find((client) => !client.state.isHost);
  nonHost.errors.length = 0;
  nonHost.socket.emit('give_up');
  await waitFor(() => nonHost.errors.length > 0, 'only the host can give up');

  host.socket.emit('give_up');
  await waitFor(
    () => clients.every((client) => client.state.status === 'finished' && !client.state.winnerId),
    'host gives up and reveals the secret',
  );

  for (const client of clients) {
    assert.equal(client.state.finishedReason, 'give_up', 'finish reason should be give up');
    assert.ok(client.state.secret?.name, 'secret is revealed after giving up');
    assert.ok(
      client.state.history.some((entry) => entry.type === 'system' && entry.tone === 'reveal'),
      'give up should be recorded in the table',
    );
    if (client.state.photo) {
      assert.match(client.state.photo.url, /^\/photos\/[\w-]+\.(jpg|png|webp)$/);
    }
  }

  console.log('✅ Simulação completa: lobby, sorteio, pergunta, respostas, erro, acerto, revanche, dicas e desistência.');
  console.log(`   Sala: ${created.code} | Segredo testado: ${secretName}`);
}

main()
  .then(() => {
    for (const client of clients) client.socket.disconnect();
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌', error.message);
    for (const client of clients) client.socket.disconnect();
    process.exit(1);
  });
