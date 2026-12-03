// Letter Alchemy - Game Configuration
// Every tuning number and colour in one place. The playfield is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, gridRows: 16, gridCols: 14, cellSize: 44 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Element types with their colors and symbols */
export const ELEMENTS = {
  FIRE:    { id: 0, name: 'Fire',    color: '#ff4444', glow: '#ff8800', symbol: '🜂', bg: '#ff4444', text: '#fff' },
  WATER:   { id: 1, name: 'Water',   color: '#4488ff', glow: '#44aaff', symbol: '🜄', bg: '#4488ff', text: '#fff' },
  EARTH:   { id: 2, name: 'Earth',   color: '#44ff88', glow: '#88ff88', symbol: '🜃', bg: '#44ff88', text: '#0d0d14' },
  AIR:     { id: 3, name: 'Air',     color: '#aaaaff', glow: '#ccccff', symbol: '🜁', bg: '#aaaaff', text: '#0d0d14' },
};

/** Element reactions: when two different elements combine in a word, they react */
export const REACTIONS = {
  // Fire + Water = Steam (clears row)
  '0,1': { name: 'Steam',    effect: 'CLEAR_ROW',    color: '#ffffff', bonus: 500,  icon: '💨', desc: 'Steam clears the row!' },
  '1,0': { name: 'Steam',    effect: 'CLEAR_ROW',    color: '#ffffff', bonus: 500,  icon: '💨', desc: 'Steam clears the row!' },
  // Earth + Air = Dust (clears column)
  '2,3': { name: 'Dust',     effect: 'CLEAR_COL',    color: '#ccccaa', bonus: 500,  icon: '💨', desc: 'Dust clears the column!' },
  '3,2': { name: 'Dust',     effect: 'CLEAR_COL',    color: '#ccccaa', bonus: 500,  icon: '💨', desc: 'Dust clears the column!' },
  // Fire + Earth = Lava (clears 3x3 area)
  '0,2': { name: 'Lava',     effect: 'CLEAR_AREA',   color: '#ff8800', bonus: 800,  icon: '🌋', desc: 'Lava erupts!' },
  '2,0': { name: 'Lava',     effect: 'CLEAR_AREA',   color: '#ff8800', bonus: 800,  icon: '🌋', desc: 'Lava erupts!' },
  // Water + Air = Mist (clears adjacent)
  '1,3': { name: 'Mist',     effect: 'CLEAR_ADJ',    color: '#aaccff', bonus: 600,  icon: '🌫️', desc: 'Mist spreads!' },
  '3,1': { name: 'Mist',     effect: 'CLEAR_ADJ',    color: '#aaccff', bonus: 600,  icon: '🌫️', desc: 'Mist spreads!' },
};

/** Letter distribution (Scrabble-like frequencies) */
export const LETTER_POOL = [
  'A','A','A','A','A','A','A','A','A',  // 9
  'B','B',                               // 2
  'C','C',                               // 2
  'D','D','D','D',                       // 4
  'E','E','E','E','E','E','E','E','E','E','E','E', // 12
  'F','F',                               // 2
  'G','G','G',                           // 3
  'H','H',                               // 2
  'I','I','I','I','I','I','I','I','I',   // 9
  'J',                                   // 1
  'K',                                   // 1
  'L','L','L','L',                       // 4
  'M','M',                               // 2
  'N','N','N','N','N','N',               // 6
  'O','O','O','O','O','O','O','O',       // 8
  'P','P',                               // 2
  'Q',                                   // 1
  'R','R','R','R','R','R',               // 6
  'S','S','S','S',                       // 4
  'T','T','T','T','T','T',               // 6
  'U','U','U','U',                       // 4
  'V','V',                               // 2
  'W','W',                               // 2
  'X',                                   // 1
  'Y','Y',                               // 2
  'Z',                                   // 1
];

/** Minimum word length to trigger transmutation */
export const MIN_WORD_LEN = 3;

/** Base score per letter in a word */
export const BASE_LETTER_SCORE = 50;

/** Score multiplier per word length */
export const WORD_LEN_MULTIPLIER = { 3: 1.0, 4: 1.3, 5: 1.6, 6: 2.0, 7: 2.5, 8: 3.0 };

/** Fall speed progression */
export const FALL = {
  initialInterval: 2.5,
  minInterval: 0.6,
  intervalDecay: 0.92,
  speedPerLevel: 0.15,
};

/** Level progression */
export const LEVEL = {
  wordsPerLevel: 5,
  maxLevel: 20,
};

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'letter-alchemy.best';

/** Palette */
export const PALETTE = {
  backdrop: '#0d0d14',
  gridBg: '#151522',
  gridLine: '#2a2a44',
  panel: 'rgba(13,13,20,0.95)',
  panelBorder: '#3a3a5c',
  text: '#e8e8f0',
  muted: '#8899bb',
  gold: '#ffd700',
  goldGlow: '#ffaa00',
};

/** Font */
export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const MONO_FONT = '"Courier New", monospace';