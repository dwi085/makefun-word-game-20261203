// Fixed screenshot states for Wordfall: `?shot=start`, `?shot=play` or
// `?shot=end` (with an optional `&seed=`) renders one exact, readable
// moment of the game, so the screenshots are real renders of this code.

import { makeBoard, makeTile } from './board.js';
import { makeRng } from './random.js';

function letters(word) {
  return word.split('').map((letter) => makeTile(letter));
}

export function shotState(shot, seed) {
  const rng = makeRng(seed || 20261203);
  const board = makeBoard(rng);
  if (shot === 'start') {
    // A fresh board mid-rain behind the how-to-play screen.
    board.columns[0] = letters('CAT');
    board.columns[1] = letters('SUN');
    board.columns[2] = letters('WORD');
    board.columns[3] = letters('PLAY');
    board.columns[4] = letters('FUN');
    board.columns[5] = letters('GAME');
    board.columns[6] = letters('RAIN');
    return {
      board,
      typed: '',
      tiles: [],
      score: 0,
      combo: 1,
      lives: 3,
      bestWord: '',
      words: 0,
      bestCombo: 1,
      phase: 'start',
    };
  }
  if (shot === 'end') {
    board.columns[0] = letters('CATDOG');
    board.columns[1] = letters('SUNRAIN');
    board.columns[2] = letters('WORDPLAY');
    board.columns[3] = letters('FUN');
    board.columns[4] = letters('GAME');
    board.columns[5] = letters('STAR');
    board.columns[6] = letters('MOON');
    return {
      board,
      typed: '',
      tiles: [],
      score: 1240,
      combo: 1,
      lives: 0,
      bestWord: 'WORDPLAY',
      words: 14,
      bestCombo: 4,
      phase: 'end',
    };
  }
  // play: a round in progress — the player has typed GAMES, the board
  // holds the letters, a wild ★ waits in column 3, combo ×2, score 240.
  board.columns[0] = letters('CAT');
  board.columns[1] = letters('SUN');
  board.columns[2] = letters('GAM');
  board.columns[3] = [makeTile('E'), makeTile('S'), makeTile('★', true)];
  board.columns[4] = letters('FUN');
  board.columns[5] = letters('WORD');
  board.columns[6] = letters('RAIN');
  const tiles = [
    board.columns[2][0], board.columns[2][1], board.columns[2][2],
    board.columns[3][0], board.columns[3][1],
  ];
  return {
    board,
    typed: 'GAMES',
    tiles,
    score: 240,
    combo: 2,
    lives: 3,
    bestWord: 'GAMES',
    words: 5,
    bestCombo: 2,
    phase: 'play',
  };
}
