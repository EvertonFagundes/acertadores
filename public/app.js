'use strict';

(() => {
  const socket = io();

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const SESSION_KEY = 'acertadores:session';
  const NAME_KEY = 'acertadores:name';
  const SOUND_KEY = 'acertadores:sound';

  const screenIds = ['home', 'lobby', 'game'];

  let game = null;
  let previous = null;
  let poolNames = [];
  let actionSignature = '';
  let soundOn = localStorage.getItem(SOUND_KEY) !== 'off';
  let audioCtx = null;
  let disconnectToastShown = false;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ── Utilidades ─────────────────────────────────────────── */

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[char]));

  const normalizeText = (value) => String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

  function initials(name) {
    return String(name || '?')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0] || '')
      .join('')
      .toUpperCase();
  }

  function nameHue(name) {
    let hash = 0;
    for (let index = 0; index < String(name).length; index += 1) {
      hash = (hash * 31 + String(name).charCodeAt(index)) % 360;
    }
    return (hash + 40) % 360;
  }

  function avatarHtml(name, small = false) {
    return `<span class="${small ? 'avatar-xs' : 'avatar'}" style="--hue:${nameHue(name)}">${esc(initials(name))}</span>`;
  }

  function inviteLink(code) {
    const url = new URL(location.href);
    url.hash = '';
    url.search = '';
    url.searchParams.set('sala', code);
    return url.toString();
  }

  function setRoomInUrl(code) {
    const url = new URL(location.href);
    if (url.searchParams.get('sala') === code) return;
    url.searchParams.set('sala', code);
    history.replaceState({}, '', url.toString());
  }

  function clearRoomFromUrl() {
    const url = new URL(location.href);
    if (!url.searchParams.has('sala')) return;
    url.searchParams.delete('sala');
    history.replaceState({}, '', url.toString());
  }

  /* ── Sessão ─────────────────────────────────────────────── */

  // A sessão fica em sessionStorage: sobrevive ao refresh da aba, mas permite
  // que outra aba do mesmo navegador entre como um jogador diferente.
  function getSession() {
    try {
      return JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
    } catch {
      return null;
    }
  }

  function saveSession(session) {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      /* armazenamento indisponível */
    }
  }

  function clearSession() {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* armazenamento indisponível */
    }
  }

  /* ── Telas, toasts e modal ──────────────────────────────── */

  function showScreen(name) {
    for (const id of screenIds) {
      const element = $(`#screen-${id}`);
      if (element) element.hidden = id !== name;
    }
    document.body.dataset.screen = name;
  }

  function toast(message, tone = 'info') {
    if (!message) return;
    const stack = $('#toast-stack');
    const element = document.createElement('div');
    element.className = `toast ${tone}`;
    element.textContent = message;
    stack.append(element);
    window.setTimeout(() => {
      element.classList.add('leaving');
      window.setTimeout(() => element.remove(), 240);
    }, 4400);
  }

  let modalOpen = false;

  function openModal(title, content) {
    const modal = $('#modal');
    $('#modal-title').textContent = title;
    const body = $('#modal-body');
    body.replaceChildren();
    if (content instanceof Node) body.append(content);
    else if (typeof content === 'string') body.innerHTML = content;
    modal.hidden = false;
    modalOpen = true;
    document.body.style.overflow = 'hidden';
    const focusable = $('button, input', $('#modal-body')) || $('.modal-close');
    window.setTimeout(() => focusable?.focus({ preventScroll: true }), 60);
  }

  function closeModal() {
    if (!modalOpen) return;
    $('#modal').hidden = true;
    modalOpen = false;
    document.body.style.overflow = '';
  }

  function openRules() {
    const template = $('#rules-template');
    openModal('Como jogar', template.content.cloneNode(true));
  }

  function openPool() {
    if (!poolNames.length) {
      toast('O banco de jogadores ainda está carregando…', 'info');
      return;
    }

    const wrap = document.createElement('div');
    const meta = document.createElement('p');
    meta.className = 'pool-meta';
    meta.textContent = `${poolNames.length} jogadores no banco de sorteio. Use os nomes para perguntar e adivinhar.`;

    const search = document.createElement('input');
    search.type = 'text';
    search.placeholder = 'Buscar jogador…';
    search.className = 'pool-search';
    search.setAttribute('aria-label', 'Buscar jogador');

    const grid = document.createElement('div');
    grid.className = 'pool-grid';

    const renderList = (term) => {
      const normalized = normalizeText(term);
      const filtered = poolNames.filter((name) => normalizeText(name).includes(normalized));
      grid.innerHTML = filtered.length
        ? filtered.map((name) => `<div class="pool-item">${esc(name)}</div>`).join('')
        : '<p class="muted small">Nenhum jogador encontrado.</p>';
    };

    search.addEventListener('input', () => renderList(search.value));
    renderList('');

    wrap.append(meta, search, grid);
    openModal('Banco de jogadores', wrap);
    window.setTimeout(() => search.focus({ preventScroll: true }), 80);
  }

  /* ── Áudio ──────────────────────────────────────────────── */

  function ensureAudio() {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        try {
          audioCtx = new AudioCtx();
        } catch {
          audioCtx = null;
        }
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
  }

  document.addEventListener('pointerdown', ensureAudio, { once: true });

  function note(frequency, start, duration, gainValue = 0.028, type = 'sine') {
    if (!audioCtx) return;
    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audioCtx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function sfx(kind) {
    if (!soundOn) return;
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime + 0.01;

    switch (kind) {
      case 'turn':
        note(660, now, 0.12, 0.025);
        note(880, now + 0.1, 0.16, 0.022);
        break;
      case 'ask':
        note(520, now, 0.1, 0.03);
        note(660, now + 0.1, 0.13, 0.025);
        break;
      case 'answer':
        note(440, now, 0.12, 0.022);
        break;
      case 'win':
        note(523.25, now, 0.15, 0.035);
        note(659.25, now + 0.13, 0.15, 0.033);
        note(783.99, now + 0.26, 0.17, 0.03);
        note(1046.5, now + 0.41, 0.35, 0.03);
        break;
      default:
        break;
    }
  }

  function updateSoundButton() {
    const button = $('#sound-toggle');
    if (!button) return;
    button.textContent = soundOn ? '🔊' : '🔇';
    button.setAttribute('aria-pressed', String(soundOn));
    button.title = soundOn ? 'Desligar som' : 'Ligar som';
  }

  /* ── Confete ────────────────────────────────────────────── */

  const confettiCanvas = $('#confetti');
  const confettiCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
  let confettiPieces = [];
  let confettiFrame = null;

  function sizeConfetti() {
    if (!confettiCtx) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    confettiCanvas.width = window.innerWidth * ratio;
    confettiCanvas.height = window.innerHeight * ratio;
    confettiCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  window.addEventListener('resize', sizeConfetti);
  sizeConfetti();

  function burstConfetti() {
    if (reducedMotion || !confettiCtx) return;
    sizeConfetti();
    const colors = ['#b8ff4a', '#ffd460', '#ffffff', '#8bdcff', '#ff9b9b', '#79e83e'];
    for (let index = 0; index < 150; index += 1) {
      confettiPieces.push({
        x: Math.random() * window.innerWidth,
        y: -20 - Math.random() * window.innerHeight * 0.35,
        vx: (Math.random() - 0.5) * 3.4,
        vy: 2.2 + Math.random() * 4,
        width: 5 + Math.random() * 7,
        height: 8 + Math.random() * 10,
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.22,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 0,
        maxLife: 200 + Math.random() * 120,
      });
    }
    if (!confettiFrame) confettiFrame = requestAnimationFrame(tickConfetti);
  }

  function stopConfetti() {
    confettiPieces = [];
    if (confettiFrame) {
      cancelAnimationFrame(confettiFrame);
      confettiFrame = null;
    }
    confettiCtx?.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }

  function tickConfetti() {
    confettiFrame = null;
    if (!confettiCtx) return;
    confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    confettiPieces = confettiPieces.filter((piece) => {
      piece.life += 1;
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.vy += 0.045;
      piece.rotation += piece.spin;
      const alpha = Math.max(0, 1 - piece.life / piece.maxLife);

      if (piece.y > window.innerHeight + 40 || alpha <= 0) return false;

      confettiCtx.save();
      confettiCtx.globalAlpha = alpha;
      confettiCtx.translate(piece.x, piece.y);
      confettiCtx.rotate(piece.rotation);
      confettiCtx.fillStyle = piece.color;
      confettiCtx.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
      confettiCtx.restore();
      return true;
    });

    if (confettiPieces.length) {
      confettiFrame = requestAnimationFrame(tickConfetti);
    } else {
      confettiCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }

  /* ── Render: jogadores ──────────────────────────────────── */

  function playerRowHtml(player, state, inGame) {
    const classes = ['player-row'];
    if (player.isCurrent && inGame) classes.push('is-current');
    if (player.isOracle && inGame) classes.push('is-oracle');
    if (!player.connected) classes.push('offline');

    const tags = [];
    if (player.id === state.yourId) tags.push('<span class="badge badge-you">você</span>');
    if (player.isHost) tags.push('<span class="badge badge-host">♛ anfitrião</span>');
    if (inGame && player.isOracle) tags.push('<span class="badge badge-oracle">🕵️ guardião</span>');
    if (inGame && player.isCurrent) tags.push('<span class="badge badge-current">na vez</span>');
    if (!player.connected) tags.push('<span class="badge badge-offline">offline</span>');

    return `
      <li class="${classes.join(' ')}">
        ${avatarHtml(player.name)}
        <span class="player-main">
          <span class="player-name">${esc(player.name)}</span>
          <span class="player-tags">${tags.join('')}</span>
        </span>
        ${inGame && player.isCurrent ? '<span class="turn-dot" title="É a vez"></span>' : ''}
      </li>
    `;
  }

  function renderPlayers(container, state, inGame) {
    container.innerHTML = state.players.map((player) => playerRowHtml(player, state, inGame)).join('');
  }

  /* ── Render: lobby ──────────────────────────────────────── */

  function renderLobby(state) {
    $('#room-code-big').textContent = state.code;
    $('#invite-link').value = inviteLink(state.code);
    $('#lobby-count').textContent = `${state.players.length}/${state.maxPlayers}`;
    renderPlayers($('#lobby-player-list'), state, false);

    const connected = state.players.filter((player) => player.connected).length;
    const isHost = state.yourId === state.hostId;
    const mode = state.mode || 'online';

    $('#lobby-mode-badge').textContent = mode === 'presencial' ? '🏟️ Presencial' : '🌐 Online';
    $('#lobby-mode-badge').className = `mode-badge ${mode}`;
    $('#lobby-mode-hint').textContent = mode === 'presencial'
      ? 'Todos na mesma mesa: o Guardião vê o segredo no celular e responde no app. As perguntas podem ser faladas e registradas aqui.'
      : 'Cada jogador entra pelo próprio celular, de onde estiver. As perguntas são digitadas no jogo.';

    $('#mode-options').hidden = !isHost;
    $$('#mode-options [data-mode]').forEach((option) => {
      const active = option.dataset.mode === mode;
      option.classList.toggle('active', active);
      option.disabled = active;
      option.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    $('#start-game').hidden = !isHost;
    $('#start-game').disabled = connected < 2;
    $('#start-hint').hidden = !isHost;
    $('#start-hint').textContent = connected < 2
      ? 'Aguardando pelo menos 2 jogadores conectados…'
      : `Tudo pronto: ${connected} jogadores conectados.`;
    $('#lobby-wait').hidden = isHost;
    $('#lobby-count-hint').textContent = connected < 2
      ? 'Mínimo de 2 jogadores para começar.'
      : `${connected} jogadores conectados. O sorteio pode começar.`;
  }

  /* ── Render: jogo ───────────────────────────────────────── */

  function renderRoleBanner(state) {
    const element = $('#role-banner');
    if (state.status === 'finished') {
      element.hidden = true;
      element.innerHTML = '';
      return;
    }

    element.hidden = false;

    if (state.isOracle) {
      element.className = 'role-banner oracle';
      element.innerHTML = '<span class="role-icon">🕵️</span><span>Você é o <strong>Guardião do Segredo</strong>. Responda só com sim ou não.</span>';
    } else {
      element.className = 'role-banner guesser';
      element.innerHTML = `<span class="role-icon">🎯</span><span>Você é <strong>Acertador</strong>. O Guardião é <strong>${esc(state.oracleName || '…')}</strong>.</span>`;
    }
  }

  function renderSecret(state) {
    const element = $('#secret-card');
    const secret = state.secret;

    if (!secret) {
      element.hidden = true;
      element.innerHTML = '';
      return;
    }

    element.hidden = false;
    if (state.status === 'finished') {
      const photo = state.photo;
      element.className = 'secret-card reveal';
      element.innerHTML = `
        <div class="secret-top">
          <span class="secret-label">Resposta revelada</span>
          <span class="secret-private">fim de jogo</span>
        </div>
        <div class="reveal-body">
          <figure class="reveal-photo">
            <span class="reveal-photo-fallback" aria-hidden="true">${esc(initials(secret.name))}</span>
            ${photo
              ? `<img src="${esc(photo.url)}" alt="Foto de ${esc(secret.name)}" loading="eager" decoding="async" onerror="this.style.display='none'">`
              : ''}
          </figure>
          <div class="reveal-text">
            <h3>${esc(secret.name)}</h3>
            <div class="secret-tags">
              <span>${esc(secret.country)}</span>
              <span>${esc(secret.position)}</span>
              <span>${esc(secret.era)}</span>
            </div>
            <p class="secret-note">Era esse o jogador secreto. Bom jogo!</p>
            ${photo
              ? `<a class="photo-credit" href="${esc(photo.page)}" target="_blank" rel="noopener noreferrer">Foto: Wikipédia</a>`
              : ''}
          </div>
        </div>
      `;
      return;
    }

    element.className = 'secret-card';
    element.innerHTML = `
      <div class="secret-top">
        <span class="secret-label">Jogador secreto</span>
        <span class="secret-private">🔒 só você vê</span>
      </div>
      <h3>${esc(secret.name)}</h3>
      <div class="secret-tags">
        <span>${esc(secret.country)}</span>
        <span>${esc(secret.position)}</span>
        <span>${esc(secret.era)}</span>
      </div>
      <p class="secret-note">Responda com sinceridade, apenas sim ou não.</p>
    `;
  }

  function renderTurnBanner(state) {
    const element = $('#turn-banner');

    if (state.status === 'finished') {
      element.hidden = true;
      element.innerHTML = '';
      return;
    }

    if (state.status !== 'playing') {
      element.hidden = true;
      return;
    }

    element.hidden = false;
    const presencial = state.mode === 'presencial';
    const current = state.currentPlayerName || '…';
    const oracle = state.oracleName || '…';
    let kicker = '';
    let title = '';
    let subtitle = '';

    if (state.phase === 'asking') {
      if (state.isCurrent) {
        kicker = 'Sua vez';
        title = presencial ? 'Pergunte em voz alta' : 'Faça uma pergunta de sim ou não';
        subtitle = presencial
          ? 'Registre a pergunta aqui para a mesa acompanhar.'
          : 'Uma pergunta por vez. O Guardião responde apenas sim ou não.';
      } else if (state.isOracle) {
        kicker = 'Aguardando';
        title = presencial ? `${current} vai registrar a pergunta` : `${current} vai perguntar`;
        subtitle = presencial
          ? 'Responda no app quando a pergunta aparecer.'
          : 'Fique pronto para responder só com sim ou não.';
      } else {
        kicker = `Vez de ${current}`;
        title = 'Pensando na pergunta…';
        subtitle = 'Aproveite para planejar a sua pergunta.';
      }
    } else if (state.phase === 'answering') {
      if (state.isOracle) {
        kicker = 'Responda agora';
        title = 'Sim ou não?';
        subtitle = `Pergunta de ${state.pending?.playerName || current}.`;
      } else if (state.isCurrent) {
        kicker = 'Pergunta enviada';
        title = `Aguardando ${oracle} responder…`;
        subtitle = 'A resposta aparece na mesa.';
      } else {
        kicker = `Vez de ${current}`;
        title = `${oracle} está respondendo…`;
        subtitle = 'A mesa toda acompanha.';
      }
    } else if (state.phase === 'guess') {
      if (state.isCurrent) {
        kicker = 'Sua chance';
        title = presencial ? 'Palpite em voz alta' : 'Adivinhe o jogador secreto…';
        subtitle = state.lastAnswer
          ? (presencial ? 'Fale o nome e registre aqui — ou passe a vez.' : 'Use a resposta para tentar acertar ou passe a vez.')
          : (presencial ? 'A dica está na mesa: arrisque em voz alta ou passe a vez.' : 'A dica está na mesa: tente adivinhar ou passe a vez.');
      } else {
        kicker = `Vez de ${current}`;
        title = `${current} está decidindo…`;
        subtitle = 'Adivinhar ou passar?';
      }
    }

    element.className = 'turn-banner';
    element.innerHTML = `
      <span class="turn-kicker">${esc(kicker)}</span>
      <h2>${esc(title)}</h2>
      <p>${esc(subtitle)}</p>
    `;
  }

  function renderHints(state) {
    const card = $('#hint-card');

    if (state.status !== 'playing') {
      card.hidden = true;
      return;
    }

    card.hidden = false;
    const hints = state.hints || [];
    const total = state.hintsTotal || 0;
    $('#hint-count').textContent = `${hints.length}/${total}`;

    $('#hint-list').innerHTML = hints.length
      ? hints.map((hint) => `
          <li class="hint-item">
            <strong>${esc(hint.label)}</strong>
            <span>${esc(hint.value)}</span>
          </li>
        `).join('')
      : '<li class="hint-empty">Nenhuma dica revelada ainda. Peça a sua na sua vez.</li>';

    const button = $('#hint-btn');
    const note = $('#hint-note');
    const canAsk = Boolean(state.canRequestHint);
    const waitingTurn = state.isCurrent && state.phase === 'asking';

    button.hidden = total === 0 || (state.hintsLeft || 0) <= 0 || state.usedHint === true;
    button.disabled = !canAsk;

    if (!total) {
      note.textContent = '';
    } else if ((state.hintsLeft || 0) <= 0) {
      note.textContent = 'Todas as dicas desta partida já foram reveladas.';
    } else if (state.usedHint) {
      note.textContent = 'Você já usou sua dica nesta partida.';
    } else if (canAsk) {
      note.textContent = 'Troque sua pergunta por uma dica sobre o jogador secreto.';
    } else if (waitingTurn) {
      note.textContent = 'Aguarde: a dica é pedida antes da pergunta.';
    } else if (state.phase === 'guess') {
      note.textContent = 'Nesta rodada a etapa de pergunta já passou.';
    } else {
      note.textContent = 'Peça dica na sua vez, antes de fazer a pergunta.';
    }
  }

  function answerChipHtml(answer) {
    if (answer === 'sim') return '<span class="answer-chip sim">✓ sim</span>';
    if (answer === 'nao') return '<span class="answer-chip nao">✕ não</span>';
    return '<span class="answer-chip waiting">aguardando</span>';
  }

  function historyEntryHtml(entry, state) {
    if (entry.type === 'system') {
      return `<div class="entry entry-system tone-${esc(entry.tone || 'normal')}">${esc(entry.text)}</div>`;
    }

    if (entry.type === 'question') {
      const mine = entry.playerId === state.yourId ? 'mine' : '';
      const waiting = entry.answer
        ? answerChipHtml(entry.answer)
        : entry.canceled
          ? '<span class="answer-chip nao">cancelada</span>'
          : (state.status === 'playing' ? answerChipHtml(null) : '');
      return `
        <div class="entry entry-bubble ${mine}">
          <div class="entry-meta">
            ${avatarHtml(entry.playerName, true)}
            <span class="entry-name">${esc(entry.playerName)}</span>
            <span class="entry-round">R${esc(entry.round || 1)}</span>
            ${waiting ? `<span class="entry-answer">${waiting}</span>` : ''}
          </div>
          <p class="entry-question">${esc(entry.text)}</p>
        </div>
      `;
    }

    if (entry.type === 'hint') {
      return `
        <div class="entry entry-hint">
          <div class="entry-meta">
            ${avatarHtml(entry.playerName, true)}
            <span class="entry-name">${esc(entry.playerName)}</span>
            <span class="entry-round">R${esc(entry.round || 1)}</span>
            <span>pediu uma dica</span>
          </div>
          <p class="hint-line"><strong>${esc(entry.label)}</strong>${esc(entry.value)}</p>
        </div>
      `;
    }

    if (entry.type === 'guess') {
      return `
        <div class="entry entry-bubble entry-guess ${entry.correct ? 'correct' : 'wrong'}">
          <div class="entry-meta">
            ${avatarHtml(entry.playerName, true)}
            <span class="entry-name">${esc(entry.playerName)}</span>
            <span class="entry-round">R${esc(entry.round || 1)}</span>
            <span class="guess-text">chutou <strong>${esc(entry.guess)}</strong></span>
          </div>
          <span class="guess-result">${entry.correct ? '✓ acertou' : '✕ errou'}</span>
        </div>
      `;
    }

    return '';
  }

  function renderHistory(state) {
    const container = $('#history');
    const wasNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 90;
    const entries = state.history || [];
    container.innerHTML = entries.length
      ? entries.map((entry) => historyEntryHtml(entry, state)).join('')
      : '<p class="entry entry-system">A partida está prestes a começar…</p>';

    if (wasNearBottom || entries.length <= 3) {
      container.scrollTop = container.scrollHeight;
    }
  }

  const quickQuestions = [
    'É brasileiro(a)?',
    'É goleiro(a)?',
    'Já ganhou a Copa do Mundo?',
    'Ainda está em atividade?',
    'Jogou em um clube europeu?',
    'É atacante?',
  ];

  function actionHtml(state) {
    const presencial = state.mode === 'presencial';

    if (state.status === 'finished') {
      const gaveUp = !state.winnerId;
      const winner = state.winnerName || 'Alguém';
      const isWinner = !gaveUp && state.winnerId === state.yourId;
      return `
        <div class="action-card finished-card">
          <div class="trophy" aria-hidden="true">${gaveUp ? '🙈' : '🏆'}</div>
          <h3>${gaveUp ? 'Ninguém acertou…' : `${esc(winner)} acertou!`}</h3>
          <p>${gaveUp
            ? `A mesa desistiu. O jogador secreto era <strong>${esc(state.secret?.name || '…')}</strong>.`
            : (isWinner ? 'Mandou muito bem!' : 'Fica para a próxima.')}</p>
          ${state.isHost
            ? `<div class="finished-actions">
                <button class="btn btn-primary" type="button" data-action="play-again">Nova partida</button>
                <button class="btn btn-soft" type="button" data-action="lobby">Voltar ao lobby</button>
              </div>`
            : '<div class="finished-actions"><span class="muted small">Aguardando o anfitrião iniciar outra partida…</span></div>'}
        </div>
      `;
    }

    if (state.status !== 'playing') return '';

    if (state.phase === 'asking') {
      if (state.isCurrent) {
        return `
          <div class="action-card turn-mine">
            <h3>Sua pergunta</h3>
            <p class="action-sub">${presencial
              ? 'Perguntem em voz alta. Registre a pergunta aqui para a mesa acompanhar.'
              : 'Pergunte algo que possa ser respondido com sim ou não.'}</p>
            <form class="question-form" id="question-form" autocomplete="off">
              <div class="input-row">
                <input id="question-input" type="text" maxlength="180" placeholder="Ex.: Ele é brasileiro?" required>
                <button class="btn btn-primary" type="submit">Perguntar</button>
              </div>
              <div class="quick-chips">
                ${quickQuestions.map((question) => `<button class="chip" type="button" data-quick="${esc(question)}">${esc(question)}</button>`).join('')}
              </div>
            </form>
          </div>
        `;
      }

      return `
        <div class="action-card">
          <h3>${state.isOracle ? 'Aguardando a pergunta' : 'Aguardando a vez'}</h3>
          <p class="action-sub">${state.isOracle
            ? (presencial
              ? `${esc(state.currentPlayerName || 'O acertador')} vai registrar a pergunta do grupo.`
              : `${esc(state.currentPlayerName || 'O acertador')} está escolhendo uma pergunta para você responder.`)
            : `${esc(state.currentPlayerName || 'O acertador da vez')} está pensando na pergunta.`}</p>
          <div class="wait-box">
            <span class="wait-dots"><span></span><span></span><span></span></span>
            <span>${state.isOracle ? 'A resposta será só sim ou não.' : 'Fique de olho na mesa.'}</span>
          </div>
        </div>
      `;
    }

    if (state.phase === 'answering') {
      const question = state.pending?.text || '';

      if (state.isOracle) {
        return `
          <div class="action-card turn-mine">
            <h3>Responda a pergunta</h3>
            <p class="action-sub">${esc(state.pending?.playerName || 'Um acertador')} ${presencial ? 'registrou a pergunta do grupo' : 'perguntou'}:</p>
            <div class="pending-question">
              <div class="pq-label">Pergunta</div>
              <p>${esc(question)}</p>
            </div>
            <div class="answer-buttons">
              <button class="answer-btn sim" type="button" data-answer="sim">Sim <small>a resposta é sim</small></button>
              <button class="answer-btn nao" type="button" data-answer="nao">Não <small>a resposta é não</small></button>
            </div>
          </div>
        `;
      }

      return `
        <div class="action-card">
          <h3>${state.isCurrent ? 'Pergunta enviada' : 'Pergunta na mesa'}</h3>
          <p class="action-sub">${state.isCurrent
            ? `Aguardando ${esc(state.oracleName || 'o Guardião')} responder.`
            : `${esc(state.pending?.playerName || 'Alguém')} perguntou. Aguardando ${esc(state.oracleName || 'o Guardião')}.`}</p>
          <div class="pending-question">
            <div class="pq-label">Pergunta</div>
            <p>${esc(question)}</p>
          </div>
          <div class="wait-box">
            <span class="wait-dots"><span></span><span></span><span></span></span>
            <span>A resposta vale apenas sim ou não.</span>
          </div>
        </div>
      `;
    }

    if (state.phase === 'guess') {
      const answer = state.lastAnswer?.answer;
      const question = state.lastAnswer?.text || '';
      const answerBlock = answer
        ? `<div class="last-answer">
            <span>A resposta foi</span>
            ${answer === 'sim' ? '<span class="answer-chip sim">✓ sim</span>' : '<span class="answer-chip nao">✕ não</span>'}
            ${question ? `<span>para “${esc(question)}”</span>` : ''}
          </div>`
        : `<div class="last-answer hint-answer">
            <span>💡 Dica revelada</span>
            <span>Confira o painel de dicas antes de arriscar.</span>
          </div>`;

      if (state.isCurrent) {
        return `
          <div class="action-card turn-mine">
            <h3>Arrisca um palpite?</h3>
            <p class="action-sub">${presencial
              ? 'Fale o palpite em voz alta e registre aqui — ou passe a vez.'
              : 'Você pode tentar adivinhar o jogador secreto ou passar a vez.'}</p>
            <div class="guess-box">
              ${answerBlock}
              <form class="guess-form" id="guess-form" autocomplete="off">
                <input id="guess-input" type="text" list="player-names" maxlength="60" placeholder="Digite o nome do jogador…" required>
                <div class="guess-actions">
                  <button class="btn btn-primary" type="submit">Adivinhar</button>
                  <button class="btn btn-soft" type="button" data-action="pass">Passar a vez</button>
                </div>
              </form>
            </div>
          </div>
        `;
      }

      return `
        <div class="action-card">
          <h3>Decisão na mesa</h3>
          <p class="action-sub">${esc(state.currentPlayerName || 'O acertador da vez')} está decidindo se adivinha ou passa a vez.</p>
          <div class="guess-box">
            ${answerBlock}
          </div>
          <div class="wait-box">
            <span class="wait-dots"><span></span><span></span><span></span></span>
            <span>${state.isOracle ? 'A resposta já foi dada. Agora é com o acertador.' : 'Quem sabe ele acerta agora?'}</span>
          </div>
        </div>
      `;
    }

    return '';
  }

  function renderAction(state) {
    const signature = [
      state.status,
      state.phase,
      state.currentPlayerId,
      state.yourId,
      state.isOracle,
      state.pending?.text || '',
      state.lastAnswer?.answer || '',
      state.winnerId || '',
      state.round,
      state.mode || 'online',
    ].join('|');

    if (signature === actionSignature) return;
    actionSignature = signature;

    const panel = $('#action-panel');
    panel.innerHTML = actionHtml(state);
    wireActionPanel(state);

    if (state.status === 'playing' && state.phase === 'asking' && state.isCurrent && canHover) {
      const input = $('#question-input', panel);
      window.setTimeout(() => input?.focus({ preventScroll: true }), 30);
    }
    if (state.status === 'playing' && state.phase === 'guess' && state.isCurrent && canHover) {
      const input = $('#guess-input', panel);
      window.setTimeout(() => input?.focus({ preventScroll: true }), 30);
    }
  }

  function wireActionPanel(state) {
    const panel = $('#action-panel');

    const questionForm = $('#question-form', panel);
    if (questionForm) {
      questionForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = $('#question-input', panel);
        const text = input?.value.trim() || '';
        if (text.length < 3) {
          toast('Escreva uma pergunta um pouco maior.', 'error');
          input?.focus();
          return;
        }
        socket.emit('ask_question', { text });
        if (input) input.value = '';
      });
    }

    $$('[data-quick]', panel).forEach((button) => {
      button.addEventListener('click', () => {
        const input = $('#question-input', panel);
        if (input) {
          input.value = button.dataset.quick || '';
          input.focus();
        }
      });
    });

    const guessForm = $('#guess-form', panel);
    if (guessForm) {
      guessForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = $('#guess-input', panel);
        const guess = input?.value.trim() || '';
        if (!guess) return;
        socket.emit('make_guess', { guess });
        if (input) input.select();
      });
    }

    $$('[data-answer]', panel).forEach((button) => {
      button.addEventListener('click', () => {
        socket.emit('answer_question', { answer: button.dataset.answer });
        $$('[data-answer]', panel).forEach((other) => { other.disabled = true; });
      });
    });

    $$('[data-action]', panel).forEach((button) => {
      button.addEventListener('click', () => {
        const action = button.dataset.action;
        if (action === 'pass') {
          button.disabled = true;
          socket.emit('pass_turn');
        } else if (action === 'play-again') {
          socket.emit('play_again');
        } else if (action === 'lobby') {
          socket.emit('back_to_lobby');
        }
      });
    });

    if (state.phase === 'answering' && state.isOracle) {
      const firstAnswer = $('[data-answer]', panel);
      window.setTimeout(() => firstAnswer?.focus({ preventScroll: true }), 40);
    }
  }

  function renderGame(state) {
    const mode = state.mode || 'online';
    $('#game-code').textContent = state.code;
    $('#game-round').textContent = state.round || 1;
    $('#game-mode').textContent = mode === 'presencial' ? '🏟️ Presencial' : '🌐 Online';
    $('#game-mode').className = `mode-chip ${mode}`;
    $('#game-count').textContent = `${state.players.length}/${state.maxPlayers}`;
    $('#give-up').hidden = !(state.isHost && state.status === 'playing');
    renderPlayers($('#game-player-list'), state, true);
    renderRoleBanner(state);
    renderSecret(state);
    renderTurnBanner(state);
    renderHints(state);
    renderHistory(state);
    renderAction(state);
  }

  function snapshot(state) {
    if (!state) return null;
    return {
      status: state.status,
      phase: state.phase,
      round: state.round,
      mode: state.mode || 'online',
      currentPlayerId: state.currentPlayerId,
      winnerId: state.winnerId,
      finishedReason: state.finishedReason || null,
      hints: state.hints?.length || 0,
      usedHint: state.usedHint === true,
      pendingText: state.pending?.text || null,
      lastAnswer: state.lastAnswer?.answer || null,
    };
  }

  function applyEffects(prev, next) {
    if (!prev) return;

    if (next.status === 'lobby' || (prev.status === 'finished' && next.status !== 'finished')) {
      stopConfetti();
    }

    if (prev.mode !== next.mode) {
      toast(next.mode === 'presencial' ? 'Modo presencial ativado.' : 'Modo online ativado.', 'info');
    }

    const hintsBefore = prev.hints || 0;
    const hintsAfter = next.hints?.length || 0;
    if (next.status === 'playing' && hintsAfter > hintsBefore) {
      const lastHint = next.hints[hintsAfter - 1];
      if (lastHint) toast(`💡 Dica: ${lastHint.label} — ${lastHint.value}`, 'info');
      sfx('answer');
    }

    if (prev.status !== 'finished' && next.status === 'finished' && next.winnerId) {
      sfx('win');
      burstConfetti();
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      return;
    }

    if (prev.status !== 'finished' && next.status === 'finished' && !next.winnerId) {
      requestAnimationFrame(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      return;
    }

    if (next.status !== 'playing') return;

    if (prev.status !== 'playing') {
      if (next.isCurrent) sfx('turn');
      else if (next.isOracle && next.phase === 'answering') sfx('ask');
      return;
    }

    if (next.isOracle && next.phase === 'answering' && prev.phase !== 'answering') {
      sfx('ask');
      return;
    }

    if (prev.phase === 'answering' && next.phase !== 'answering') {
      sfx('answer');
      return;
    }

    if (
      next.isCurrent
      && next.status === 'playing'
      && (prev.currentPlayerId !== next.currentPlayerId || prev.round !== next.round)
    ) {
      sfx('turn');
    }
  }

  function render(state) {
    const prev = previous;

    if (!game) actionSignature = '';
    game = state;

    const me = state.players.find((player) => player.id === state.yourId);
    const session = getSession();
    saveSession({
      code: state.code,
      playerId: state.yourId,
      name: me?.name || session?.name || '',
    });
    setRoomInUrl(state.code);

    if (state.status === 'lobby') {
      renderLobby(state);
      showScreen('lobby');
      actionSignature = '';
    } else {
      renderGame(state);
      showScreen('game');
    }

    applyEffects(prev, state);
    previous = snapshot(state);
  }

  /* ── Ações de entrada ───────────────────────────────────── */

  function setFormBusy(form, busy, loadingLabel = 'Aguarde…') {
    const button = $('button[type="submit"]', form);
    if (!button) return;
    if (busy) {
      button.dataset.originalHtml = button.innerHTML;
      button.innerHTML = loadingLabel;
      button.disabled = true;
    } else {
      if (button.dataset.originalHtml) button.innerHTML = button.dataset.originalHtml;
      button.disabled = false;
    }
  }

  function validName(name) {
    return name.length >= 2 && name.length <= 18;
  }

  function handleCreate(event) {
    event.preventDefault();
    if (!socket.connected) {
      toast('Conectando ao servidor… tente de novo em instantes.', 'info');
      return;
    }

    const input = $('#create-name');
    const name = input.value.trim().replace(/\s+/g, ' ');
    if (!validName(name)) {
      toast('Escolha um nome com pelo menos 2 letras.', 'error');
      input.focus();
      return;
    }

    const form = $('#create-form');
    setFormBusy(form, true, 'Criando…');
    socket.emit('create_room', { name }, (response) => {
      if (!response?.ok) {
        setFormBusy(form, false);
        toast(response?.error || 'Não foi possível criar a sala.', 'error');
        return;
      }
      setFormBusy(form, false);
      try { localStorage.setItem(NAME_KEY, name); } catch { /* ignore */ }
      saveSession({ code: response.code, playerId: response.playerId, name });
      setRoomInUrl(response.code);
      showScreen('lobby');
      toast(`Sala ${response.code} criada! Chame seus amigos.`, 'success');
    });
  }

  function handleJoin(event) {
    event.preventDefault();
    if (!socket.connected) {
      toast('Conectando ao servidor… tente de novo em instantes.', 'info');
      return;
    }

    const nameInput = $('#join-name');
    const codeInput = $('#join-code');
    const name = nameInput.value.trim().replace(/\s+/g, ' ');
    const code = codeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

    if (!validName(name)) {
      toast('Escolha um nome com pelo menos 2 letras.', 'error');
      nameInput.focus();
      return;
    }
    if (code.length !== 5) {
      toast('O código da sala tem 5 caracteres.', 'error');
      codeInput.focus();
      return;
    }

    const form = $('#join-form');
    setFormBusy(form, true, 'Entrando…');
    socket.emit('join_room', { name, code }, (response) => {
      if (!response?.ok) {
        setFormBusy(form, false);
        toast(response?.error || 'Não foi possível entrar na sala.', 'error');
        return;
      }
      setFormBusy(form, false);
      try { localStorage.setItem(NAME_KEY, name); } catch { /* ignore */ }
      saveSession({ code: response.code, playerId: response.playerId, name });
      setRoomInUrl(response.code);
      showScreen('lobby');
    });
  }

  function leaveRoom() {
    const confirmed = game?.status !== 'playing'
      || window.confirm('Sair da partida em andamento?');
    if (!confirmed) return;

    socket.emit('leave_room');
    clearSession();
    clearRoomFromUrl();
    const joinCode = $('#join-code');
    if (joinCode) joinCode.value = '';
    game = null;
    previous = null;
    actionSignature = '';
    stopConfetti();
    showScreen('home');
    toast('Você saiu da sala.', 'info');
  }

  async function copyText(text, label) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        toast(`${label} copiado!`, 'success');
        return;
      } catch {
        /* tenta o fallback */
      }
    }

    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.append(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      toast(`${label} copiado!`, 'success');
    } catch {
      toast(`Não foi possível copiar. Use: ${text}`, 'info');
    }
    textarea.remove();
  }

  /* ── Eventos de UI ──────────────────────────────────────── */

  $('#create-form').addEventListener('submit', handleCreate);
  $('#join-form').addEventListener('submit', handleJoin);

  $('#join-code').addEventListener('input', (event) => {
    const input = event.target;
    input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
  });

  $('#start-game').addEventListener('click', () => {
    socket.emit('start_game');
  });

  $('#hint-btn').addEventListener('click', () => {
    const button = $('#hint-btn');
    if (button.disabled) return;
    button.disabled = true;
    socket.emit('request_hint');
  });

  $('#give-up').addEventListener('click', () => {
    openModal('Desistir da partida?', `
      <p>Isso encerra a partida agora e revela o jogador secreto para todos. Ninguém vence esta rodada.</p>
      <div class="modal-actions">
        <button class="btn btn-soft" type="button" data-close-modal>Continuar jogando</button>
        <button class="btn btn-danger" type="button" id="confirm-give-up">Desistir e revelar</button>
      </div>
    `);
    $('#confirm-give-up')?.addEventListener('click', () => {
      closeModal();
      socket.emit('give_up');
    });
    $$('[data-close-modal]').forEach((button) => button.addEventListener('click', closeModal));
  });

  $('#copy-code').addEventListener('click', () => {
    const code = game?.code || getSession()?.code;
    if (code) copyText(code, 'Código');
  });

  $('#copy-link').addEventListener('click', () => {
    const code = game?.code || getSession()?.code;
    if (code) copyText(inviteLink(code), 'Link');
  });

  $('#invite-whatsapp').addEventListener('click', () => {
    const code = game?.code || getSession()?.code;
    if (!code) return;
    const text = `Bora jogar Acertadores? Entre na sala ${code}: ${inviteLink(code)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });

  $('#mode-options').addEventListener('click', (event) => {
    const button = event.target.closest('[data-mode]');
    if (!button || button.disabled) return;
    const mode = button.dataset.mode;
    if ((game?.mode || 'online') === mode) return;
    socket.emit('set_mode', { mode });
  });

  $('#lobby-leave').addEventListener('click', leaveRoom);
  $('#game-leave').addEventListener('click', leaveRoom);

  $('#sound-toggle').addEventListener('click', () => {
    soundOn = !soundOn;
    try { localStorage.setItem(SOUND_KEY, soundOn ? 'on' : 'off'); } catch { /* ignore */ }
    updateSoundButton();
    if (soundOn) sfx('turn');
  });

  $('#open-pool').addEventListener('click', openPool);

  $$('[data-open-rules]').forEach((button) => {
    button.addEventListener('click', openRules);
  });

  $$('[data-close]').forEach((element) => {
    element.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modalOpen) closeModal();
  });

  /* ── Socket ─────────────────────────────────────────────── */

  socket.on('pool', (payload = {}) => {
    poolNames = Array.isArray(payload.names) ? payload.names : [];
    const datalist = $('#player-names');
    datalist.innerHTML = poolNames
      .map((name) => `<option value="${esc(name)}"></option>`)
      .join('');
  });

  socket.on('state', (state) => {
    render(state);
  });

  socket.on('game_error', (message) => {
    toast(message || 'Não foi possível fazer isso.', 'error');
  });

  socket.on('connect', () => {
    if (disconnectToastShown) {
      toast('Reconectado!', 'success');
      disconnectToastShown = false;
    }

    const session = getSession();
    if (!session?.code || !session?.playerId) return;

    let urlCode = null;
    try {
      urlCode = new URLSearchParams(location.search).get('sala')?.toUpperCase() || null;
    } catch {
      urlCode = null;
    }

    // Se o link atual aponta para outra sala, deixa a pessoa entrar nela.
    if (urlCode && urlCode !== session.code) {
      clearSession();
      return;
    }

    socket.emit('rejoin', { code: session.code, playerId: session.playerId }, (response) => {
      if (!response?.ok) {
        clearSession();
        game = null;
        previous = null;
        actionSignature = '';
        stopConfetti();
        clearRoomFromUrl();
        showScreen('home');
        toast('Sua sala foi encerrada ou expirou. Crie uma nova ou entre com um código.', 'info');
      } else {
        setRoomInUrl(response.code);
      }
    });
  });

  socket.on('disconnect', () => {
    if (!getSession()) return;
    disconnectToastShown = true;
    toast('Conexão perdida. Tentando reconectar…', 'info');
  });

  socket.on('connect_error', () => {
    if (disconnectToastShown) return;
    disconnectToastShown = true;
    toast('Não foi possível conectar ao servidor. Tentando de novo…', 'error');
  });

  /* ── Inicialização ──────────────────────────────────────── */

  updateSoundButton();
  showScreen('home');

  try {
    const savedName = localStorage.getItem(NAME_KEY) || '';
    if (savedName) {
      $('#create-name').value = savedName;
      $('#join-name').value = savedName;
    }
  } catch {
    /* ignore */
  }

  try {
    const urlCode = new URLSearchParams(location.search).get('sala');
    if (urlCode) {
      $('#join-code').value = urlCode.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
    }
  } catch {
    /* ignore */
  }
})();
