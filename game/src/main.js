// Wordfall's game loop: rain letters in, score words out, lose a life when
// a column fills. One state object, one render pass per change, no network.

import { COLUMNS, dropLetter, findWordTiles, makeBoard, overflowingColumns, relieveColumn, removeTiles } from './board.js';
import { bindInput, backspace, clearInput, makeInput, typeLetter } from './input.js';
import { makeRng } from './random.js';
import { announce, hideOverlays, popTiles, renderBoard, renderHud, renderTyped, shakeBoard, showEnd, showMessage, showStart } from './render.js';
import { shotState } from './shots.js';
import { isWord, wordScore } from './words.js';

const DROP_START_MS = 1150;
const DROP_MIN_MS = 480;
const DROP_STEP_MS = 18;

function makeState() {
  return {
    board: makeBoard(makeRng((Math.random() * 0xffffffff) >>> 0)),
    input: makeInput(),
    score: 0,
    combo: 1,
    lives: 3,
    bestWord: '',
    words: 0,
    bestCombo: 1,
    phase: 'start',
    dropMs: DROP_START_MS,
    timer: null,
  };
}

const state = makeState();

function renderAll() {
  renderBoard(state.board, new Set(state.input.tiles.map((t) => t.id)));
  renderHud(state);
  renderTyped(state.input);
}

function usedIds() {
  return new Set(state.input.tiles.map((t) => t.id));
}

function startRound() {
  const fresh = makeState();
  Object.assign(state, fresh, { phase: 'playing' });
  hideOverlays();
  renderAll();
  showMessage('Letters are falling — type your first word!', '');
  announce('Wordfall started. Type letters to spell a word, Enter to score it.');
  scheduleDrop();
}

function scheduleDrop() {
  clearTimeout(state.timer);
  state.timer = setTimeout(tickDrop, state.dropMs);
}

function tickDrop() {
  if (state.phase !== 'playing') return;
  dropLetter(state.board);
  const full = overflowingColumns(state.board);
  if (full.length > 0) {
    for (const col of full) relieveColumn(state.board, col);
    state.lives -= 1;
    state.combo = 1;
    showMessage(`Column ${full.map((c) => c + 1).join(', ')} overflowed — you lose a life!`, 'bad');
    announce(`A column overflowed. ${state.lives} lives left.`);
    shakeBoard();
    if (state.lives <= 0) return endRound();
  }
  state.dropMs = Math.max(DROP_MIN_MS, state.dropMs - DROP_STEP_MS);
  renderAll();
  scheduleDrop();
}

function onLetter(letter) {
  if (state.phase !== 'playing') return;
  const result = typeLetter(state.input, state.board, letter);
  if (result === 'missing') {
    showMessage(`No "${letter}" tile on the board — try another letter.`, 'bad');
    shakeBoard();
    return;
  }
  if (result === 'full') {
    showMessage('Eight letters is the longest word — press ENTER to score it.', 'bad');
    return;
  }
  renderBoard(state.board, usedIds());
  renderTyped(state.input);
}

function onSubmit() {
  if (state.phase !== 'playing') return;
  const word = state.input.typed;
  if (word.length < 3) {
    showMessage('Words need at least 3 letters.', 'bad');
    shakeBoard();
    return;
  }
  if (!isWord(word)) {
    state.combo = 1;
    showMessage(`"${word}" is not in the word list — combo reset.`, 'bad');
    announce(`${word} is not a word.`);
    shakeBoard();
    clearInput(state.input);
    renderAll();
    return;
  }
  const tiles = state.input.tiles;
  const points = wordScore(word, state.combo);
  state.score += points;
  state.words += 1;
  if (word.length > state.bestWord.length) state.bestWord = word;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  popTiles(tiles.map((t) => t.id));
  state.combo = Math.min(5, state.combo + 1);
  showMessage(`+${points} for "${word}"! Combo now ×${state.combo}.`, 'good');
  announce(`Scored ${points} points for ${word}.`);
  clearInput(state.input);
  setTimeout(() => {
    removeTiles(state.board, tiles);
    renderAll();
  }, 240);
  renderAll();
}

function endRound() {
  state.phase = 'end';
  clearTimeout(state.timer);
  renderAll();
  showEnd({ score: state.score, words: state.words, bestWord: state.bestWord, bestCombo: state.bestCombo });
  announce(`Round over. Final score ${state.score}, best word ${state.bestWord || 'none'}.`);
}

// ---- boot: a ?shot= URL renders one fixed moment for screenshots ----
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot === 'start' || shot === 'play' || shot === 'end') {
  const snap = shotState(shot, Number(params.get('seed')) || 20261203);
  Object.assign(state, {
    board: snap.board,
    score: snap.score,
    combo: snap.combo,
    lives: snap.lives,
    bestWord: snap.bestWord,
    words: snap.words,
    bestCombo: snap.bestCombo,
    phase: snap.phase,
    input: { typed: snap.typed, tiles: snap.tiles },
  });
  renderAll();
  if (shot === 'play') {
    showMessage('+120 for "GAMES"! Combo now ×2.', 'good');
    hideOverlays();
  } else if (shot === 'end') {
    showEnd({ score: snap.score, words: snap.words, bestWord: snap.bestWord, bestCombo: snap.bestCombo });
  } else {
    showStart();
  }
} else {
  showStart();
  renderAll();
  document.getElementById('start-btn').addEventListener('click', startRound);
  document.getElementById('again-btn').addEventListener('click', startRound);
  bindInput({
    onLetter,
    onBackspace: () => {
      if (state.phase !== 'playing') return;
      backspace(state.input, state.board);
      renderBoard(state.board, usedIds());
      renderTyped(state.input);
    },
    onSubmit,
    onRestart: () => {
      if (state.phase === 'end') startRound();
    },
  });
}
