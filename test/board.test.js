import test from 'node:test';
import assert from 'node:assert/strict';
import { CELL, cellFromChar } from '../src/engine/board.js';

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
