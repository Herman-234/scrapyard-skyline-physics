'use strict';
/* Scrapyard Skyline — game logic: building, tools, trials, feats, rendering.
   Written from scratch for this entry. The yard is a 1280x800 canvas; the
   ground sits 96px from the bottom and a red pit-gap waits to be bridged. */

window.Skyline = (function () {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const W = 1280, H = 800;
  const world = skyMakeWorld(W, H);
  const GAP = { x0: 560, x1: 720 }; // the pit: parts must span it, not rest in it

  const state = {
    tool: 'beam',
    mode: 'build', // build | drag | erase
    engineer: 0,
    metEngineers: [0],
    placed: 0,
    snapped: 0,
    typesUsed: {},
    best: 0,
    trialsDone: {},
    featsDone: {},
    startTime: Date.now(),
    windOn: false,
    mouse: { x: 0, y: 0, down: false },
    dragPoint: null,
    vehicleStartX: null,
    maxPartY: H,
    flagTop: null,
    crateLift: 0,
    sessionParts: 0,
  };

  let audio = null;
  function beep(freq, dur) {
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = freq; o.type = 'square';
      g.gain.value = 0.05;
      o.connect(g); g.connect(audio.destination);
      o.start(); o.stop(audio.currentTime + dur);
    } catch (e) { /* sound is optional */ }
  }

  /* ---------- part builders: each part is points + sticks ---------- */
  function beamAt(x, y, horizontal) {
    const a = skyAddPoint(world, x - 46, y, 5, false, '#c8d4de');
    const b = skyAddPoint(world, x + 46, y, 5, false, '#c8d4de');
    skyAddStick(world, a, b, { color: '#8fa3b5', width: 5 });
    return [a, b];
  }
  function girderAt(x, y) {
    const pts = beamAt(x, y, true);
    const c = skyAddPoint(world, x, y - 16, 4, false, '#c8d4de');
    skyAddStick(world, pts[0], c, { color: '#6b7f92', width: 3 });
    skyAddStick(world, pts[1], c, { color: '#6b7f92', width: 3 });
    return pts;
  }
  function plankAt(x, y) {
    const a = skyAddPoint(world, x - 40, y, 4, false, '#e8c890');
    const b = skyAddPoint(world, x + 40, y, 4, false, '#e8c890');
    skyAddStick(world, a, b, { color: '#c89b5a', width: 4, maxStrain: 0.22 });
    return [a, b];
  }
  function wheelAt(x, y, r, motor) {
    const c = skyAddPoint(world, x, y, r, false, '#222');
    c.wheel = true; c.motor = !!motor;
    return [c];
  }
  function springAt(x, y) {
    const a = skyAddPoint(world, x - 30, y, 4, false, '#7ddb8a');
    const b = skyAddPoint(world, x + 30, y, 4, false, '#7ddb8a');
    skyAddStick(world, a, b, { color: '#7ddb8a', width: 3, maxStrain: 0.9, kind: 'spring' });
    return [a, b];
  }
  function ropeAt(x, y) {
    const a = skyAddPoint(world, x - 34, y, 3, false, '#e8dcc0');
    const b = skyAddPoint(world, x + 34, y, 3, false, '#e8dcc0');
    skyAddStick(world, a, b, { color: '#e8dcc0', width: 2, maxStrain: 0.95, kind: 'rope' });
    return [a, b];
  }
  function anchorAt(x, y) {
    const a = skyAddPoint(world, x, y, 6, true, '#ffd27d');
    const b = skyAddPoint(world, x, y - 26, 4, false, '#ffd27d');
    skyAddStick(world, a, b, { color: '#ffd27d', width: 4, maxStrain: 0.6 });
    return [a, b];
  }
  function balloonAt(x, y) {
    const c = skyAddPoint(world, x, y, 16, false, '#ff7d9c');
    c.balloon = true;
    const t = skyAddPoint(world, x, y + 34, 3, false, '#e8dcc0');
    skyAddStick(world, c, t, { color: '#e8dcc0', width: 2, maxStrain: 0.95, kind: 'rope' });
    return [c, t];
  }
  function rocketAt(x, y) {
    const a = skyAddPoint(world, x, y - 18, 5, false, '#ff6b35');
    const b = skyAddPoint(world, x, y + 18, 5, false, '#ff6b35');
    skyAddStick(world, a, b, { color: '#ff6b35', width: 5 });
    a.rocket = true;
    return [a, b];
  }
  function crateAt(x, y) {
    const s = 17;
    const pts = [
      skyAddPoint(world, x - s, y - s, 4, false, '#a9804f'),
      skyAddPoint(world, x + s, y - s, 4, false, '#a9804f'),
      skyAddPoint(world, x + s, y + s, 4, false, '#a9804f'),
      skyAddPoint(world, x - s, y + s, 4, false, '#a9804f'),
    ];
    for (let i = 0; i < 4; i++) skyAddStick(world, pts[i], pts[(i + 1) % 4], { color: '#a9804f', width: 4 });
    skyAddStick(world, pts[0], pts[2], { color: '#a9804f', width: 2 });
    skyAddStick(world, pts[1], pts[3], { color: '#a9804f', width: 2 });
    pts[0].crate = true;
    return pts;
  }
  function barrelAt(x, y) {
    const c = skyAddPoint(world, x, y, 15, false, '#4f8a6b');
    c.barrel = true;
    return [c];
  }
  function rampAt(x, y) {
    const a = skyAddPoint(world, x - 52, y + 20, 5, false, '#9a7bd9');
    const b = skyAddPoint(world, x + 52, y - 20, 5, false, '#9a7bd9');
    const c = skyAddPoint(world, x + 52, y + 20, 5, false, '#9a7bd9');
    skyAddStick(world, a, b, { color: '#9a7bd9', width: 5 });
    skyAddStick(world, b, c, { color: '#9a7bd9', width: 4 });
    skyAddStick(world, a, c, { color: '#9a7bd9', width: 3 });
    return [a, b, c];
  }
  function hingeAt(x, y) {
    const a = skyAddPoint(world, x - 26, y, 4, false, '#5ab8c9');
    const b = skyAddPoint(world, x + 26, y, 4, false, '#5ab8c9');
    skyAddStick(world, a, b, { color: '#5ab8c9', width: 3, maxStrain: 0.85, kind: 'hinge' });
    return [a, b];
  }
  function pistonAt(x, y) {
    const a = skyAddPoint(world, x - 34, y, 4, false, '#c9c95a');
    const b = skyAddPoint(world, x + 34, y, 4, false, '#c9c95a');
    skyAddStick(world, a, b, { color: '#c9c95a', width: 4, maxStrain: 0.7, kind: 'piston' });
    return [a, b];
  }
  function magnetAt(x, y) {
    const c = skyAddPoint(world, x, y, 10, false, '#e05a8a');
    c.magnet = true;
    return [c];
  }
  function flagAt(x, y) {
    const a = skyAddPoint(world, x, y + 20, 4, false, '#ffc23d');
    const b = skyAddPoint(world, x, y - 26, 4, false, '#ffc23d');
    skyAddStick(world, a, b, { color: '#ffc23d', width: 3, maxStrain: 0.6 });
    b.flag = true;
    return [a, b];
  }

  const BUILDERS = {
    beam: beamAt, girder: girderAt, plank: plankAt,
    wheel: (x, y) => wheelAt(x, y, 14, false),
    bigwheel: (x, y) => wheelAt(x, y, 24, false),
    motor: (x, y) => wheelAt(x, y, 14, true),
    spring: springAt, rope: ropeAt, anchor: anchorAt,
    balloon: balloonAt, rocket: rocketAt, crate: crateAt,
    barrel: barrelAt, ramp: rampAt, hinge: hingeAt,
    piston: pistonAt, magnet: magnetAt, flag: flagAt,
  };

  /* ---------- presets: vehicles and starter structures ---------- */
  function spawnCar(x, y) {
    const w1 = wheelAt(x - 34, y + 6, 15, false)[0];
    const w2 = wheelAt(x + 34, y + 6, 15, true)[0];
    const c1 = skyAddPoint(world, x - 40, y - 22, 5, false, '#d94f3d');
    const c2 = skyAddPoint(world, x + 40, y - 22, 5, false, '#d94f3d');
    const c3 = skyAddPoint(world, x, y - 44, 5, false, '#d94f3d');
    skyAddStick(world, c1, c2, { color: '#d94f3d', width: 5 });
    skyAddStick(world, c1, c3, { color: '#d94f3d', width: 4 });
    skyAddStick(world, c2, c3, { color: '#d94f3d', width: 4 });
    skyAddStick(world, c1, w1, { color: '#8fa3b5', width: 3 });
    skyAddStick(world, c2, w2, { color: '#8fa3b5', width: 3 });
    skyAddStick(world, c1, w2, { color: '#8fa3b5', width: 2 });
    skyAddStick(world, c2, w1, { color: '#8fa3b5', width: 2 });
    state.vehicleStartX = x;
    return [w1, w2, c1, c2, c3];
  }
  function spawnTower(x, baseY, floors) {
    let prev = null;
    for (let f = 0; f < floors; f++) {
      const y = baseY - f * 46;
      const a = skyAddPoint(world, x - 34, y, 5, false, '#c8d4de');
      const b = skyAddPoint(world, x + 34, y, 5, false, '#c8d4de');
      skyAddStick(world, a, b, { color: '#8fa3b5', width: 5 });
      if (prev) {
        skyAddStick(world, prev[0], a, { color: '#8fa3b5', width: 4 });
        skyAddStick(world, prev[1], b, { color: '#8fa3b5', width: 4 });
        skyAddStick(world, prev[0], b, { color: '#6b7f92', width: 2 });
        skyAddStick(world, prev[1], a, { color: '#6b7f92', width: 2 });
      }
      prev = [a, b];
    }
    return prev;
  }
  function spawnBridge() {
    let prev = null;
    for (let i = 0; i < 6; i++) {
      const x = GAP.x0 - 20 + i * 36;
      const a = skyAddPoint(world, x, world.groundY - 60, 4, false, '#c89b5a');
      const b = skyAddPoint(world, x, world.groundY - 110, 4, false, '#c89b5a');
      skyAddStick(world, a, b, { color: '#c89b5a', width: 4, maxStrain: 0.22 });
      if (prev) {
        skyAddStick(world, prev[0], a, { color: '#c89b5a', width: 4, maxStrain: 0.22 });
        skyAddStick(world, prev[1], b, { color: '#c89b5a', width: 3, maxStrain: 0.22 });
      }
      prev = [a, b];
    }
    return prev;
  }

  /* ---------- placement ---------- */
  function placePart(id, x, y) {
    const fn = BUILDERS[id];
    if (!fn) return;
    if (y > world.groundY - 8) y = world.groundY - 8;
    fn(x, y);
    state.placed++; state.sessionParts++;
    state.typesUsed[id] = true;
    if (id === 'flag') state.flagTop = y;
    beep(520, 0.06);
    checkFeats();
  }

  /* ---------- tools ---------- */
  function quake() {
    for (const p of world.points) {
      if (p.dead || p.fixed) continue;
      p.px = p.x - (Math.random() - 0.5) * 14;
    }
    toast('QUAKE! Hold on tight…');
    beep(140, 0.3);
  }
  function bomb(x, y) {
    skyExplode(world, x === undefined ? W / 2 : x, y === undefined ? world.groundY - 120 : y, 260);
    toast('BOOM!');
    beep(90, 0.4);
  }
  function clearYard() {
    world.points.length = 0; world.sticks.length = 0; world.broken.length = 0;
    state.vehicleStartX = null;
    toast('Yard cleared. Fresh scrap, fresh start.');
  }

  /* ---------- feats & trials ---------- */
  let toastTimer = null;
  function toast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg; el.style.display = 'block';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.style.display = 'none'; }, 2600);
  }
  function unlockFeat(id) {
    if (state.featsDone[id]) return;
    const f = SKY_FEATS.find((x) => x.id === id);
    if (!f) return;
    state.featsDone[id] = true;
    toast('FEAT UNLOCKED: ' + f.name + ' — ' + f.desc);
    beep(880, 0.12);
    renderPanel();
  }
  function completeTrial(id) {
    if (state.trialsDone[id]) return;
    const t = SKY_TRIALS.find((x) => x.id === id);
    if (!t) return;
    state.trialsDone[id] = true;
    toast('TRIAL COMPLETE: ' + t.name + '!');
    beep(990, 0.15);
    renderPanel();
    if (Object.keys(state.trialsDone).length >= 12) unlockFeat('f20');
  }
  function checkFeats() {
    const h = skySkylineHeight(world);
    if (h > state.best) state.best = h;
    if (state.placed >= 1) unlockFeat('f1');
    if (Object.keys(state.typesUsed).length >= 18) unlockFeat('f2');
    if (state.metEngineers.length >= 6) unlockFeat('f3');
    if (h >= 5) unlockFeat('f4');
    if (h >= 8) unlockFeat('f5');
    if (h >= 12) unlockFeat('f6');
    if (state.snapped >= 25) unlockFeat('f7');
    if (state.snapped >= 60) unlockFeat('f8');
    if (state.sessionParts >= 100) unlockFeat('f17');
    if (state.placed >= 5) completeTrial('t1');
    if (h >= 3) completeTrial('t2');
    if (h >= 6) completeTrial('t3');
    if (h >= 10) completeTrial('t4');
    if (h >= 12) completeTrial('t12');
    if (state.flagTop !== null && (world.groundY - state.flagTop) / 46 >= 8) completeTrial('t9');
    updateHud();
  }
  function checkTrialsTick() {
    const h = skySkylineHeight(world);
    // bridge: a live stick crosses the pit without touching pit floor
    let spans = false;
    for (const s of world.sticks) {
      if (s.broken) continue;
      const midX = (s.a.x + s.b.x) / 2, midY = (s.a.y + s.b.y) / 2;
      if (midX > GAP.x0 && midX < GAP.x1 && midY < world.groundY - 10) { spans = true; break; }
    }
    if (spans) { completeTrial('t5'); unlockFeat('f13'); }
    if (state.vehicleStartX !== null) {
      for (const p of world.points) {
        if (p.wheel && p.x - state.vehicleStartX > 300) { completeTrial('t6'); break; }
      }
    }
    if (world.broken.length === 0 && h >= 10 && skyLiveSticks(world) > 0) unlockFeat('f18');
    for (const p of world.points) {
      if (!p.dead && p.y < H - 400 - 96 + 40 && p.y < 360) { unlockFeat('f10'); break; }
    }
    if (Date.now() - state.startTime > 300000) unlockFeat('f19');
  }

  /* ---------- per-frame special behaviours ---------- */
  function tickSpecials() {
    for (const p of world.points) {
      if (p.dead) continue;
      if (p.balloon) { p.py = p.y + 0.55; } // balloons pull upward
      if (p.motor) { p.px = p.x - 1.6; }    // motor wheels drive right
      if (p.rocket) {
        p.py = p.y + 1.4;
        if (Math.random() < 0.3) world.broken.push({ x: p.x, y: p.y + 18, vx: (Math.random() - 0.5) * 2, vy: 3, life: 12, color: '#ff9d5c' });
      }
      if (p.magnet) {
        for (const q of world.points) {
          if (q === p || q.dead || q.fixed) continue;
          const dx = p.x - q.x, dy = p.y - q.y;
          const d = Math.sqrt(dx * dx + dy * dy) || 1;
          if (d < 120 && d > 24) { q.px = q.x - (dx / d) * 0.5; q.py = q.y - (dy / d) * 0.5; }
        }
      }
      if (p.crate) {
        const lift = world.groundY - p.y;
        if (lift > state.crateLift) state.crateLift = lift;
        if (state.crateLift > 200) { completeTrial('t10'); unlockFeat('f16'); }
      }
    }
    if (state.windOn) world.wind = Math.sin(world.time / 40) * 1.6;
    else world.wind = 0;
  }

  /* ---------- input ---------- */
  function canvasPos(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
  }
  function nearestPoint(x, y, maxD) {
    let best = null, bd = maxD;
    for (const p of world.points) {
      if (p.dead) continue;
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < bd) { bd = d; best = p; }
    }
    return best;
  }
  canvas.addEventListener('mousedown', (e) => {
    const pos = canvasPos(e);
    state.mouse.x = pos.x; state.mouse.y = pos.y; state.mouse.down = true;
    if (state.mode === 'erase') {
      const p = nearestPoint(pos.x, pos.y, 30);
      if (p) { skyRemovePoint(world, p); beep(220, 0.08); }
    } else if (state.mode === 'drag') {
      state.dragPoint = nearestPoint(pos.x, pos.y, 40);
    } else {
      placePart(state.tool, pos.x, pos.y);
    }
  });
  canvas.addEventListener('mousemove', (e) => {
    const pos = canvasPos(e);
    state.mouse.x = pos.x; state.mouse.y = pos.y;
    if (state.mouse.down && state.mode === 'drag' && state.dragPoint) {
      state.dragPoint.x = pos.x; state.dragPoint.y = pos.y;
      state.dragPoint.px = pos.x; state.dragPoint.py = pos.y;
    }
  });
  window.addEventListener('mouseup', () => { state.mouse.down = false; state.dragPoint = null; });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); bomb(state.mouse.x, state.mouse.y); }
    if (e.key === 'g' || e.key === 'G') { world.gravity = world.gravity > 0 ? 0 : SKY_GRAVITY; toast(world.gravity ? 'Gravity ON' : 'Gravity OFF — zero-G!'); if (!world.gravity) unlockFeat('f12'); }
    if (e.key === 'w' || e.key === 'W') { state.windOn = !state.windOn; toast(state.windOn ? 'Wind ON' : 'Wind OFF'); }
    if (e.key === 'x' || e.key === 'X') bomb(state.mouse.x, state.mouse.y);
  });

  /* ---------- toolbar & panel ---------- */
  const toolbar = document.getElementById('toolbar');
  function buildToolbar() {
    toolbar.innerHTML = '';
    for (const part of SKY_PARTS) {
      const b = document.createElement('button');
      b.className = 'tool' + (state.tool === part.id && state.mode === 'build' ? ' sel' : '');
      b.innerHTML = '<b>' + part.name + '</b><small>' + part.hint + '</small>';
      b.onclick = () => { state.tool = part.id; state.mode = 'build'; buildToolbar(); };
      toolbar.appendChild(b);
    }
    const sep = document.createElement('div'); sep.className = 'sep'; toolbar.appendChild(sep);
    const tools = [
      { label: 'DRAG', sub: 'move parts', fn: () => { state.mode = 'drag'; buildToolbar(); } },
      { label: 'ERASE', sub: 'remove part', fn: () => { state.mode = 'erase'; buildToolbar(); } },
      { label: 'CAR', sub: 'spawn vehicle', fn: () => { spawnCar(220, world.groundY - 40); toast('Car spawned — watch it roll!'); } },
      { label: 'TOWER', sub: '8-floor tower', fn: () => { spawnTower(980, world.groundY, 8); toast('Tower raised at the east yard!'); } },
      { label: 'BRIDGE', sub: 'span the gap', fn: () => { spawnBridge(); toast('Bridge kit dropped over the pit!'); } },
      { label: 'QUAKE', sub: 'shake test', fn: quake },
      { label: 'BOMB', sub: 'blast test', fn: () => bomb() },
      { label: 'WIND', sub: 'toggle wind', fn: () => { state.windOn = !state.windOn; toast(state.windOn ? 'Wind ON' : 'Wind OFF'); } },
      { label: 'CLEAR', sub: 'empty yard', fn: clearYard },
      { label: 'CREW', sub: 'engineers + feats', fn: () => { const p = document.getElementById('panel'); p.style.display = p.style.display === 'block' ? 'none' : 'block'; } },
    ];
    for (const t of tools) {
      const b = document.createElement('button');
      b.className = 'tool';
      b.innerHTML = '<b>' + t.label + '</b><small>' + t.sub + '</small>';
      b.onclick = t.fn;
      toolbar.appendChild(b);
    }
  }
  function renderPanel() {
    const p = document.getElementById('panel');
    let html = '<h3>CREW — 6 Engineers</h3><ul>';
    SKY_ENGINEERS.forEach((en, i) => {
      html += '<li class="' + (state.metEngineers.includes(i) ? 'done' : '') + '"><b style="color:' + en.color + '">' + en.name + '</b> — ' + en.role + '<br><span style="color:#9fb4c6">' + en.story + '</span> <a href="#" data-eng="' + i + '" style="color:#ffd27d">talk</a></li>';
    });
    html += '</ul><h3>COLLAPSE TRIALS — 12</h3><ul>';
    for (const t of SKY_TRIALS) html += '<li class="' + (state.trialsDone[t.id] ? 'done' : '') + '">' + (state.trialsDone[t.id] ? '✓ ' : '○ ') + '<b>' + t.name + '</b> — ' + t.desc + '</li>';
    html += '</ul><h3>FEATS — 20</h3><ul>';
    for (const f of SKY_FEATS) html += '<li class="' + (state.featsDone[f.id] ? 'done' : '') + '">' + (state.featsDone[f.id] ? '✓ ' : '○ ') + '<b>' + f.name + '</b> — ' + f.desc + '</li>';
    html += '</ul>';
    p.innerHTML = html;
    p.querySelectorAll('[data-eng]').forEach((a) => {
      a.onclick = (e) => {
        e.preventDefault();
        const i = +a.getAttribute('data-eng');
        state.engineer = i;
        if (!state.metEngineers.includes(i)) state.metEngineers.push(i);
        document.getElementById('engineer').textContent = 'Engineer: ' + SKY_ENGINEERS[i].name + ' (' + SKY_ENGINEERS[i].role + ')';
        toast(SKY_ENGINEERS[i].name + ': "' + SKY_ENGINEERS[i].story + '"');
        checkFeats();
      };
    });
  }
  function updateHud() {
    document.getElementById('statParts').textContent = 'Parts: ' + state.placed;
    document.getElementById('statScore').textContent = 'Skyline: ' + state.best + ' floors';
    document.getElementById('statFeats').textContent = 'Feats: ' + Object.keys(state.featsDone).length + '/20';
    document.getElementById('statTrials').textContent = 'Trials: ' + Object.keys(state.trialsDone).length + '/12';
  }

  /* ---------- render ---------- */
  function drawBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#22364e'); g.addColorStop(0.7, '#3a2c22'); g.addColorStop(1, '#241a12');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // sun + clouds
    ctx.fillStyle = '#ffd27d'; ctx.beginPath(); ctx.arc(1120, 90, 44, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    for (const [cx, cy, s] of [[220, 90, 1], [520, 60, 0.7], [860, 120, 0.85]]) {
      ctx.beginPath(); ctx.ellipse(cx, cy, 70 * s, 18 * s, 0, 0, 7); ctx.fill();
    }
    // distant crane silhouettes
    ctx.strokeStyle = '#16222e'; ctx.lineWidth = 10;
    for (const [x, hgt] of [[120, 260], [420, 320], [1080, 300]]) {
      ctx.beginPath(); ctx.moveTo(x, world.groundY); ctx.lineTo(x, world.groundY - hgt);
      ctx.lineTo(x + 150, world.groundY - hgt + 26); ctx.moveTo(x, world.groundY - hgt);
      ctx.lineTo(x - 60, world.groundY - hgt + 30); ctx.stroke();
    }
    // scrap piles
    ctx.fillStyle = '#2c2118';
    for (const [x, wdt, hgt] of [[60, 180, 46], [900, 220, 58], [1150, 130, 38]]) {
      ctx.beginPath(); ctx.moveTo(x, world.groundY); ctx.lineTo(x + wdt / 2, world.groundY - hgt); ctx.lineTo(x + wdt, world.groundY); ctx.closePath(); ctx.fill();
    }
    // ground
    ctx.fillStyle = '#4a3826'; ctx.fillRect(0, world.groundY, W, H - world.groundY);
    ctx.fillStyle = '#5d4832'; ctx.fillRect(0, world.groundY, W, 8);
    // the red pit gap
    ctx.fillStyle = '#3d0f0f'; ctx.fillRect(GAP.x0, world.groundY, GAP.x1 - GAP.x0, H - world.groundY);
    ctx.fillStyle = '#ff5a4d'; ctx.font = 'bold 12px Verdana';
    ctx.fillText('⚠ PIT — BRIDGE IT ⚠', GAP.x0 + 8, world.groundY + 24);
    // height ruler on the right
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.font = '11px Verdana';
    for (let f = 1; f <= 12; f++) {
      const y = world.groundY - f * 46;
      ctx.fillRect(W - 34, y, 24, 1);
      ctx.fillText(f + 'F', W - 30, y - 4);
    }
  }
  function drawWorld() {
    for (const s of world.sticks) {
      if (s.broken) continue;
      ctx.strokeStyle = s.color; ctx.lineWidth = s.width; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s.a.x, s.a.y); ctx.lineTo(s.b.x, s.b.y); ctx.stroke();
    }
    for (const p of world.points) {
      if (p.dead) continue;
      if (p.balloon) {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, 16, 20, 0, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.fillRect(p.x - 2, p.y + 18, 4, 6);
        continue;
      }
      if (p.wheel || p.barrel) {
        ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
        ctx.strokeStyle = p.motor ? '#ff6b35' : '#8fa3b5'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r - 3, 0, 7); ctx.stroke();
        ctx.strokeStyle = '#e8eef4'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.r * 0.8, p.y); ctx.stroke();
        continue;
      }
      if (p.magnet) {
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = 'bold 11px Verdana'; ctx.fillText('M', p.x - 4, p.y + 4);
        continue;
      }
      if (p.flag) {
        ctx.fillStyle = '#ffc23d';
        ctx.beginPath(); ctx.moveTo(p.x, p.y - 12); ctx.lineTo(p.x + 26, p.y - 5); ctx.lineTo(p.x, p.y + 2); ctx.closePath(); ctx.fill();
        continue;
      }
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
    }
    for (const b of world.broken) {
      ctx.globalAlpha = Math.max(0, b.life / 26);
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
      ctx.globalAlpha = 1;
    }
    // ghost preview of the selected part
    if (state.mode === 'build') {
      ctx.strokeStyle = 'rgba(255,194,61,.7)'; ctx.lineWidth = 2;
      ctx.strokeRect(state.mouse.x - 46, state.mouse.y - 10, 92, 20);
      ctx.fillStyle = 'rgba(255,194,61,.9)'; ctx.font = '11px Verdana';
      ctx.fillText(SKY_PARTS.find((p) => p.id === state.tool).name, state.mouse.x - 40, state.mouse.y - 16);
    }
  }
  function render() {
    drawBackground();
    drawWorld();
  }

  /* ---------- main loop ---------- */
  let lastSnapCheck = 0;
  function frame() {
    tickSpecials();
    const before = skyLiveSticks(world);
    skyStep(world);
    const after = skyLiveSticks(world);
    if (after < before) state.snapped += before - after;
    if (world.time % 30 === 0) { checkTrialsTick(); checkFeats(); }
    render();
    requestAnimationFrame(frame);
  }

  buildToolbar();
  renderPanel();
  updateHud();
  document.getElementById('engineer').textContent = 'Engineer: ' + SKY_ENGINEERS[0].name + ' (' + SKY_ENGINEERS[0].role + ')';
  // a friendly starter yard so the first screen is never empty
  spawnTower(180, world.groundY, 3);
  spawnCar(430, world.groundY - 40);
  requestAnimationFrame(frame);

  return {
    world, state, W, H, GAP,
    placePart, spawnCar, spawnTower, spawnBridge,
    quake, bomb, clearYard, completeTrial, unlockFeat,
    step: () => { tickSpecials(); skyStep(world); render(); },
    render,
  };
})();
