import { RINGS, SECTORS, COLORS, GAME_MODE } from '../constants';

/**
 * Deep clone a 2D grid.
 */
export function cloneGrid(grid) {
  return grid.map(row => [...row]);
}

/**
 * Swap two pieces in a grid (mutates a clone).
 * Each piece is { ring, sector }.
 */
export function swapPieces(grid, a, b) {
  const next = cloneGrid(grid);
  const tmp = next[a.ring][a.sector];
  next[a.ring][a.sector] = next[b.ring][b.sector];
  next[b.ring][b.sector] = tmp;
  return next;
}

/**
 * Check win condition depending on game mode.
 */
export function checkWin(grid, mode) {
  switch (mode) {
    case GAME_MODE.MAIN:
      return checkMainWin(grid);
    case GAME_MODE.RINGS:
      return checkRingsWin(grid);
    case GAME_MODE.SECTORS:
      return checkSectorsWin(grid);
    default:
      return false;
  }
}

/** Classic: each ring and each sector has all 4 colors exactly once. */
function checkMainWin(grid) {
  // Check rings
  for (let r = 0; r < RINGS; r++) {
    if (new Set(grid[r]).size !== 4) return false;
    for (const c of COLORS) if (!grid[r].includes(c)) return false;
  }
  // Check sectors
  for (let s = 0; s < SECTORS; s++) {
    const col = [grid[0][s], grid[1][s], grid[2][s], grid[3][s]];
    if (new Set(col).size !== 4) return false;
  }
  return true;
}

/** Bonus Rings: each ring is a single uniform color. */
function checkRingsWin(grid) {
  for (let r = 0; r < RINGS; r++) {
    if (new Set(grid[r]).size !== 1) return false;
  }
  return true;
}

/** Bonus Sectors: each sector is a single uniform color. */
function checkSectorsWin(grid) {
  for (let s = 0; s < SECTORS; s++) {
    const col = [grid[0][s], grid[1][s], grid[2][s], grid[3][s]];
    if (new Set(col).size !== 1) return false;
  }
  return true;
}

/**
 * Convert a numeric grid (from puzzle JSON, values 1–4) to a color grid.
 */
export function numericToColorGrid(numericGrid) {
  return numericGrid.map(row =>
    row.map(val => COLORS[val - 1])
  );
}

/**
 * Returns a label string for a piece position, e.g. "Ring 2, Sector 3"
 */
export function pieceLabel(ring, sector) {
  const ringNames = ['Inner', '2nd', '3rd', 'Outer'];
  const sectorNames = ['Top', 'Right', 'Bottom', 'Left'];
  return `${ringNames[ring]} ring, ${sectorNames[sector]} sector`;
}