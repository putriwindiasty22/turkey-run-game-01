// Turkey Run — entry point: loop, screens and screenshot scenes.
// Live play runs on requestAnimationFrame; a ?shot= URL rebuilds one
// deterministic frame instead, so screenshots show real play.

import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { createWorld, stepWorld } from './world.js';
import { drawScene } from './render.js';
import { createInput } from './input.js';
import { createSound } from './sound.js';
import { sceneFromQuery } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const sound = createSound();
const input = createInput(canvas);
const scene = sceneFromQuery(window.location.search);

function playSoundsFor(world) {
  for (const event of world.events) {
    if (event === 'caught') sound.playEvent('caught');
    else if (event === 'escaped') sound.playEvent('escaped');
    else sound.playEvent(event);
  }
}

if (scene) {
  drawScene(ctx, scene.world);
  document.title = `Turkey Run — ${scene.name} scene`;
} else {
  const seed = (Date.now() % 2147483647) || 1;
  const world = createWorld(seed);
  let last = performance.now();

  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    sound.setMuted(input.state.muted);
    stepWorld(world, dt, input.actions());
    input.clearJump();
    playSoundsFor(world);
    drawScene(ctx, world);
    requestAnimationFrame(frame);
  }

  // The canvas keeps keyboard focus so Space never scrolls the page
  // away from the game while it is being played.
  canvas.tabIndex = 0;
  canvas.focus();

  window.addEventListener('pointerdown', () => sound.unlock(), { once: true });
  window.addEventListener('keydown', () => sound.unlock(), { once: true });
  drawScene(ctx, world);
  requestAnimationFrame(frame);
}

export { CANVAS_WIDTH, CANVAS_HEIGHT };
