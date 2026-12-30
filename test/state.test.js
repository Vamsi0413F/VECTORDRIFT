import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBoard } from '../src/engine/board.js';
import {
  MOVES_PER_PLAYER,
  applyMove,
  createGameState,
  getWinner,
  isGameOver,
  undoMove,
} from '../src/engine/state.js';

test('createGameState initializes 7 moves each, separate players, and human turn', () => {
  const board = parseBoard(['....', '....']);
  const state = createGameState(board, { r: 0, c: 0 }, { r: 1, c: 3 });

  assert.equal(state.currentTurn, 'human');
  assert.equal(state.players.human.movesLeft, MOVES_PER_PLAYER);
  assert.equal(state.players.computer.movesLeft, MOVES_PER_PLAYER);
  assert.equal(state.players.human.score, 0);
  assert.equal(state.players.computer.score, 0);
  assert.equal(state.collected.size, 0);
  assert.equal(isGameOver(state), false);
  assert.equal(getWinner(state), null);
});

test('applyMove alternates turns, shares collected gems, and never mutates state', () => {
  const board = parseBoard([
    '.5..',
    '...1',
  ]);
  const s0 = createGameState(board, { r: 0, c: 0 }, { r: 1, c: 1 });

  // Human slides East (2): collects '5' at (0,1), ends at (0,3)
  const s1 = applyMove(s0, 2);
  assert.equal(s0.players.human.score, 0); // immutable
  assert.equal(s0.collected.size, 0);

  assert.equal(s1.currentTurn, 'computer');
  assert.equal(s1.players.human.score, 5);
  assert.equal(s1.players.human.movesLeft, 6);
  assert.deepEqual(s1.players.human.position, { r: 0, c: 3 });
  assert.equal(s1.collected.has('0,1'), true);

  // Computer slides North (0) from (1,1) to (0,1): gem already collected
  const s2 = applyMove(s1, 0);
  assert.equal(s2.currentTurn, 'human');
  assert.equal(s2.players.computer.score, 0);
  assert.equal(s2.players.computer.movesLeft, 6);
  assert.deepEqual(s2.players.computer.position, { r: 0, c: 1 });
});

test('player with no valid move passes automatically', () => {
  // Computer at (2,1) is boxed in by walls; human at (0,0) can move East
  const board = parseBoard([
    '..#',
    '###',
    '#.#',
  ]);
  const s0 = createGameState(board, { r: 0, c: 0 }, { r: 2, c: 1 });
  const s1 = applyMove(s0, 2); // human moves to (0,1)

  // Computer has no valid moves, so turn returns to human
  assert.equal(s1.currentTurn, 'human');
  assert.equal(s1.players.computer.movesLeft, 7);
});

test('undoMove restores exact previous state and throws when empty', () => {
  const board = parseBoard(['.3.']);
  const s0 = createGameState(board, { r: 0, c: 0 }, { r: 0, c: 2 });
  assert.throws(() => undoMove(s0), /No moves to undo/);

  const s1 = applyMove(s0, 2);
  const restored = undoMove(s1);

  assert.equal(restored.currentTurn, 'human');
  assert.equal(restored.players.human.score, 0);
  assert.equal(restored.players.human.movesLeft, 7);
  assert.deepEqual(restored.players.human.position, { r: 0, c: 0 });
  assert.equal(restored.collected.size, 0);
});

test('game ends after 7 moves each and getWinner reports human, computer, or tie', () => {
  const board = parseBoard([
    '.5..',
    '..3.',
    '###1',
  ]);
  let state = createGameState(board, { r: 0, c: 0 }, { r: 1, c: 0 });

  // Play 14 alternating moves (human E/W on row 0, computer E/W on row 1)
  for (let round = 0; round < 7; round += 1) {
    const dir = round % 2 === 0 ? 2 : 6;
    state = applyMove(state, dir); // human
    state = applyMove(state, dir); // computer
  }

  assert.equal(isGameOver(state), true);
  assert.equal(state.currentTurn, null);
  assert.equal(state.players.human.score, 5);
  assert.equal(state.players.computer.score, 3);
  assert.equal(getWinner(state), 'human');
  assert.throws(() => applyMove(state, 2), /already over/i);

  // Tie case
  const tieBoard = parseBoard(['....', '....']);
  let tieState = createGameState(tieBoard, { r: 0, c: 0 }, { r: 1, c: 0 });
  for (let round = 0; round < 7; round += 1) {
    const dir = round % 2 === 0 ? 2 : 6;
    tieState = applyMove(tieState, dir);
    tieState = applyMove(tieState, dir);
  }
  assert.equal(getWinner(tieState), 'tie');
});

test('game ends immediately when every gem on the board is collected', () => {
  const board = parseBoard([
    '.5..',
    '....',
  ]);
  const s0 = createGameState(board, { r: 0, c: 0 }, { r: 1, c: 0 });
  const s1 = applyMove(s0, 2); // human collects the only gem '5'

  assert.equal(isGameOver(s1), true);
  assert.equal(s1.currentTurn, null);
  assert.equal(s1.players.human.movesLeft, 6);
  assert.equal(s1.players.computer.movesLeft, 7);
  assert.equal(getWinner(s1), 'human');
});
