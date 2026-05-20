export const RINGS = 4;
export const SECTORS = 4;
export const COLORS = ['Red', 'Yellow', 'Green', 'Blue'];

// Game modes
export const GAME_MODE = {
  MAIN:    'main',    // each ring AND sector has all 4 colors
  RINGS:   'rings',  // bonus: each ring is a single color
  SECTORS: 'sectors',// bonus: each sector is a single color
};

export const GAME_MODE_LABELS = {
  [GAME_MODE.MAIN]:    'Classic',
  [GAME_MODE.RINGS]:   'Bonus: Rings',
  [GAME_MODE.SECTORS]: 'Bonus: Sectors',
};

export const GAME_MODE_DESCRIPTIONS = {
  [GAME_MODE.MAIN]:    'Each ring and each sector must contain all 4 colors.',
  [GAME_MODE.RINGS]:   'Each concentric ring must be a single color.',
  [GAME_MODE.SECTORS]: 'Each sector (slice) must be a single color.',
};

export const STORAGE_KEY_PREFIX = 'chromaring_';