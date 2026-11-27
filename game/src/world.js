// Turkey Run — the world: state, rules, spawning and collisions.
// The turkey runs right toward the forest gate while the farmer closes
// in from behind. Ovens sit on the ground, carving knives drop from
// above, corn is worth points, and the run ends caught or escaped.

import {
  CANVAS_WIDTH, GROUND_Y, TURKEY_X, TURKEY_WIDTH, TURKEY_HEIGHT,
  GRAVITY, JUMP_SPEED, FLAP_SPEED, RUN_SPEED, SPEED_MIN, SPEED_MAX,
  GATE_DISTANCE, START_LIVES, START_GAP, CATCH_GAP, STUMBLE_GAP_LOSS,
  GAP_RECOVERY, SCORE_CORN, SCORE_PER_METRE, SCORE_ESCAPE_BONUS,
  INVULNERABLE_SECONDS, KNIFE_FALL_SPEED, STAGES,
} from './config.js';
import { makeRandom, rangeRandom } from './random.js';

export function stageFor(distance) {
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distance < STAGES[i].until) return i;
  }
  return STAGES.length - 1;
}

export function createWorld(seed, options = {}) {
  const random = makeRandom(seed);
  const world = {
    seed,
    random,
    screen: 'title',
    time: 0,
    distance: 0,
    score: 0,
    lives: START_LIVES,
    gap: START_GAP,
    speedFactor: 1,
    stumble: 0,
    invulnerable: 0,
    spawnIn: 1.1,
    endDelay: 0,
    endReason: '',
    turkey: { feetY: GROUND_Y, vy: 0, airJumps: 0, onGround: true, runCycle: 0 },
    farmer: { bob: 0, knifeSwing: 0 },
    obstacles: [],
    knives: [],
    corns: [],
    particles: [],
    clouds: [],
    events: [],
    perfect: options.perfect === true,
  };
  for (let i = 0; i < 6; i += 1) {
    world.clouds.push({ x: random() * CANVAS_WIDTH, y: 30 + random() * 90, s: 0.6 + random() * 0.9 });
  }
  return world;
}

export function startRun(world) {
  world.screen = 'playing';
  world.time = 0;
  world.distance = 0;
  world.score = 0;
  world.lives = START_LIVES;
  world.gap = START_GAP;
  world.speedFactor = 1;
  world.stumble = 0;
  world.invulnerable = 0;
  world.spawnIn = 1.0;
  world.obstacles = [];
  world.knives = [];
  world.corns = [];
  world.particles = [];
  world.turkey.feetY = GROUND_Y;
  world.turkey.vy = 0;
  world.turkey.airJumps = 0;
  world.turkey.onGround = true;
  world.events.push('start');
}

export function currentSpeed(world) {
  let speed = RUN_SPEED * world.speedFactor;
  if (world.stumble > 0) speed *= 0.55;
  if (speed < SPEED_MIN) speed = SPEED_MIN;
  if (speed > SPEED_MAX) speed = SPEED_MAX;
  return speed;
}

function spawnPattern(world) {
  const stage = stageFor(world.distance);
  const roll = world.random();
  const ahead = CANVAS_WIDTH + 60;
  if (roll < 0.34) {
    world.obstacles.push({ kind: 'oven', x: ahead, w: 60, h: 58, hit: false });
    for (let i = 0; i < 3; i += 1) {
      world.corns.push({ x: ahead + 6 + i * 34, y: GROUND_Y - 150 - Math.abs(i - 1) * 22, r: 13, taken: false });
    }
  } else if (roll < 0.58) {
    const count = stage === 0 ? 1 : 2;
    for (let i = 0; i < count; i += 1) {
      world.knives.push({ x: ahead + i * 130 + rangeRandom(world.random, -30, 30), y: -50, vy: 0, aim: 0.65, state: 'aim' });
    }
    world.corns.push({ x: ahead + 180, y: GROUND_Y - 40, r: 13, taken: false });
  } else if (roll < 0.8) {
    for (let i = 0; i < 4; i += 1) {
      world.corns.push({ x: ahead + i * 44, y: GROUND_Y - 42, r: 13, taken: false });
    }
  } else {
    world.obstacles.push({ kind: 'oven', x: ahead, w: 60, h: 58, hit: false });
    if (stage > 0) {
      // The second oven sits a full jump-and-land clear of the first,
      // so the turkey can land and jump again instead of landing on it.
      world.obstacles.push({ kind: 'oven', x: ahead + 330, w: 60, h: 58, hit: false });
    }
    world.corns.push({ x: ahead + 110, y: GROUND_Y - 170, r: 13, taken: false });
  }
  const base = 1.15 - stage * 0.14;
  world.spawnIn = Math.max(0.72, base + rangeRandom(world.random, -0.12, 0.22));
}

function turkeyBox(world) {
  return {
    x: TURKEY_X,
    y: world.turkey.feetY - TURKEY_HEIGHT,
    w: TURKEY_WIDTH,
    h: TURKEY_HEIGHT,
  };
}

function boxesOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function burst(world, x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    world.particles.push({
      x, y,
      vx: rangeRandom(world.random, -140, 140),
      vy: rangeRandom(world.random, -220, -40),
      life: 0.6 + world.random() * 0.4,
      maxLife: 1,
      color,
    });
  }
}

