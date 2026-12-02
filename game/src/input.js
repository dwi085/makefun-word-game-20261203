// Player input for Wordfall: keyboard typing plus clicking tiles. The typed
// word is a string; each character maps to one board tile (findWordTiles),
// so a letter the board cannot supply is refused with a shake, not typed.

import { findWordTiles } from './board.js';

export function makeInput() {
  return { typed: '', tiles: [] };
}

// Try to add one letter. Returns 'ok', 'missing' (no tile for it) or
// 'full' (a word is at most 8 letters).
export function typeLetter(input, board, letter) {
  if (input.typed.length >= 8) return 'full';
  const candidate = findWordTiles(board, input.typed + letter);
  if (!candidate) return 'missing';
  input.typed += letter;
  input.tiles = candidate;
  return 'ok';
}

export function backspace(input, board) {
  if (input.typed.length === 0) return;
  input.typed = input.typed.slice(0, -1);
  input.tiles = input.typed.length === 0 ? [] : (findWordTiles(board, input.typed) ?? []);
}

export function clearInput(input) {
  input.typed = '';
  input.tiles = [];
}

// Bind keyboard + tile clicks to the game's callbacks. Returns an unbind.
export function bindInput(handlers) {
  const onKey = (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      handlers.onLetter(key.toUpperCase());
      event.preventDefault();
    } else if (key === 'Backspace') {
      handlers.onBackspace();
      event.preventDefault();
    } else if (key === 'Enter') {
      handlers.onSubmit();
      event.preventDefault();
    } else if (key === 'r' || key === 'R') {
      handlers.onRestart();
    }
  };
  document.addEventListener('keydown', onKey);
  const onClick = (event) => {
    const tile = event.target.closest('[data-letter]');
    if (tile) handlers.onLetter(tile.dataset.letter);
  };
  document.getElementById('board').addEventListener('click', onClick);
  return () => {
    document.removeEventListener('keydown', onKey);
    document.getElementById('board').removeEventListener('click', onClick);
  };
}
