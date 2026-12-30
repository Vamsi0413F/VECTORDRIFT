import test from 'node:test';
import assert from 'node:assert/strict';
import { CELL, cellFromChar, parseBoard } from '../src/engine/board.js';

test('CELL is frozen and defines all expected cell types', () => {
  assert.equal(Object.isFrozen(CELL), true);
  assert.deepEqual(Object.keys(CELL), [
    'EMPTY',
    'WALL',
    'STOP',
    'MINE',
    'GEM',
    'BOOST',
  ]);
});

test('cellFromChar maps every valid legend character', () => {
  assert.deepEqual(cellFromChar('.'), { type: CELL.EMPTY });
  assert.deepEqual(cellFromChar('#'), { type: CELL.WALL });
  assert.deepEqual(cellFromChar('O'), { type: CELL.STOP });
  assert.deepEqual(cellFromChar('M'), { type: CELL.MINE });

  assert.deepEqual(cellFromChar('1'), { type: CELL.GEM, value: 1 });
  assert.deepEqual(cellFromChar('3'), { type: CELL.GEM, value: 3 });
  assert.deepEqual(cellFromChar('5'), { type: CELL.GEM, value: 5 });

  const boostChars = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  for (const [dir, ch] of boostChars.entries()) {
    assert.deepEqual(cellFromChar(ch), { type: CELL.BOOST, dir });
  }
});

test('cellFromChar returns a new object on each call', () => {
  assert.notStrictEqual(cellFromChar('.'), cellFromChar('.'));
});

test('cellFromChar throws a clear error for an unknown character', () => {
  assert.throws(
    () => cellFromChar('X'),
    /Unknown board cell character: "X"/
  );
});

test('parseBoard returns height, width, and cells[r][c] from rows', () => {
  const board = parseBoard([
    '.#O',
    'M1a',
  ]);

  assert.equal(board.height, 2);
  assert.equal(board.width, 3);
  assert.deepEqual(board.cells, [
    [{ type: CELL.EMPTY }, { type: CELL.WALL }, { type: CELL.STOP }],
    [{ type: CELL.MINE }, { type: CELL.GEM, value: 1 }, { type: CELL.BOOST, dir: 0 }],
  ]);
});

test('parseBoard rejects non-array, empty array, non-string, and empty rows', () => {
  assert.throws(() => parseBoard(null), /array/i);
  assert.throws(() => parseBoard('...'), /array/i);
  assert.throws(() => parseBoard([]), /at least one row/i);
  assert.throws(() => parseBoard([123]), /Row 0 must be a string/);
  assert.throws(() => parseBoard(['..', 42]), /Row 1 must be a string/);
  assert.throws(() => parseBoard(['']), /Row 0 must not be empty/);
  assert.throws(() => parseBoard(['..', '']), /Row 1 must not be empty/);
});

test('parseBoard rejects unequal row lengths', () => {
  assert.throws(() => parseBoard(['...', '..']), /Row 1 has length 2, expected 3/);
});

test('parseBoard reports row and column for unknown characters', () => {
  assert.throws(
    () => parseBoard(['...', '.X.']),
    /Invalid character "X" at row 1, col 1/
  );
});
