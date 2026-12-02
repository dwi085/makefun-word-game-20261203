# Wordfall — catch the letters, spell the words

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dwi085/makefun-word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/dwi085/makefun-word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete word game for the [make.fun "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01). Letters rain down in seven columns — type words from the tiles on the board before a column fills up.

## How to play

Serve `game/` with any static server (`node serve.ts`, then open http://localhost:8080) and play in desktop Chrome. No install, no network.

**Rules**
1. **Type letters** on your keyboard to spell a word from the tiles on the board. Each tile can be used once.
2. **Press ENTER** to score it. Longer words score much more, and every word in a row raises your combo (up to ×5).
3. **★ wild tile:** one golden tile per round counts as any letter you need.
4. **Don't let a column fill up:** a full column costs a life. Three lives, then the round ends.

**Controls:** type letters A–Z · **Backspace** undo a letter · **Enter** score the word · **R** restart · mouse: click a tile to add its letter.

## The wordplay at its heart

The board *is* the dictionary — you don't pick letters from a rack, you rescue them from the rain. A word you can't finish is a tile you lose, so every falling letter is both an opportunity and a deadline. The ★ wild tile is the twist: one rescue letter per round, exactly when a good word is one letter short.

## Files

- `game/index.html` + `game/style.css` — the page and its look
- `game/src/words.js` — the 1,617-word list, letter values, scoring
- `game/src/board.js` — the seven falling columns, wild tile, overflow
- `game/src/input.js` — keyboard + click input, typed-word mapping
- `game/src/render.js` — DOM rendering of board, HUD, messages, screens
- `game/src/main.js` — game loop, scoring, lives, game over
- `game/src/shots.js` — fixed `?shot=start|play|end` states for screenshots
- `game/src/random.js` — seeded RNG
- `main.ts` — hands `game/` + `screenshots/` to `/output` with a `dossier.json`
- `screenshots/` — 3 real renders of the game (how-to-play, a round in progress, round over)
- `serve.ts` — tiny static server for local play

## License

MIT — see [LICENSE](LICENSE).
