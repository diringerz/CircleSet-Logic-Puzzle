import { STORAGE_KEY_PREFIX } from '../constants';

function key(date, mode) {
  return `${STORAGE_KEY_PREFIX}${date}_${mode}`;
}

/**
 * Save the game state for a specific date + mode.
 * state: { grid, history, moves, elapsedSeconds, solved, solvedAt }
 */
export function saveState(date, mode, state) {
  try {
    localStorage.setItem(key(date, mode), JSON.stringify(state));
  } catch (e) {
    console.warn('Failed to save game state:', e);
  }
}

/**
 * Load saved game state. Returns null if none exists.
 */
export function loadState(date, mode) {
  try {
    const raw = localStorage.getItem(key(date, mode));
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

/**
 * Returns true if the puzzle for this date+mode has been solved.
 */
export function isSolved(date, mode) {
  const state = loadState(date, mode);
  return state?.solved === true;
}

/**
 * Mark a puzzle as solved and record elapsed time.
 */
export function markSolved(date, mode, moves, elapsedSeconds) {
  const existing = loadState(date, mode) || {};
  saveState(date, mode, {
    ...existing,
    solved: true,
    moves,
    elapsedSeconds,
    solvedAt: new Date().toISOString(),
  });
}