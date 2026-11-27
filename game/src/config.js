// Turkey Run — tuning constants for the farmyard escape.
// One place holds every number the world and renderer share, so a
// balance change never needs a hunt through the drawing code.

export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 540;
export const GROUND_Y = 452;
export const HORIZON_Y = 150;

export const TURKEY_X = 190;
export const TURKEY_WIDTH = 64;
export const TURKEY_HEIGHT = 56;
export const GRAVITY = 2000;
export const JUMP_SPEED = 700;
export const FLAP_SPEED = 600;

export const RUN_SPEED = 300;
export const SPEED_MIN = 235;
export const SPEED_MAX = 345;
export const GATE_DISTANCE = 2400;
export const START_LIVES = 3;
export const START_GAP = 170;
export const CATCH_GAP = 26;
export const STUMBLE_GAP_LOSS = 58;
export const GAP_RECOVERY = 9;

export const SCORE_CORN = 25;
export const SCORE_PER_METRE = 1;
export const SCORE_ESCAPE_BONUS = 500;
export const INVULNERABLE_SECONDS = 1.4;
export const KNIFE_FALL_SPEED = 520;

export const STAGES = [
  { until: 800, name: 'THE FARMYARD', skyTop: '#ffd98a', skyBottom: '#fff3c4', hill: '#8fbf5a', ground: '#c98f4e' },
  { until: 1600, name: 'THE KITCHEN YARD', skyTop: '#ffb37a', skyBottom: '#ffe9b8', hill: '#7fae4e', ground: '#b57a3e' },
  { until: Number.POSITIVE_INFINITY, name: 'THE FOREST EDGE', skyTop: '#a8d8a0', skyBottom: '#e8f5c8', hill: '#4f8f4a', ground: '#9a7438' },
];

export const PALETTE = {
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6e4520',
  turkeyHead: '#c98d5f',
  turkeyBeak: '#e8a13a',
  turkeyWattle: '#c0392b',
  tailOuter: '#b5651d',
  tailInner: '#e8a13a',
  farmerShirt: '#3e6fb0',
  farmerOveralls: '#2e4a6b',
  farmerHat: '#d9b36c',
  ovenBody: '#5a5a66',
  ovenGlow: '#ff7b2f',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#4a2c14',
  corn: '#ffd23f',
  cornHusk: '#5da24a',
  gateWood: '#7a4a21',
  leaf: '#3f7d3a',
};
