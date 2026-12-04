// Boot and the one loop: input is read every frame, the world advances in fixed
// 1/60 s steps (several in a slow frame, none in a fast one), and the renderer
// paints what is there. The game moves between title, play, panels, events and
// the debrief; ?seed=N fixes the sky and the event deck.
//
// ?shot=cover|scan|harvest|atlas (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { STEP } from './config.js';
import { createGame, stepGame, drawState } from './game.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261204;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const errBox = document.getElementById('err');
const ctx = canvas.getContext('2d');

window.addEventListener('error', (event) => {
  if (errBox) errBox.textContent = `JS ERROR: ${event.message}`;
});

function runShot(name) {
  const state = createGame(seed);
  stageShot(name, state);
  let painted = 0;
  function paint() {
    drawState(ctx, state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const state = createGame(seed);
  const input = createInput(canvas);
  const audio = createAudio();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      stepGame(state, input, audio, STEP);
      accumulator -= STEP;
    }
    drawState(ctx, state);
    if (state.mode === 'play') {
      announce(`Sol ${state.clock.sol}, fuel ${Math.round(state.fuel)}, ${state.foundCount} of 14 discoveries.`);
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state.mode === 'play') state.mode = 'paused';
  });

  announce('Starlight Cartographer. Press Enter or click to launch.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
