import { getValidMoves } from '../engine/slide.js';

// Plain DFS: try every valid move sequence up to movesLeft, with no pruning.
export function solveBacktracking(board, position, collected, movesLeft) {
  const startTime = performance.now();
  const currentCollected = new Set(collected);
  const currentMoves = [];

  let bestScore = 0;
  let bestMoves = [];
  let nodesExplored = 0;

  function dfs(pos, remaining, score) {
    nodesExplored += 1;

    if (score > bestScore) {
      bestScore = score;
      bestMoves = currentMoves.slice();
    }

    if (remaining === 0) {
      return;
    }

    const validMoves = getValidMoves(board, pos, currentCollected);
    for (let i = 0; i < validMoves.length; i += 1) {
      const move = validMoves[i];

      // Apply move to working state.
      for (let j = 0; j < move.gems.length; j += 1) {
        currentCollected.add(move.gems[j]);
      }
      currentMoves.push(move.direction);

      dfs(move.end, remaining - 1, score + move.gemScore - move.penalty);

      // Undo move before trying the next direction.
      currentMoves.pop();
      for (let j = 0; j < move.gems.length; j += 1) {
        currentCollected.delete(move.gems[j]);
      }
    }
  }

  dfs({ r: position.r, c: position.c }, movesLeft, 0);

  return {
    bestScore,
    moves: bestMoves,
    nodesExplored,
    timeMs: performance.now() - startTime,
  };
}
