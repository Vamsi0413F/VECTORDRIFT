// Board cell types, legend parsing, and grid validation.

// Freeze CELL so game code cannot accidentally rename a cell type.
export const CELL = Object.freeze({
  EMPTY: 'EMPTY',
  WALL: 'WALL',
  STOP: 'STOP',
  MINE: 'MINE',
  GEM: 'GEM',
  BOOST: 'BOOST',
});

const BOOST_CHARS = 'abcdefgh';

export function cellFromChar(ch) {
  if (ch === '.') return { type: CELL.EMPTY };
  if (ch === '#') return { type: CELL.WALL };
  if (ch === 'O') return { type: CELL.STOP };
  if (ch === 'M') return { type: CELL.MINE };

  if (ch === '1' || ch === '3' || ch === '5') {
    return { type: CELL.GEM, value: Number(ch) };
  }

  const boostDir = BOOST_CHARS.indexOf(ch);
  if (boostDir !== -1) {
    return { type: CELL.BOOST, dir: boostDir };
  }

  throw new Error(`Unknown board cell character: ${JSON.stringify(ch)}`);
}

function parseRow(row, rowIndex, expectedWidth) {
  if (typeof row !== 'string') {
    throw new TypeError(`Row ${rowIndex} must be a string`);
  }
  if (row.length === 0) {
    throw new Error(`Row ${rowIndex} must not be empty`);
  }
  if (row.length !== expectedWidth) {
    throw new Error(
      `Row ${rowIndex} has length ${row.length}, expected ${expectedWidth}`
    );
  }

  const parsedRow = [];
  for (let col = 0; col < row.length; col += 1) {
    const ch = row[col];
    try {
      parsedRow.push(cellFromChar(ch));
    } catch (err) {
      throw new Error(
        `Invalid character ${JSON.stringify(ch)} at row ${rowIndex}, col ${col}`
      );
    }
  }
  return parsedRow;
}

export function parseBoard(rows) {
  if (!Array.isArray(rows)) {
    throw new TypeError('Board rows must be an array');
  }
  if (rows.length === 0) {
    throw new Error('Board must have at least one row');
  }
  if (typeof rows[0] !== 'string') {
    throw new TypeError('Row 0 must be a string');
  }
  if (rows[0].length === 0) {
    throw new Error('Row 0 must not be empty');
  }

  const height = rows.length;
  const width = rows[0].length;
  const cells = [];

  for (let r = 0; r < height; r += 1) {
    cells.push(parseRow(rows[r], r, width));
  }

  return { height, width, cells };
}
