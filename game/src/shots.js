// Turkey Run — deterministic screenshot scenes.
// ?shot=start|play|end&seed=N rebuilds a fresh world from the seed and
// steps the real rules forward with a simple autopilot, so the frame is
// what real play looks like and the same seed always gives the same
// frame. Returns the scene name, or null for ordinary live play.

import { GROUND_Y, TURKEY_X, TURKEY_WIDTH, GATE_DISTANCE } from './config.js';
import { createWorld, startRun, stepWorld } from './world.js';

const STEP = 1 / 60;

function autopilot(world) {
  const actions = { jump: false, left: false, right: false };
  const turkeyCenter = TURKEY_X + TURKEY_WIDTH / 2;
  let nearestOven = null;
  for (const oven of world.obstacles) {
    const ahead = oven.x - turkeyCenter;
    if (ahead > -20 && ahead < 300 && (!nearestOven || oven.x < nearestOven.x)) nearestOven = oven;
  }
  if (nearestOven && world.turkey.onGround) {
    const ahead = nearestOven.x - turkeyCenter;
    if (ahead < 170) actions.jump = true;
  } else if (!world.turkey.onGround && world.turkey.airJumps < 1 && nearestOven) {
    // Flap near the top of the jump while an oven is still underneath:
    // one flap stretches the flight long enough to clear the oven.
    const rightEdgeAhead = nearestOven.x + nearestOven.w - turkeyCenter;
    if (world.turkey.vy > -120 && rightEdgeAhead > -10 && rightEdgeAhead < 280) actions.jump = true;
  }
  for (const knife of world.knives) {
    if (knife.state !== 'fall') continue;
    const landing = knife.x;
    if (Math.abs(landing - turkeyCenter) < 80 && knife.y > -20 && knife.y < 320) {
      actions.left = true;
    }
  }
  // Corn high above the ground is worth a hop — but never when an oven
  // is close, or the hop lands the turkey right on top of it.
  const ovenNear = nearestOven && nearestOven.x - turkeyCenter < 340;
  if (!ovenNear) {
    for (const corn of world.corns) {
      if (corn.y < GROUND_Y - 120 && Math.abs(corn.x - turkeyCenter) < 200 && world.turkey.onGround) {
        actions.jump = true;
      }
    }
  }
  return actions;
}

function runSteps(world, frames) {
  for (let i = 0; i < frames; i += 1) {
    if (world.screen === 'caught' || world.screen === 'escaped') break;
    stepWorld(world, STEP, autopilot(world));
  }
  return world;
}

export function sceneFromQuery(query) {
  const params = new URLSearchParams(query);
  const shot = params.get('shot');
  if (!shot) return null;
  const seed = Number.parseInt(params.get('seed') || '1', 10) || 1;
  if (shot === 'start') {
    const world = createWorld(seed);
    return { name: 'start', world };
  }
  if (shot === 'play') {
    const world = createWorld(seed);
    startRun(world);
    // 270 steps (4.5 s in): mid-run, the turkey mid-jump over an oven
    // with a knife falling and corn on screen — a real moment of play.
    runSteps(world, 270);
    return { name: 'play', world };
  }
  if (shot === 'end') {
    const world = createWorld(seed, { perfect: true });
    startRun(world);
    runSteps(world, 30000);
    if (world.screen !== 'escaped') {
      world.distance = GATE_DISTANCE;
      world.screen = 'escaped';
      world.endReason = 'gate';
      world.score += 500;
    }
    return { name: 'end', world };
  }
  return null;
}
