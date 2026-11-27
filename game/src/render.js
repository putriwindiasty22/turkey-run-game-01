// Turkey Run — the renderer: every pixel is drawn here with canvas 2D.
// Autumn farmyard, kitchen yard, then the forest edge; the turkey, the
// farmer on its tail, ovens, knives, corn, HUD, title and end screens.

import {
  CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, TURKEY_X, TURKEY_WIDTH,
  TURKEY_HEIGHT, GATE_DISTANCE, PALETTE, STAGES,
} from './config.js';
import { stageFor } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, world) {
  const stage = STAGES[stageFor(world.distance)];
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(1, stage.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, GROUND_Y + 2);
  ctx.fillStyle = '#fff2b0';
  ctx.beginPath();
  ctx.arc(830, 74, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (const cloud of world.clouds) {
    ctx.beginPath();
    ctx.ellipse(cloud.x, cloud.y, 46 * cloud.s, 16 * cloud.s, 0, 0, Math.PI * 2);
    ctx.ellipse(cloud.x + 30 * cloud.s, cloud.y + 6, 30 * cloud.s, 12 * cloud.s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = stage.hill;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.quadraticCurveTo(240, GROUND_Y - 96, 520, GROUND_Y - 18);
  ctx.quadraticCurveTo(760, GROUND_Y - 70, CANVAS_WIDTH, GROUND_Y - 26);
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function drawFarmProps(ctx, world) {
  const offset = (world.distance * 42) % 180;
  ctx.strokeStyle = '#7a4a21';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y - 52);
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y - 52);
  ctx.moveTo(0, GROUND_Y - 28);
  ctx.lineTo(CANVAS_WIDTH, GROUND_Y - 28);
  ctx.stroke();
  ctx.fillStyle = '#8a5a2b';
  for (let x = -offset; x < CANVAS_WIDTH + 60; x += 90) {
    ctx.fillRect(x, GROUND_Y - 62, 8, 62);
  }
  const barnX = 700 - ((world.distance * 42) % 1500);
  if (barnX > -220 && barnX < CANVAS_WIDTH) {
    ctx.fillStyle = '#a63d2f';
    ctx.fillRect(barnX, GROUND_Y - 150, 190, 150);
    ctx.fillStyle = '#7e2c20';
    ctx.beginPath();
    ctx.moveTo(barnX - 12, GROUND_Y - 148);
    ctx.lineTo(barnX + 95, GROUND_Y - 218);
    ctx.lineTo(barnX + 202, GROUND_Y - 148);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f3e2c7';
    ctx.fillRect(barnX + 72, GROUND_Y - 92, 46, 92);
    ctx.strokeStyle = '#7e2c20';
    ctx.lineWidth = 3;
    ctx.strokeRect(barnX + 72, GROUND_Y - 92, 46, 92);
  }
}

function drawGround(ctx, world) {
  const stage = STAGES[stageFor(world.distance)];
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_WIDTH, CANVAS_HEIGHT - GROUND_Y);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  const offset = (world.distance * 42) % 64;
  for (let x = -offset; x < CANVAS_WIDTH; x += 64) {
    ctx.fillRect(x, GROUND_Y + 26, 34, 5);
    ctx.fillRect(x + 18, GROUND_Y + 58, 26, 5);
  }
  const progress = Math.min(1, world.distance / GATE_DISTANCE);
  if (progress > 0.86 || world.screen === 'escaped') {
    const gateX = CANVAS_WIDTH - 130 - (1 - progress) * 500;
    drawGate(ctx, Math.max(120, gateX), GROUND_Y);
  }
}

function drawGate(ctx, x, groundY) {
  ctx.fillStyle = PALETTE.leaf;
  ctx.beginPath();
  ctx.arc(x - 30, groundY - 150, 52, 0, Math.PI * 2);
  ctx.arc(x + 110, groundY - 150, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.gateWood;
  ctx.fillRect(x - 8, groundY - 132, 14, 132);
  ctx.fillRect(x + 84, groundY - 132, 14, 132);
  ctx.fillRect(x - 16, groundY - 138, 122, 14);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FOREST GATE', x + 45, groundY - 146);
  ctx.textAlign = 'left';
}

function drawCorn(ctx, corn, time) {
  const bob = Math.sin(time * 3 + corn.x * 0.05) * 3;
  ctx.save();
  ctx.translate(corn.x, corn.y + bob);
  ctx.fillStyle = PALETTE.cornHusk;
  ctx.beginPath();
  ctx.moveTo(-12, 4);
  ctx.quadraticCurveTo(-20, 14, -8, 16);
  ctx.lineTo(-4, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.corn;
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 15, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9a400';
  ctx.lineWidth = 1.5;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-6 + i * 6, -10);
    ctx.lineTo(-6 + i * 6, 10);
    ctx.stroke();
  }
  ctx.restore();
}

function drawOven(ctx, oven, time) {
  const flicker = Math.sin(time * 11 + oven.x) * 3;
  ctx.fillStyle = 'rgba(255,123,47,0.35)';
  ctx.beginPath();
  ctx.ellipse(oven.x + oven.w / 2, GROUND_Y + 6, oven.w / 2 + 12, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ovenBody;
  roundRect(ctx, oven.x, GROUND_Y - oven.h, oven.w, oven.h, 8);
  ctx.fill();
  ctx.fillStyle = '#2c2c34';
  roundRect(ctx, oven.x + 8, GROUND_Y - oven.h + 10, oven.w - 16, 30, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.ovenGlow;
  ctx.beginPath();
  ctx.moveTo(oven.x + 16, GROUND_Y - oven.h + 36);
  ctx.quadraticCurveTo(oven.x + 24, GROUND_Y - oven.h + 8 + flicker, oven.x + 34, GROUND_Y - oven.h + 36);
  ctx.quadraticCurveTo(oven.x + 44, GROUND_Y - oven.h + 12 - flicker, oven.x + 54, GROUND_Y - oven.h + 36);
  ctx.quadraticCurveTo(oven.x + 62, GROUND_Y - oven.h + 20, oven.x + 70, GROUND_Y - oven.h + 36);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c8c8d2';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(oven.x + 18 + i * 20, GROUND_Y - 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HOT!', oven.x + oven.w / 2, GROUND_Y - oven.h - 10);
  ctx.textAlign = 'left';
}

function drawKnife(ctx, knife, time) {
  const glint = 0.6 + Math.sin(time * 8) * 0.4;
  if (knife.state === 'aim') {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(knife.x, GROUND_Y + 8, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', knife.x, knife.y + 96);
    ctx.textAlign = 'left';
  }
  ctx.save();
  ctx.translate(knife.x, knife.y + 26);
  ctx.rotate(0.12);
  ctx.fillStyle = PALETTE.knifeHandle;
  roundRect(ctx, -6, -26, 12, 20, 4);
  ctx.fill();
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.lineTo(8, -6);
  ctx.lineTo(0, 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = `rgba(255,255,255,${glint})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.lineTo(2, 18);
  ctx.stroke();
  ctx.restore();
}

export function drawTurkey(ctx, world) {
  const turkey = world.turkey;
  const blink = world.invulnerable > 0 && Math.floor(world.time * 12) % 2 === 0;
  if (blink) ctx.globalAlpha = 0.35;
  const legSwing = Math.sin(turkey.runCycle) * (turkey.onGround ? 9 : 2);
  const bodyY = turkey.feetY - 30;
  ctx.save();
  ctx.translate(TURKEY_X + TURKEY_WIDTH / 2, bodyY);
  ctx.fillStyle = PALETTE.tailOuter;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.42);
    ctx.beginPath();
    ctx.ellipse(-26, -6, 20, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.tailInner;
    ctx.beginPath();
    ctx.ellipse(-26, -6, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.tailOuter;
    ctx.restore();
  }
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, 22);
  ctx.lineTo(-6 + legSwing, 30);
  ctx.moveTo(8, 22);
  ctx.lineTo(8 - legSwing, 30);
  ctx.stroke();
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-4, 2, 18, 12, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(26, -26, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(36, -28);
  ctx.lineTo(48, -24);
  ctx.lineTo(36, -20);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(34, -16, 4, 7, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(29, -29, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawFarmer(ctx, world) {
  const gap = world.gap;
  const x = TURKEY_X - gap;
  if (x < -120) return;
  const bob = Math.sin(world.farmer.bob) * 4;
  const y = GROUND_Y + bob * 0.3;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#2e4a6b';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-8, -34);
  ctx.lineTo(-8 + Math.sin(world.farmer.bob) * 8, 0);
  ctx.moveTo(8, -34);
  ctx.lineTo(8 - Math.sin(world.farmer.bob) * 8, 0);
  ctx.stroke();
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-14, -72, 30, 42);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-16, -92, 34, 24);
  ctx.fillStyle = '#e8b98a';
  ctx.beginPath();
  ctx.arc(2, -104, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(2, -114, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-12, -128, 28, 16);
  ctx.fill();
  const swing = Math.sin(world.farmer.knifeSwing) * 0.5;
  ctx.save();
  ctx.translate(22, -84);
  ctx.rotate(0.7 + swing);
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.fillRect(-3, -30, 6, 30);
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-4, 0, 8, 10);
  ctx.restore();
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(6, -106, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (world.screen === 'playing') {
    ctx.fillStyle = '#c0392b';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FARMER!', Math.max(x + 2, 48), GROUND_Y - 140);
    ctx.textAlign = 'left';
  }
}

function drawHud(ctx, world) {
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  roundRect(ctx, 12, 12, 330, 74, 10);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 24, 40);
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`${Math.floor(world.distance)} m  ·  ${STAGES[stageFor(world.distance)].name}`, 24, 64);
  ctx.fillStyle = '#c0392b';
  for (let i = 0; i < 3; i += 1) {
    const filled = i < world.lives;
    ctx.beginPath();
    const hx = 372 + i * 30;
    ctx.moveTo(hx, 44);
    ctx.bezierCurveTo(hx - 12, 30, hx - 22, 40, hx, 54);
    ctx.bezierCurveTo(hx + 22, 40, hx + 12, 30, hx, 44);
    ctx.fillStyle = filled ? '#e74c3c' : 'rgba(255,255,255,0.25)';
    ctx.fill();
  }
  const progress = Math.min(1, world.distance / GATE_DISTANCE);
  ctx.fillStyle = 'rgba(20,16,8,0.55)';
  roundRect(ctx, CANVAS_WIDTH - 262, 12, 250, 30, 8);
  ctx.fill();
  ctx.fillStyle = '#3f7d3a';
  roundRect(ctx, CANVAS_WIDTH - 252, 20, 230 * progress, 14, 6);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FOREST GATE', CANVAS_WIDTH - 137, 31);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('SPACE / CLICK: flap  ·  ← →: pace  ·  M: sound', 12, CANVAS_HEIGHT - 14);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20,14,6,0.72)';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd23f';
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 16);
  ctx.stroke();
}

function drawTitle(ctx, world) {
  panel(ctx, 180, 92, 600, 330);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 64px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TURKEY RUN!', CANVAS_WIDTH / 2, 172);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Escape Thanksgiving dinner!', CANVAS_WIDTH / 2, 210);
  ctx.font = '19px sans-serif';
  ctx.fillText('Outrun the farmer, jump the hot oven,', CANVAS_WIDTH / 2, 252);
  ctx.fillText('dodge the falling carving knives, grab the corn', CANVAS_WIDTH / 2, 278);
  ctx.fillText('and reach the forest gate to escape.', CANVAS_WIDTH / 2, 304);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('Press SPACE or CLICK to start', CANVAS_WIDTH / 2, 352);
  ctx.fillStyle = '#fff3c4';
  ctx.font = '16px sans-serif';
  ctx.fillText('Arrows / WASD to pace · Space to flap twice · M to mute', CANVAS_WIDTH / 2, 388);
  ctx.textAlign = 'left';
}

function drawEnd(ctx, world) {
  const escaped = world.screen === 'escaped';
  panel(ctx, 210, 110, 540, 300);
  ctx.fillStyle = escaped ? '#7ddc7d' : '#ff8a7a';
  ctx.font = 'bold 58px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', CANVAS_WIDTH / 2, 190);
  ctx.fillStyle = '#fff3c4';
  ctx.font = 'bold 21px sans-serif';
  const line = escaped
    ? 'You reached the forest gate — no dinner tonight!'
    : world.endReason === 'farmer'
      ? 'The farmer caught up with his carving knife!'
      : world.endReason === 'knife'
        ? 'A falling carving knife ended the run!'
        : 'The hot oven stopped your escape!';
  ctx.fillText(line, CANVAS_WIDTH / 2, 232);
  ctx.font = '20px sans-serif';
  ctx.fillText(`Score ${Math.floor(world.score)}  ·  Distance ${Math.floor(world.distance)} m`, CANVAS_WIDTH / 2, 272);
  ctx.fillText(`Corn is worth 25 · Escape bonus 500`, CANVAS_WIDTH / 2, 300);
  ctx.fillStyle = '#ffd23f';
  ctx.font = 'bold 23px sans-serif';
  ctx.fillText('Press SPACE or CLICK to run again', CANVAS_WIDTH / 2, 352);
  ctx.textAlign = 'left';
}

export function drawScene(ctx, world) {
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawSky(ctx, world);
  drawFarmProps(ctx, world);
  drawGround(ctx, world);
  for (const corn of world.corns) drawCorn(ctx, corn, world.time);
  for (const oven of world.obstacles) drawOven(ctx, oven, world.time);
  for (const knife of world.knives) drawKnife(ctx, knife, world.time);
  for (const particle of world.particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.fillRect(particle.x - 3, particle.y - 3, 6, 6);
  }
  ctx.globalAlpha = 1;
  drawTurkey(ctx, world);
  drawFarmer(ctx, world);
  if (world.screen === 'playing' || world.screen === 'caught' || world.screen === 'escaped') drawHud(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world);
  if (world.screen === 'caught' || world.screen === 'escaped') drawEnd(ctx, world);
}
