// Rendering for Wordfall: plain DOM, rebuilt from the game state on every
// change, so what the player sees is always exactly the state. Screenshots
// read the same DOM the player does.

import { COLUMNS, ROWS } from './board.js';

const $ = (id) => document.getElementById(id);

export function renderBoard(board, usedIds) {
  const el = $('board');
  el.innerHTML = '';
  board.columns.forEach((column, colIndex) => {
    const colEl = document.createElement('div');
    colEl.className = 'column' + (column.length >= ROWS - 1 ? ' danger' : '');
    colEl.dataset.column = String(colIndex);
    for (const tile of column) {
      const tileEl = document.createElement('div');
      tileEl.className = 'tile' + (tile.wild ? ' wild' : '') + (usedIds.has(tile.id) ? ' used' : '');
      tileEl.textContent = tile.letter;
      tileEl.dataset.letter = tile.wild ? '' : tile.letter;
      tileEl.dataset.tileId = String(tile.id);
      colEl.appendChild(tileEl);
    }
    el.appendChild(colEl);
  });
}

export function renderHud(state) {
  $('score').textContent = String(state.score);
  const comboEl = $('combo');
  comboEl.textContent = '×' + state.combo;
  comboEl.classList.toggle('hot', state.combo >= 3);
  $('lives').textContent = '♥'.repeat(Math.max(0, state.lives)) + '♡'.repeat(Math.max(0, 3 - state.lives));
  $('best').textContent = state.bestWord || '—';
}

export function renderTyped(input) {
  $('typed-word').textContent = input.typed;
}

export function showMessage(text, kind) {
  const el = $('message');
  el.textContent = text;
  el.className = kind === 'good' ? 'good' : kind === 'bad' ? 'bad' : '';
}

export function shakeBoard() {
  const el = $('board');
  el.classList.remove('shake');
  void el.offsetWidth;
  el.classList.add('shake');
}

export function popTiles(tileIds) {
  for (const id of tileIds) {
    const el = document.querySelector(`[data-tile-id="${id}"]`);
    if (el) el.classList.add('pop');
  }
}

export function showStart() {
  $('start-screen').classList.remove('hidden');
  $('end-screen').classList.add('hidden');
}

export function showEnd(results) {
  $('final-score').textContent = String(results.score);
  $('final-words').textContent = String(results.words);
  $('final-best').textContent = results.bestWord || '—';
  $('final-combo').textContent = '×' + results.bestCombo;
  $('end-screen').classList.remove('hidden');
  $('start-screen').classList.add('hidden');
}

export function hideOverlays() {
  $('start-screen').classList.add('hidden');
  $('end-screen').classList.add('hidden');
}

export function announce(text) {
  $('status').textContent = text;
}
