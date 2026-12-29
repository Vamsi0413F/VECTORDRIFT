// Board parsing, cell types, and validation.

export const CELL = Object.freeze({
  EMPTY: 'EMPTY',
  WALL: 'WALL',
  STOP: 'STOP',
  MINE: 'MINE',
  GEM: 'GEM',
  BOOST: 'BOOST',
});

const SIMPLE_CELLS = {
  '.': CELL.EMPTY,
  '#': CELL.WALL,
  O: CELL.STOP,
  M: CELL.MINE,
};

const GEM_VALUES = {
  1: 1,
  3: 3,
  5: 5,
};

const BOOST_DIRS = {
  a: 0,
  b: 1,
  c: 2,
  d: 3,
  e: 4,
  f: 5,
  g: 6,
  h: 7,
};

export function cellFromChar(ch) {
  if (Object.hasOwn(SIMPLE_CELLS, ch)) {
    return { type: SIMPLE_CELLS[ch] };
  }
  if (Object.hasOwn(GEM_VALUES, ch)) {
    return { type: CELL.GEM, value: GEM_VALUES[ch] };
  }
  if (Object.hasOwn(BOOST_DIRS, ch)) {
    return { type: CELL.BOOST, dir: BOOST_DIRS[ch] };
  }
  throw new Error(`Unknown board cell character: ${JSON.stringify(ch)}`);
}
