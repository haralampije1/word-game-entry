// Letter Alchemy - Screenshot Staging
// The screenshot scenes behind ?shot=start|play|end. Each one sets up the grid to show
// the game in a specific state: title screen, mid-play with words forming, game over.

import { FIELD, STEP } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './render.js';
import { EVENT_WORD, EVENT_REACTION } from './world.js';

const START_STEPS = 60;   // 1 second at title
const PLAY_STEPS = 300;   // 5 seconds of play
const END_STEPS = 60;     // 1 second at game over

const PLAY_SEED = 424242;  // Fixed seed for consistent play scene
const END_SEED = 999999;   // Fixed seed for consistent end scene

/** Autopilot for play scene: moves to form words, rotates for reactions */
function playAutopilot(state, step) {
  if (!state.currentPiece || state.currentPiece.landed) return { dir: 0, rotate: false, drop: false };

  const cols = FIELD.gridCols;
  const rows = FIELD.gridRows;
  const piece = state.currentPiece;
  const grid = state.grid;

  // Simple strategy: try to place letters to form words
  // Look at the column below and adjacent columns
  const targetCol = piece.x;
  let bestCol = targetCol;
  let bestScore = -1;

  for (let c = 0; c < cols; c++) {
    // Check if column c is valid (no collision at top)
    let valid = true;
    for (let r = 0; r < rows; r++) {
      if (grid[r * cols + c]) { valid = false; break; }
    }
    if (!valid) continue;

    // Score based on potential word formation
    let score = 0;
    // Check horizontal neighbors
    for (let dc = -2; dc <= 2; dc++) {
      const nc = c + dc;
      if (nc >= 0 && nc < cols && grid[(rows-1) * cols + nc]) score += 2;
      if (nc >= 0 && nc < cols && grid[(rows-2) * cols + nc]) score += 1;
    }
    // Prefer center columns
    score += 3 - Math.abs(c - cols/2);

    if (score > bestScore) {
      bestScore = score;
      bestCol = c;
    }
  }

  const dir = bestCol > piece.x ? 1 : bestCol < piece.x ? -1 : 0;

  // Occasionally rotate for reactions
  const rotate = (step % 90) === 0;

  return { dir, rotate, drop: false };
}

/** Autopilot for end scene: just let pieces stack up */
function endAutopilot(state, step) {
  return { dir: 0, rotate: false, drop: false };
}

/**
 * Set `world` to the named scene (start, play or end) and return the
 * screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();

  if (name !== 'play' && name !== 'end') {
    // Start scene: title screen
    for (let i = 0; i < START_STEPS; i++) world.step(STEP, 0, 0, true);
    return { screen: SCREEN_TITLE, best: world.state.getBest() };
  }

  if (name === 'play') {
    // Play scene: mid-game with words and reactions visible
    // Use a fixed sequence to create a nice looking board
    const fixedRandom = () => {
      let seed = PLAY_SEED;
      return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    };
    const fixedWorld = world;
    // We'll manually set up a nice board instead of simulating
    setupPlayScene(fixedWorld.state);
    return { screen: SCREEN_PLAY, best: fixedWorld.state.getBest() };
  }

  // End scene: game over
  const endRandom = () => {
    let seed = END_SEED;
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  // Simulate a game that ends
  for (let i = 0; i < END_STEPS; i++) {
    const actions = endAutopilot(world.state, i);
    if (world.step(STEP, actions.dir, actions.rotate, actions.drop) & EVENT_OVER) break;
  }
  return { screen: SCREEN_OVER, best: world.state.getBest() };
}

/** Manually set up a visually appealing play scene */
function setupPlayScene(state) {
  const cols = FIELD.gridCols;
  const rows = FIELD.gridRows;
  const grid = state.grid;

  // Clear grid
  for (let i = 0; i < grid.length; i++) grid[i] = null;

  // Create a nice board with words "FIRE", "WATER", "EARTH", "AIR" visible
  // Row 13 (near bottom): FIRE
  const wordData = [
    { word: 'FIRE', row: 13, startCol: 2, elements: ['FIRE', 'WATER', 'EARTH', 'AIR'] },
    { word: 'WATER', row: 11, startCol: 6, elements: ['WATER', 'EARTH', 'AIR', 'FIRE', 'WATER'] },
    { word: 'EARTH', row: 9, startCol: 1, elements: ['EARTH', 'AIR', 'FIRE', 'WATER', 'EARTH'] },
    { word: 'AIR', row: 7, startCol: 8, elements: ['AIR', 'FIRE', 'WATER'] },
    { word: 'LAVA', row: 5, startCol: 4, elements: ['FIRE', 'EARTH', 'AIR', 'WATER'] },
    { word: 'STEAM', row: 3, startCol: 5, elements: ['WATER', 'FIRE', 'EARTH', 'AIR', 'WATER'] },
  ];

  const elemMap = { 'FIRE': 0, 'WATER': 1, 'EARTH': 2, 'AIR': 3 };

  for (const wd of wordData) {
    for (let i = 0; i < wd.word.length; i++) {
      const c = wd.startCol + i;
      if (c >= 0 && c < cols) {
        const r = wd.row;
        if (r >= 0 && r < rows) {
          grid[r * cols + c] = {
            letter: wd.word[i],
            element: elemMap[wd.elements[i]] || 0,
          };
        }
      }
    }
  }

  // Add some scattered letters
  const scattered = [
    { r: 14, c: 0, l: 'T', e: 1 }, { r: 14, c: 13, l: 'S', e: 2 },
    { r: 12, c: 0, l: 'M', e: 3 }, { r: 12, c: 13, l: 'N', e: 0 },
    { r: 10, c: 0, l: 'P', e: 1 }, { r: 10, c: 13, l: 'L', e: 2 },
    { r: 8, c: 0, l: 'K', e: 3 }, { r: 8, c: 13, l: 'O', e: 0 },
    { r: 6, c: 0, l: 'Q', e: 1 }, { r: 6, c: 13, l: 'V', e: 2 },
    { r: 4, c: 0, l: 'X', e: 3 }, { r: 4, c: 13, l: 'Z', e: 0 },
  ];
  for (const s of scattered) {
    if (s.r >= 0 && s.r < rows && s.c >= 0 && s.c < cols) {
      grid[s.r * cols + s.c] = { letter: s.l, element: s.e };
    }
  }

  // Set up a falling piece
  state.currentPiece = {
    letter: 'A',
    element: 0, // FIRE
    x: 6,
    y: -1,
    targetX: 6,
    targetY: -1,
    falling: true,
    landed: false,
  };
  state.nextPiece = {
    letter: 'E',
    element: 1, // WATER
    x: 0,
    y: 0,
    targetX: 0,
    targetY: 0,
    falling: false,
    landed: false,
  };
  state.score = 12450;
  state.level = 3;
  state.wordsThisLevel = 2;
  state.fallTimer = 0;
  state.fallInterval = 1.8;
  state.lastWords = ['FIRE', 'WATER'];
  state.lastReactions = [
    { reaction: { name: 'Steam', icon: '💨', bonus: 500, color: '#ffffff' }, word: 'FIRE', bonus: 500, pair: '0,1' },
    { reaction: { name: 'Lava', icon: '🌋', bonus: 800, color: '#ff8800' }, word: 'LAVA', bonus: 800, pair: '0,2' },
  ];
  state.shake = 0;
}