function hurtTurkey(world, reason) {
  if (world.invulnerable > 0 || world.screen !== 'playing') return;
  world.lives -= 1;
  world.invulnerable = INVULNERABLE_SECONDS;
  world.stumble = 0.7;
  world.gap -= STUMBLE_GAP_LOSS;
  world.events.push('hit');
  burst(world, TURKEY_X + 32, world.turkey.feetY - 30, '#ffffff', 10);
  burst(world, TURKEY_X + 32, world.turkey.feetY - 30, '#8a5a2b', 8);
  if (world.lives <= 0 || world.gap <= CATCH_GAP) {
    world.screen = 'caught';
    world.endReason = world.gap <= CATCH_GAP ? 'farmer' : reason;
    world.endDelay = 0;
    world.events.push('caught');
  }
}

export function stepWorld(world, dt, actions) {
  world.events.length = 0;
  world.time += dt;
  for (const cloud of world.clouds) {
    cloud.x -= 12 * dt;
    if (cloud.x < -140) {
      cloud.x = CANVAS_WIDTH + 40;
      cloud.y = 30 + world.random() * 90;
    }
  }
  for (const particle of world.particles) {
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 500 * dt;
    particle.life -= dt;
  }
  world.particles = world.particles.filter((p) => p.life > 0);

  if (world.screen === 'title') {
    world.turkey.runCycle += dt * 6;
    if (actions.jump) startRun(world);
    return world;
  }
  if (world.screen === 'caught' || world.screen === 'escaped') {
    world.endDelay += dt;
    world.farmer.bob += dt * 4;
    if (actions.jump && world.endDelay > 0.8) {
      const fresh = createWorld(world.seed + 1, { perfect: world.perfect });
      Object.assign(world, fresh);
      startRun(world);
    }
    return world;
  }

  if (actions.left) world.speedFactor = 0.8;
  else if (actions.right) world.speedFactor = 1.14;
  else world.speedFactor = 1;

  const speed = currentSpeed(world);
  world.distance += speed * dt * 0.14;
  world.score += speed * dt * 0.14 * SCORE_PER_METRE;
  world.turkey.runCycle += dt * (8 + speed * 0.02);
  world.farmer.bob += dt * 9;
  world.farmer.knifeSwing += dt * 3;
  if (world.stumble > 0) world.stumble -= dt;
  if (world.invulnerable > 0) world.invulnerable -= dt;
  if (world.perfect) {
    if (world.gap < 90) world.gap = 90;
  } else if (world.gap < START_GAP) {
    world.gap = Math.min(START_GAP, world.gap + GAP_RECOVERY * dt);
  }

  if (actions.jump) {
    if (world.turkey.onGround) {
      world.turkey.vy = -JUMP_SPEED;
      world.turkey.onGround = false;
      world.turkey.airJumps = 0;
      world.events.push('flap');
    } else if (world.turkey.airJumps < 1) {
      world.turkey.vy = -FLAP_SPEED;
      world.turkey.airJumps += 1;
      world.events.push('flap');
      burst(world, TURKEY_X + 10, world.turkey.feetY - 10, '#e8e0c8', 5);
    }
  }
  world.turkey.vy += GRAVITY * dt;
  world.turkey.feetY += world.turkey.vy * dt;
  if (world.turkey.feetY >= GROUND_Y) {
    world.turkey.feetY = GROUND_Y;
    world.turkey.vy = 0;
    world.turkey.onGround = true;
    world.turkey.airJumps = 0;
  }

  world.spawnIn -= dt;
  if (world.spawnIn <= 0 && world.distance < GATE_DISTANCE - 260) spawnPattern(world);

  const box = turkeyBox(world);
  for (const oven of world.obstacles) {
    oven.x -= speed * dt;
    if (!oven.hit && boxesOverlap(box, { x: oven.x, y: GROUND_Y - oven.h, w: oven.w, h: oven.h })) {
      oven.hit = true;
      hurtTurkey(world, 'oven');
    }
  }
  world.obstacles = world.obstacles.filter((o) => o.x > -140);

  for (const knife of world.knives) {
    if (knife.state === 'aim') {
      knife.aim -= dt;
      knife.x -= speed * dt * 0.35;
      if (knife.aim <= 0) knife.state = 'fall';
    } else {
      knife.vy = KNIFE_FALL_SPEED;
      knife.y += knife.vy * dt;
      knife.x -= speed * dt * 0.25;
    }
    if (boxesOverlap(box, { x: knife.x - 9, y: knife.y, w: 18, h: 52 })) {
      knife.y = 99999;
      hurtTurkey(world, 'knife');
    }
  }
  world.knives = world.knives.filter((k) => k.y < GROUND_Y + 80);

  for (const corn of world.corns) {
    corn.x -= speed * dt;
    if (!corn.taken && Math.abs(corn.x - (TURKEY_X + 32)) < 42 && Math.abs(corn.y - (world.turkey.feetY - 28)) < 46) {
      corn.taken = true;
      world.score += SCORE_CORN;
      world.events.push('corn');
      burst(world, corn.x, corn.y, '#ffd23f', 7);
    }
  }
  world.corns = world.corns.filter((c) => !c.taken && c.x > -60);

  if (world.distance >= GATE_DISTANCE) {
    world.screen = 'escaped';
    world.endReason = 'gate';
    world.score += SCORE_ESCAPE_BONUS;
    world.endDelay = 0;
    world.events.push('escaped');
    burst(world, TURKEY_X + 32, world.turkey.feetY - 40, '#ffd23f', 16);
  }
  return world;
}
