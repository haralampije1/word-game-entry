// Letter Alchemy - Renderer
// Drawing only: the world's state and the current screen in, pixels out. The 1280x720 playfield
// is scaled to fit the window and centred. Grid, falling pieces, reactions, HUD, panels.
// Text that holds a number is rebuilt only when the number changes.

import { FIELD, PALETTE, FONT, MONO_FONT, ELEMENTS } from './config.js';
import { EVENT_WORD, EVENT_REACTION, EVENT_LEVEL_UP, EVENT_OVER } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const GRID_OFFSET_X = (FIELD.width - FIELD.gridCols * FIELD.cellSize) / 2;
const GRID_OFFSET_Y = (FIELD.height - FIELD.gridRows * FIELD.cellSize) / 2;

function cachedLabel(prefix) {
  let value = -1;
  let text = '';
  return function label(next) {
    if (next !== value) {
      value = next;
      text = prefix + next;
    }
    return text;
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  const scoreLabel = cachedLabel('');
  const levelLabel = cachedLabel('LEVEL ');
  const fonts = new Map();

  function getFont(size, mono = false) {
    const key = `${size}:${mono}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${mono ? MONO_FONT : FONT}`);
    return fonts.get(key);
  }

  function text(value, x, y, size, color, align = 'left', baseline = 'alphabetic', mono = false) {
    context.font = getFont(size, mono);
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = baseline;
    context.fillText(value, x, y);
  }

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  function drawGrid(state) {
    const { grid } = state;
    const cols = FIELD.gridCols;
    const rows = FIELD.gridRows;
    const cell = FIELD.cellSize;

    // Grid background
    context.fillStyle = PALETTE.gridBg;
    roundRect(context, GRID_OFFSET_X - 4, GRID_OFFSET_Y - 4, cols * cell + 8, rows * cell + 8, 8);
    context.fill();

    // Grid lines
    context.strokeStyle = PALETTE.gridLine;
    context.lineWidth = 1;
    for (let r = 0; r <= rows; r++) {
      const y = GRID_OFFSET_Y + r * cell;
      context.beginPath();
      context.moveTo(GRID_OFFSET_X, y);
      context.lineTo(GRID_OFFSET_X + cols * cell, y);
      context.stroke();
    }
    for (let c = 0; c <= cols; c++) {
      const x = GRID_OFFSET_X + c * cell;
      context.beginPath();
      context.moveTo(x, GRID_OFFSET_Y);
      context.lineTo(x, GRID_OFFSET_Y + rows * cell);
      context.stroke();
    }

    // Placed letters
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cellData = grid[r * cols + c];
        if (!cellData) continue;
        const x = GRID_OFFSET_X + c * cell + 2;
        const y = GRID_OFFSET_Y + r * cell + 2;
        const w = cell - 4;
        const h = cell - 4;

        const elem = ELEMENTS[Object.keys(ELEMENTS)[cellData.element]];
        // Cell background with element color
        context.fillStyle = elem.bg;
        roundRect(context, x, y, w, h, 6);
        context.fill();

        // Glow effect for element
        context.shadowColor = elem.glow;
        context.shadowBlur = 8;
        context.fillStyle = elem.text;
        context.font = getFont(24, true);
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(cellData.letter, x + w / 2, y + h / 2);
        context.shadowBlur = 0;
      }
    }
  }

  function drawFallingPiece(state) {
    const piece = state.currentPiece;
    if (!piece || piece.landed) return;

    const x = GRID_OFFSET_X + piece.x * FIELD.cellSize + 2;
    const y = GRID_OFFSET_Y + piece.y * FIELD.cellSize + 2;
    const w = FIELD.cellSize - 4;
    const h = FIELD.cellSize - 4;

    // Piece position (interpolated)
    const interpX = GRID_OFFSET_X + piece.targetX * FIELD.cellSize + 2;
    const interpY = GRID_OFFSET_Y + piece.y * FIELD.cellSize + 2;

    const elem = ELEMENTS[Object.keys(ELEMENTS)[piece.element]];

    // Falling piece with glow
    context.shadowColor = elem.glow;
    context.shadowBlur = 12;
    context.fillStyle = elem.bg;
    roundRect(context, interpX, y, w, h, 6);
    context.fill();
    context.shadowBlur = 0;

    context.fillStyle = elem.text;
    context.font = getFont(26, true);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(piece.letter, interpX + w / 2, y + h / 2);

    // Element symbol below
    context.font = getFont(14);
    context.fillText(elem.symbol, interpX + w / 2, y + h + 16);
  }

  function drawNextPiece(state) {
    if (!state.nextPiece) return;
    const piece = state.nextPiece;

    const container = document.getElementById('nextLetters');
    if (!container) return;

    const elem = ELEMENTS[Object.keys(ELEMENTS)[piece.element]];
    const span = document.createElement('span');
    span.style.background = elem.bg;
    span.style.color = elem.text;
    span.textContent = piece.letter;
    container.innerHTML = '';
    container.appendChild(span);
  }

  function drawReactions(state) {
    const container = document.getElementById('reactions');
    if (!container || !state.lastReactions || state.lastReactions.length === 0) return;

    container.innerHTML = '';
    for (const reaction of state.lastReactions) {
      const div = document.createElement('div');
      div.className = 'reaction-pop';
      div.innerHTML = `<div class="icon">${reaction.reaction.icon}</div><div class="text">${reaction.reaction.name} +${reaction.bonus}</div>`;
      container.appendChild(div);
    }
    // Clear after animation
    setTimeout(() => {
      if (state.lastReactions) state.lastReactions = [];
    }, 1200);
  }

  function drawHud(state) {
    context.textBaseline = 'top';
    text(scoreLabel(state.score), 24, 20, 32, PALETTE.gold, 'left');
    text(levelLabel(state.level), FIELD.width / 2, 20, 24, '#88ccff', 'center');
  }

  function drawPanel(title, lines, prompt) {
    const panelW = 460;
    const lineH = 36;
    const padding = 32;
    const height = padding * 2 + lines.length * lineH + 60;
    const x = (FIELD.width - panelW) / 2;
    const y = (FIELD.height - height) / 2;

    context.fillStyle = PALETTE.panel;
    context.strokeStyle = PALETTE.panelBorder;
    context.lineWidth = 2;
    roundRect(context, x, y, panelW, height, 16);
    context.fill();
    context.stroke();

    context.textBaseline = 'alphabetic';
    text(title, FIELD.width / 2, y + 60, 36, PALETTE.gold, 'center');
    for (let i = 0; i < lines.length; i++) {
      text(lines[i], FIELD.width / 2, y + padding + i * lineH, 18, PALETTE.muted, 'center');
    }
    text(prompt, FIELD.width / 2, y + height - 40, 20, PALETTE.goldGlow, 'center');
  }

  const TITLE_LINES = ['Form words from falling elemental letters', 'Trigger alchemical reactions for big bonuses!'];
  const PAUSED_LINES = ['The letters pause in the aether...'];
  const OVER_LINES = ['The transmutation collapsed', ''];

  function draw(state, screen, best) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);

    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);

    // Screen shake
    if (state.shake > 0) {
      const shakeX = (Math.random() - 0.5) * state.shake * 20;
      const shakeY = (Math.random() - 0.5) * state.shake * 20;
      context.translate(shakeX, shakeY);
    }

    drawGrid(state);
    drawFallingPiece(state);
    drawHud(state);

    if (screen === SCREEN_TITLE) {
      drawPanel('Letter Alchemy', TITLE_LINES, 'Press Space or click to begin');
      return;
    }
    if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', PAUSED_LINES, 'Press Space to resume');
      return;
    }
    if (screen === SCREEN_OVER) {
      OVER_LINES[1] = `Final Score: ${state.score}  |  Best: ${best}`;
      drawPanel('Transmutation Failed', OVER_LINES, 'Press Space to try again');
      return;
    }

    // Draw reactions overlay
    drawReactions(state);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}