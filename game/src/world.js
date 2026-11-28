// Tom's Great Escape — the world: obstacles, pickups, zones, collisions.
// One job: what scrolls past Tom, and what happens when it touches him.
window.TGE = window.TGE || {};

TGE.World = (function () {
  const C = TGE.CONFIG;

  // Obstacle shapes: x is the left edge, w/h in pixels, ground-anchored unless noted.
  const KINDS = {
    fence:    { w: 26, h: 72,  yOff: 0,  score: 0 },
    pumpkin:  { w: 42, h: 36,  yOff: 0,  score: 0 },
    barrel:   { w: 46, h: 46,  yOff: 0,  score: 0 },
    oven:     { w: 96, h: 118, yOff: 0,  score: 0 },
    knife:    { w: 18, h: 150, yOff: 0,  slideUnder: true, score: 0 },
    haystack: { w: 84, h: 64,  yOff: 0,  hideSpot: true, score: 0 },
  };

  function zoneOf(distance) {
    return Math.min(2, Math.floor(distance / C.ZONE_LEN));
  }

  function create(rng) {
    return {
      rng: rng,
      obstacles: [],
      pickups: [],
      particles: [],
      floaters: [],
      nextSpawnX: 1100,
      distSinceHay: 0,
      knifePhase: 0,
    };
  }

  function spawnPattern(w, zone, speed) {
    const z = TGE.ZONES[zone];
    const rng = w.rng;
    const kind = rng.pick(z.obstacles);
    const x = w.nextSpawnX;
    const o = {
      kind: kind,
      x: x,
      w: KINDS[kind].w,
      h: KINDS[kind].h,
      passed: false,
      bob: rng.range(0, Math.PI * 2),
      slidePhase: rng.range(0, Math.PI * 2),
    };
    w.obstacles.push(o);
    // Corn arc over jumpable obstacles; a ground line sometimes.
    if (kind === 'fence' || kind === 'pumpkin' || kind === 'barrel') {
      const n = rng.int(3, 5);
      for (let i = 0; i < n; i++) {
        w.pickups.push({
          kind: 'corn',
          x: x - 30 + i * 26,
          y: C.GROUND_Y - 96 - Math.sin((i / (n - 1)) * Math.PI) * 46,
          taken: false,
        });
      }
    } else if (rng.chance(0.4)) {
      const n = rng.int(3, 4);
      for (let i = 0; i < n; i++) {
        w.pickups.push({ kind: 'corn', x: x + 130 + i * 30, y: C.GROUND_Y - 26, taken: false });
      }
    }
    // Golden feather, rare, floating high.
    if (rng.chance(0.12)) {
      w.pickups.push({ kind: 'feather', x: x + 260, y: C.GROUND_Y - 150, taken: false });
    }
    // Gravy boat shield, rarer still.
    if (rng.chance(0.07)) {
      w.pickups.push({ kind: 'gravy', x: x + 320, y: C.GROUND_Y - 60, taken: false });
    }
    const gap = rng.range(z.minGap, z.maxGap);
    w.nextSpawnX = x + o.w + gap;
    if (kind === 'haystack') w.distSinceHay = 0;
  }

  function update(w, dt, speed, distance, zone) {
    w.knifePhase += dt * 1.8;
    const dx = speed * dt;
    for (const o of w.obstacles) o.x -= dx;
    for (const p of w.pickups) p.x -= dx;
    w.nextSpawnX -= dx; // the spawn cursor scrolls with the world
    w.obstacles = w.obstacles.filter(function (o) { return o.x + o.w > -80; });
    w.pickups = w.pickups.filter(function (p) { return p.x > -40 && !p.taken; });
    w.distSinceHay += dx / 14; // approx metres
    // Keep spawning ahead of the screen.
    while (w.nextSpawnX < 1300) {
      // Guarantee a haystack now and then once the barnyard opens.
      if (zone >= 1 && w.distSinceHay > 700 && w.rng.chance(0.6)) {
        w.obstacles.push({
          kind: 'haystack', x: w.nextSpawnX, w: KINDS.haystack.w, h: KINDS.haystack.h,
          passed: false, bob: 0, slidePhase: 0,
        });
        w.nextSpawnX += KINDS.haystack.w + 320;
        w.distSinceHay = 0;
        continue;
      }
      spawnPattern(w, zone, speed);
    }
    // Particles and floating texts.
    for (const pt of w.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 900 * dt;
      pt.life -= dt;
    }
    w.particles = w.particles.filter(function (pt) { return pt.life > 0; });
    for (const f of w.floaters) { f.y -= 34 * dt; f.life -= dt; }
    w.floaters = w.floaters.filter(function (f) { return f.life > 0; });
  }

  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  // Knife blade tip: slides along its rail; low = blocks, high = slide under.
  function knifeBladeY(o, t) {
    // 0..1 : blade height above ground; slides down then up.
    const s = (Math.sin(t * 1.5 + o.slidePhase) + 1) / 2; // 0..1
    return C.GROUND_Y - 40 - s * 110; // tip y
  }

  function checkHits(w, player, state) {
    const pb = TGE.Turkey.box(player);
    const events = [];
    if (player.invulnT > 0 || player.hiding) return events;
    for (const o of w.obstacles) {
      if (o.kind === 'haystack') continue;
      let ob;
      if (o.kind === 'knife') {
        const tipY = knifeBladeY(o, w.knifePhase);
        // Blade hangs from above: its body spans from the rail (y=150) to the tip.
        ob = { x: o.x, y: 150, w: o.w, h: Math.max(10, tipY - 150) };
        // Sliding ducks under the blade only while the tip is high.
        if (player.sliding && tipY < C.GROUND_Y - 60) continue;
        if (tipY < C.GROUND_Y - 95) continue; // blade fully up: safe to run under
      } else {
        ob = { x: o.x, y: C.GROUND_Y - o.h, w: o.w, h: o.h };
      }
      if (overlaps(pb, ob)) {
        events.push({ type: 'hit', obstacle: o });
        break;
      }
    }
    // Pickups.
    for (const p of w.pickups) {
      if (p.taken) continue;
      const pr = { x: p.x - 14, y: p.y - 14, w: 28, h: 28 };
      if (overlaps(pb, pr)) {
        p.taken = true;
        events.push({ type: 'pickup', pickup: p });
      }
    }
    return events;
  }

  function nearestHaystack(w, player) {
    let best = null;
    let bestD = 130;
    for (const o of w.obstacles) {
      if (o.kind !== 'haystack') continue;
      const d = Math.abs(o.x + o.w / 2 - player.x);
      if (d < bestD) { bestD = d; best = o; }
    }
    return best;
  }

  function burst(w, x, y, color, n) {
    for (let i = 0; i < n; i++) {
      const a = w.rng.range(0, Math.PI * 2);
      const sp = w.rng.range(60, 260);
      w.particles.push({
        x: x, y: y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 120,
        life: w.rng.range(0.4, 0.9), color: color, r: w.rng.range(2, 5),
      });
    }
  }

  function floater(w, x, y, text, color) {
    w.floaters.push({ x: x, y: y, text: text, color: color || '#fff', life: 1.1 });
  }

  return {
    KINDS: KINDS, zoneOf: zoneOf, create: create, update: update,
    checkHits: checkHits, nearestHaystack: nearestHaystack,
    burst: burst, floater: floater, knifeBladeY: knifeBladeY,
  };
})();
