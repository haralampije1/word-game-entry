// Letter Alchemy - Main Entry Point
// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), and the renderer paints what is there.
// The game moves between four screens: title, play, paused and game over.
// ?seed=N fixes the falling pattern. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.

import { STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_WORD, EVENT_REACTION, EVENT_LEVEL_UP, EVENT_OVER } from './world.js';
import { ACTION_CONFIRM, ACTION_ROTATE, ACTION_DROP, createInput } from './input.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = world.state.getBest();
  let accumulator = 0;
  let last = performance.now();

  // Screen readers (and anyone watching the page's text) hear the screen changes and each event.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    best = world.state.getBest();
    announce('Transmutation begins. Form words to unleash reactions!');
  }

  function endGame() {
    screen = SCREEN_OVER;
    if (world.state.score > best) {
      best = world.state.score;
      world.state.saveBest(best);
    }
    announce(`Transmutation failed. Score ${world.state.score}. Best ${best}.`);
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & (ACTION_ROTATE | ACTION_DROP) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Transmutation continues.');
    }
  }

  function step(dir, rotate, drop) {
    if (screen === SCREEN_TITLE) {
      world.step(STEP, 0, false, true);
      return;
    }
    const events = world.step(STEP, dir, rotate, drop);
    if (events & EVENT_OVER) endGame();
    else if (events & EVENT_WORD) {
      if (events & EVENT_REACTION) {
        announce(`Reaction! ${world.state.lastReactions.map(r => r.reaction.name).join(', ')}!`);
      } else {
        announce(`Word formed: ${world.state.lastWords.join(', ')}`);
      }
    } else if (events & EVENT_LEVEL_UP) {
      announce(`Level ${world.state.level} reached! Transmutation accelerates.`);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        const actions = input.takeActions();
        const dir = input.direction();
        const rotate = !!(actions & ACTION_ROTATE);
        const drop = !!(actions & ACTION_DROP);
        step(dir, rotate, drop);
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best);
  }

  // Leaving the tab pauses a running game
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused. The aether stills.');
    }
  });

  announce('Letter Alchemy. Press Space or click to begin transmutation.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();