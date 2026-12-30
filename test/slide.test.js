import test from 'node:test';
import assert from 'node:assert/strict';
import { parseBoard } from '../src/engine/board.js';
import { DIRECTIONS, getValidMoves, slide } from '../src/engine/slide.js';

test('DIRECTIONS defines 8 clockwise directions from North', () => {
  assert.equal(DIRECTIONS.length, 8);
  assert.deepEqual(DIRECTIONS[0], { dr: -1, dc: 0 }); // N
  assert.deepEqual(DIRECTIONS[1], { dr: -1, dc: 1 }); // NE
  assert.deepEqual(DIRECTIONS[2], { dr: 0, dc: 1 });  // E
  assert.deepEqual(DIRECTIONS[3], { dr: 1, dc: 1 });  // SE
  assert.deepEqual(DIRECTIONS[4], { dr: 1, dc: 0 });  // S
  assert.deepEqual(DIRECTIONS[5], { dr: 1, dc: -1 }); // SW
  assert.deepEqual(DIRECTIONS[6], { dr: 0, dc: -1 }); // W
  assert.deepEqual(DIRECTIONS[7], { dr: -1, dc: -1 }); // NW
});

test('slide stops at board edge and wall without mutating inputs', () => {
  const board = parseBoard([
    '...#',
    '....',
  ]);
  const pos = { r: 0, c: 0 };
  const collected = new Set();

  const east = slide(board, pos, 2, collected);
  assert.deepEqual(east, {
    end: { r: 0, c: 2 },
    gems: [],
    gemScore: 0,
    penalty: 0,
    path: [{ r: 0, c: 0 }, { r: 0, c: 1 }, { r: 0, c: 2 }],
  });

  const north = slide(board, pos, 0, collected);
  assert.equal(north, null);
  assert.deepEqual(pos, { r: 0, c: 0 });
  assert.equal(collected.size, 0);
});

test('diagonal slide passes between two adjacent walls', () => {
  const board = parseBoard([
    '.#.',
    '#..',
    '...',
  ]);
  // From (1,1) going NW (dir 7) to (0,0), passing between (0,1) and (1,0)
  const result = slide(board, { r: 1, c: 1 }, 7, new Set());
  assert.deepEqual(result.end, { r: 0, c: 0 });
  assert.deepEqual(result.path, [{ r: 1, c: 1 }, { r: 0, c: 0 }]);
});

test('stop cell ends the move, and starting on one allows leaving', () => {
  const board = parseBoard(['.O..']);
  const ontoStop = slide(board, { r: 0, c: 0 }, 2, new Set());
  assert.deepEqual(ontoStop.end, { r: 0, c: 1 });

  const fromStop = slide(board, { r: 0, c: 1 }, 2, new Set());
  assert.deepEqual(fromStop.end, { r: 0, c: 3 });
});

test('gems are collected once per uncollected gem and respect collected set', () => {
  const board = parseBoard(['.135.']);
  const collected = new Set(['0,2']); // '3' already collected

  const res = slide(board, { r: 0, c: 0 }, 2, collected);
  assert.deepEqual(res.gems, ['0,1', '0,3']);
  assert.equal(res.gemScore, 6);
  assert.equal(collected.has('0,1'), false); // input not mutated
});

test('mines deduct 10 points each passed and ball continues', () => {
  const board = parseBoard(['.M.M.']);
  const res = slide(board, { r: 0, c: 0 }, 2, new Set());
  assert.deepEqual(res.end, { r: 0, c: 4 });
  assert.equal(res.penalty, 20);
});

test('boost pad redirects ball and continues', () => {
  const board = parseBoard([
    '..e.',
    '....',
    '..3.',
  ]);
  // Slide East from (0,0) -> hits 'e' (South, dir 4) at (0,2) -> slides South to (2,2)
  const res = slide(board, { r: 0, c: 0 }, 2, new Set());
  assert.deepEqual(res.end, { r: 2, c: 2 });
  assert.deepEqual(res.gems, ['2,2']);
  assert.equal(res.gemScore, 3);
  assert.deepEqual(res.path, [
    { r: 0, c: 0 },
    { r: 0, c: 1 },
    { r: 0, c: 2 },
    { r: 1, c: 2 },
    { r: 2, c: 2 },
  ]);
});

test('repeating (cell, direction) ends the move and returns null if no net effect', () => {
  // 'c' = East (2), 'g' = West (6) -> infinite loop between (0,1) and (0,2)
  const emptyLoop = parseBoard(['.cg.']);
  const resEmpty = slide(emptyLoop, { r: 0, c: 1 }, 2, new Set());
  assert.equal(resEmpty, null);

  // Loop that picks up a gem on the way still returns a result and collects gem once
  const gemLoop = parseBoard(['c1g']);
  const resGem = slide(gemLoop, { r: 0, c: 0 }, 2, new Set());
  assert.notEqual(resGem, null);
  assert.deepEqual(resGem.gems, ['0,1']);
  assert.equal(resGem.gemScore, 1);
});

test('getValidMoves returns only non-null moves across 8 directions', () => {
  const board = parseBoard([
    '#.#',
    '#..',
    '###',
  ]);
  // From (1,1): only N (0) to (0,1) and E (2) to (1,2) are valid
  const moves = getValidMoves(board, { r: 1, c: 1 }, new Set());
  assert.deepEqual(
    moves.map((m) => m.direction),
    [0, 2]
  );
});
