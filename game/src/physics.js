'use strict';
/* Scrapyard Skyline — tiny verlet physics engine, written for this game.
   Points carry position + previous position; sticks hold pairs together;
   overstretched sticks snap, which is what makes towers collapse. */

const SKY_GRAVITY = 0.34;

function skyMakeWorld(width, height) {
  return {
    width, height,
    groundY: height - 96,
    gravity: SKY_GRAVITY,
    wind: 0,
    points: [],
    sticks: [],
    broken: [],      // burst particles from snapped sticks
    time: 0,
  };
}

function skyAddPoint(world, x, y, radius, fixed, color) {
  const p = { x, y, px: x, py: y, r: radius, fixed: !!fixed, color: color || '#c8d4de', dead: false };
  world.points.push(p);
  return p;
}

function skyAddStick(world, a, b, opts) {
  opts = opts || {};
  const dx = b.x - a.x, dy = b.y - a.y;
  const s = {
    a, b,
    rest: Math.sqrt(dx * dx + dy * dy) || 1,
    maxStrain: opts.maxStrain || 0.38,
    color: opts.color || '#8fa3b5',
    width: opts.width || 3,
    broken: false,
    kind: opts.kind || 'stick',
  };
  world.sticks.push(s);
  return s;
}

function skyRemovePoint(world, p) {
  p.dead = true;
  for (const s of world.sticks) if (s.a === p || s.b === p) s.broken = true;
}

/* One physics step: integrate, relax constraints, collide, snap weak joints. */
function skyStep(world) {
  world.time++;
  const g = world.gravity;
  const pts = world.points;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (p.dead || p.fixed) continue;
    const vx = (p.x - p.px) * 0.995 + world.wind * 0.02;
    const vy = (p.y - p.py) * 0.995;
    p.px = p.x; p.py = p.y;
    p.x += vx;
    p.y += vy + g;
  }
  for (let iter = 0; iter < 4; iter++) {
    for (const s of world.sticks) {
      if (s.broken) continue;
      const dx = s.b.x - s.a.x, dy = s.b.y - s.a.y;
      const d = Math.sqrt(dx * dx + dy * dy) || 0.0001;
      const diff = (d - s.rest) / d;
      const wA = s.a.fixed ? 0 : 1, wB = s.b.fixed ? 0 : 1;
      const w = wA + wB;
      if (w === 0) continue;
      const off = diff * 0.5;
      s.a.x += dx * off * (wA / w);
      s.a.y += dy * off * (wA / w);
      s.b.x -= dx * off * (wB / w);
      s.b.y -= dy * off * (wB / w);
      // strain check: a stick stretched past its limit snaps
      const strain = Math.abs(d - s.rest) / s.rest;
      if (strain > s.maxStrain) {
        s.broken = true;
        for (let k = 0; k < 6; k++) {
          world.broken.push({
            x: (s.a.x + s.b.x) / 2, y: (s.a.y + s.b.y) / 2,
            vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3,
            life: 26, color: '#ffb347',
          });
        }
      }
    }
    // point-point collisions (cheap O(n^2); yards stay under ~400 points)
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      if (a.dead) continue;
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j];
        if (b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        const min = a.r + b.r;
        const d2 = dx * dx + dy * dy;
        if (d2 > 0.01 && d2 < min * min) {
          const d = Math.sqrt(d2);
          const push = (min - d) / d * 0.5;
          if (!a.fixed) { a.x -= dx * push; a.y -= dy * push; }
          if (!b.fixed) { b.x += dx * push; b.y += dy * push; }
        }
      }
    }
  }
  // ground + walls
  for (const p of pts) {
    if (p.dead) continue;
    if (p.y + p.r > world.groundY) {
      p.y = world.groundY - p.r;
      p.px = p.x - (p.x - p.px) * 0.4; // ground friction
    }
    if (p.x - p.r < 0) p.x = p.r;
    if (p.x + p.r > world.width) p.x = world.width - p.r;
    if (p.y - p.r < 0) p.y = p.r;
  }
  // burst particles
  for (const b of world.broken) { b.x += b.vx; b.y += b.vy; b.vy += 0.2; b.life--; }
  world.broken = world.broken.filter((b) => b.life > 0);
}

/* Radial blast: throws every loose point away from (x, y). */
function skyExplode(world, x, y, power) {
  for (const p of world.points) {
    if (p.dead || p.fixed) continue;
    const dx = p.x - x, dy = p.y - y;
    const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const f = Math.max(0, power - d) / power;
    p.px = p.x - (dx / d) * f * 16;
    p.py = p.y - (dy / d) * f * 16;
  }
  for (let k = 0; k < 14; k++) {
    world.broken.push({
      x, y, vx: (Math.random() - 0.5) * 9, vy: (Math.random() - 0.5) * 9 - 2,
      life: 30, color: k % 2 ? '#ff6b35' : '#ffc23d',
    });
  }
}

/* Tallest surviving structure height above ground, in "floors" of 46px. */
function skySkylineHeight(world) {
  let top = world.groundY;
  for (const p of world.points) if (!p.dead && p.y < top) top = p.y;
  return Math.max(0, Math.round((world.groundY - top) / 46));
}

function skyLiveSticks(world) {
  let n = 0;
  for (const s of world.sticks) if (!s.broken) n++;
  return n;
}
