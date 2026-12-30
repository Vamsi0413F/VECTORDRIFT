import { CELL } from './board.js';
import { getValidMoves, posKey, slide } from './slide.js';

export const MOVES_PER_PLAYER = 7;

function copyPos(pos) {
  return { r: pos.r, c: pos.c };
}

function allGemsCollected(board, collected) {
  let gemCount = 0;
  for (let r = 0; r < board.height; r += 1) {
    for (let c = 0; c < board.width; c += 1) {
      if (board.cells[r][c].type === CELL.GEM) {
        gemCount += 1;
        if (!collected.has(posKey(r, c))) {
          return false;
        }
      }
    }
  }
  return gemCount > 0;
}

function canPlayerMove(board, player, collected) {
  if (player.movesLeft <= 0) {
    return false;
  }
  const moves = getValidMoves(board, player.position, collected);
  return moves.length > 0;
}

function otherPlayer(turn) {
  return turn === 'human' ? 'computer' : 'human';
}

function resolveNextTurn(board, players, collected, preferredTurn) {
  if (allGemsCollected(board, collected)) {
    return null;
  }
  if (canPlayerMove(board, players[preferredTurn], collected)) {
    return preferredTurn;
  }
  const fallback = otherPlayer(preferredTurn);
  if (canPlayerMove(board, players[fallback], collected)) {
    return fallback;
  }
  return null;
}

export function createGameState(board, humanStart, computerStart) {
  const players = {
    human: {
      position: copyPos(humanStart),
      score: 0,
      movesLeft: MOVES_PER_PLAYER,
    },
    computer: {
      position: copyPos(computerStart),
      score: 0,
      movesLeft: MOVES_PER_PLAYER,
    },
  };
  const collected = new Set();

  return {
    board,
    players,
    collected,
    currentTurn: resolveNextTurn(board, players, collected, 'human'),
    history: [],
  };
}

export function isGameOver(state) {
  if (allGemsCollected(state.board, state.collected)) {
    return true;
  }
  const humanCanMove = canPlayerMove(
    state.board,
    state.players.human,
    state.collected
  );
  const computerCanMove = canPlayerMove(
    state.board,
    state.players.computer,
    state.collected
  );
  return !humanCanMove && !computerCanMove;
}

export function getWinner(state) {
  if (!isGameOver(state)) {
    return null;
  }
  const humanScore = state.players.human.score;
  const computerScore = state.players.computer.score;
  if (humanScore > computerScore) return 'human';
  if (computerScore > humanScore) return 'computer';
  return 'tie';
}

export function applyMove(state, direction) {
  if (isGameOver(state)) {
    throw new Error('Cannot apply move: game is already over');
  }

  const turn = state.currentTurn;
  const player = state.players[turn];
  const result = slide(state.board, player.position, direction, state.collected);
  if (result === null) {
    throw new Error(`Invalid move in direction ${direction} for ${turn}`);
  }

  // Copy collected and players so we never mutate the previous state.
  const nextCollected = new Set(state.collected);
  for (let i = 0; i < result.gems.length; i += 1) {
    nextCollected.add(result.gems[i]);
  }

  const nextPlayers = {
    human: state.players.human,
    computer: state.players.computer,
  };
  nextPlayers[turn] = {
    position: result.end,
    score: player.score + result.gemScore - result.penalty,
    movesLeft: player.movesLeft - 1,
  };

  const nextTurn = resolveNextTurn(
    state.board,
    nextPlayers,
    nextCollected,
    otherPlayer(turn)
  );

  const snapshot = {
    players: state.players,
    collected: state.collected,
    currentTurn: state.currentTurn,
  };

  const nextHistory = state.history.slice();
  nextHistory.push(snapshot);

  return {
    board: state.board,
    players: nextPlayers,
    collected: nextCollected,
    currentTurn: nextTurn,
    history: nextHistory,
  };
}

export function undoMove(state) {
  if (state.history.length === 0) {
    throw new Error('No moves to undo');
  }

  const lastIndex = state.history.length - 1;
  const previous = state.history[lastIndex];

  return {
    board: state.board,
    players: previous.players,
    collected: previous.collected,
    currentTurn: previous.currentTurn,
    history: state.history.slice(0, lastIndex),
  };
}
