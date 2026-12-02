// The Wordfall board: seven columns of letter tiles. Letters rain in at the
// top; a column that reaches the top row overflows and costs a life. A tile
// is { letter, wild, id } — wild tiles (★) stand for any letter.

import { LETTER_WEIGHTS } from './words.js';
import { pickInt, pickWeighted } from './random.js';

export const COLUMNS = 7;
export const ROWS = 8;

let nextTileId = 1;

export function makeTile(letter, wild = false) {
  return { letter, wild, id: nextTileId++ };
}

export function makeBoard(rng) {
  return {
    rng,
    columns: Array.from({ length: COLUMNS }, () => []),
    drops: 0,
    wildGiven: false,
  };
}

// Drop one letter into a random column. Every 25th drop is the round's one
// wild tile, so a stuck player always gets a rescue letter.
export function dropLetter(board) {
  const column = pickInt(board.rng, COLUMNS);
  const wild = !board.wildGiven && board.drops > 0 && board.drops % 25 === 0;
  if (wild) board.wildGiven = true;
  const letter = wild ? '★' : pickWeighted(board.rng, LETTER_WEIGHTS);
  board.columns[column].push(makeTile(letter, wild));
  board.drops += 1;
  return { column, letter, wild };
}

// All tiles currently on the board, bottom-up per column.
export function allTiles(board) {
  return board.columns.flat();
}

export function countLetter(board, letter) {
  let n = 0;
  for (const tile of allTiles(board)) {
    if (tile.wild || tile.letter === letter) n += 1;
  }
  return n;
}

// Find tiles that spell `word` on the board, using wild tiles where a plain
// letter is missing. Returns the tiles in word order, or null when the
// board cannot spell it.
export function findWordTiles(board, word) {
  const used = new Set();
  const chosen = [];
  const letters = word.toUpperCase().split('');
  for (const wanted of letters) {
    let found = null;
    for (const tile of allTiles(board)) {
      if (used.has(tile.id)) continue;
      if (tile.letter === wanted) { found = tile; break; }
    }
    if (!found) {
      for (const tile of allTiles(board)) {
        if (used.has(tile.id)) continue;
        if (tile.wild) { found = tile; break; }
      }
    }
    if (!found) return null;
    used.add(found.id);
    chosen.push(found);
  }
  return chosen;
}

export function removeTiles(board, tiles) {
  const ids = new Set(tiles.map((t) => t.id));
  board.columns = board.columns.map((col) => col.filter((t) => !ids.has(t.id)));
}

// Columns at or over the top row. Returns their indexes.
export function overflowingColumns(board) {
  const full = [];
  board.columns.forEach((col, i) => {
    if (col.length >= ROWS) full.push(i);
  });
  return full;
}

// Clear an overflowing column down to half height, as the overflow penalty.
export function relieveColumn(board, index) {
  board.columns[index] = board.columns[index].slice(0, Math.ceil(ROWS / 2));
}
