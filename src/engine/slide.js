import { CELL } from './board.js';

// 8 directions clockwise from North: 0=N, 1=NE, 2=E, 3=SE, 4=S, 5=SW, 6=W, 7=NW.
export const DIRECTIONS = [
  { dr: -1, dc: 0 },
  { dr: -1, dc: 1 },
  { dr: 0, dc: 1 },
  { dr: 1, dc: 1 },
  { dr: 1, dc: 0 },
  { dr: 1, dc: -1 },
  { dr: 0, dc: -1 },
  { dr: -1, dc: -1 },
];

export function posKey(r, c) {
  return `${r},${c}`;
}

function isInside(board, r, c) {
  return r >= 0 && r < board.height && c >= 0 && c < board.width;
}

export function slide(board, position, direction, collected = new Set()) {
  if (!Number.isInteger(direction) || direction < 0 || direction > 7) {
    throw new RangeError(`Direction must be an integer 0-7, got ${direction}`);
  }

  let r = position.r;
  let c = position.c;
  let dir = direction;

  // Track visited (cell, direction) pairs so boost loops cannot run forever.
  const visitedStates = new Set();
  const seenGems = new Set();
  const gems = [];
  const path = [{ r, c }];
  let gemScore = 0;
  let penalty = 0;

  while (true) {
    const stateKey = `${r},${c},${dir}`;
    if (visitedStates.has(stateKey)) {
      break;
    }
    visitedStates.add(stateKey);

    const step = DIRECTIONS[dir];
    const nextR = r + step.dr;
    const nextC = c + step.dc;

    if (!isInside(board, nextR, nextC)) {
      break;
    }

    const nextCell = board.cells[nextR][nextC];
    if (nextCell.type === CELL.WALL) {
      break;
    }

    r = nextR;
    c = nextC;
    path.push({ r, c });

    // Stop cells end the move on arrival, but never block leaving on a later turn.
    if (nextCell.type === CELL.STOP) {
      break;
    }

    if (nextCell.type === CELL.GEM) {
      const key = posKey(r, c);
      if (!collected.has(key) && !seenGems.has(key)) {
        seenGems.add(key);
        gems.push(key);
        gemScore += nextCell.value;
      }
    } else if (nextCell.type === CELL.MINE) {
      penalty += 10;
    } else if (nextCell.type === CELL.BOOST) {
      dir = nextCell.dir;
    }
  }

  const end = { r, c };
  const stayedAtStart = end.r === position.r && end.c === position.c;
  if (stayedAtStart && gems.length === 0 && penalty === 0) {
    return null;
  }

  return { end, gems, gemScore, penalty, path };
}

export function getValidMoves(board, position, collected = new Set()) {
  const moves = [];
  for (let dir = 0; dir < DIRECTIONS.length; dir += 1) {
    const result = slide(board, position, dir, collected);
    if (result !== null) {
      moves.push({
        direction: dir,
        end: result.end,
        gems: result.gems,
        gemScore: result.gemScore,
        penalty: result.penalty,
        path: result.path,
      });
    }
  }
  return moves;
}
