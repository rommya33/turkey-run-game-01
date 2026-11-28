// Tom's Great Escape — game loop, state machine, HUD data and test hooks.
// One job: own the state, run the update/render loop, and expose
// render_game_to_text + advanceTime for automated play-testing.
window.TGE = window.TGE || {};

TGE.Main = (function () {
  const C = TGE.CONFIG;

  function loadBest() {
    try {
      const v = parseFloat(window.localStorage.getItem('tge-best') || '0');
      return Number.isFinite(v) ? v : 0;
    } catch (e) { return 0; }
  }

  function saveBest(v) {
    try { window.localStorage.setItem('tge-best', String(v)); } catch (e) { /* offline-safe */ }
  }

  function createState() {
    return {
      mode: 'title',
      time: 0,
      elapsed: 0,
      distance: 0,
      score: 0,
      pickupPts: 0,
      zonePts: 0,
      best: loadBest(),
      speed: 0,
      gap: C.GAP_START,
      zone: 0,
      scrollX: 0,
      shake: 0,
      banner: null,
      muted: false,
      showHelp: false,
      hoverId: null,
      buttons: [],
      nearHay: false,
      seed: (Date.now() % 2147483647) || 1,
      rng: TGE.makeRng(12345),
      player: TGE.Turkey.create(),
      farmer: TGE.Farmer.create(),
      world: TGE.World.create(TGE.makeRng(12345)),
      breakdown: { distancePts: 0, pickupPts: 0, zonePts: 0 },
      gobbleIn: 5,
    };
  }

  function startRun(S, seed) {
    const sd = seed || ((Date.now() % 2147483647) || 1);
    S.seed = sd;
    S.rng = TGE.makeRng(sd);
    S.mode = 'play';
    S.distance = 0;
    S.score = 0;
    S.pickupPts = 0;
    S.zonePts = 0;
    S.elapsed = 0;
    S.speed = C.BASE_SPEED;
    S.gap = C.GAP_START;
    S.zone = 0;
    S.scrollX = 0;
    S.shake = 0;
    S.banner = { text: 'RUN, TOM!', sub: 'The farmer is coming — go!', t: 2.2 };
    S.player = TGE.Turkey.create();
    S.farmer = TGE.Farmer.create();
    S.world = TGE.World.create(S.rng);
    S.gobbleIn = 4;
    TGE.Audio.unlock();
    TGE.Audio.gobble();
  }

  function endRun(S, won) {
    S.mode = won ? 'escaped' : 'caught';
    S.speed = 0;
    S.breakdown = {
      distancePts: Math.floor(S.distance) * C.SCORE_PER_M,
      pickupPts: S.pickupPts,
      zonePts: S.zonePts,
    };
    S.score = S.breakdown.distancePts + S.pickupPts + S.zonePts;
    if (S.distance > S.best) {
      S.best = S.distance;
      saveBest(S.best);
    }
    if (won) {
      TGE.Audio.win();
      for (let i = 0; i < 40; i++) {
        TGE.World.burst(S.world, 480 + (S.rng.next() - 0.5) * 500, 200 + S.rng.next() * 160, ['#ffd94d', '#e83a2a', '#7ac74f', '#2e5aa8'][i % 4], 1);
      }
    } else {
      TGE.Audio.caught();
    }
  }

  function showBanner(S, text, sub, dur) {
    S.banner = { text: text, sub: sub || '', t: dur || 2.0 };
  }

  function applyHit(S) {
    const p = S.player;
    if (p.shield) {
      p.shield = false;
      p.invulnT = C.INVULN_TIME;
      S.gap = Math.max(0, S.gap - 0.10);
      TGE.World.floater(S.world, p.x + 20, p.y - 90, 'SHIELD!', '#fff3c4');
      TGE.Audio.shield();
      return;
    }
    S.gap -= C.GAP_HIT;
    p.invulnT = C.INVULN_TIME;
    S.shake = 1;
    TGE.Farmer.onHit(S.farmer);
    TGE.World.burst(S.world, p.x, p.y - 30, '#e8a93d', 12);
    TGE.World.floater(S.world, p.x + 20, p.y - 90, '-30%  OUCH!', '#ffb0a0');
    TGE.Audio.hit();
    if (S.gap <= 0) {
      S.gap = 0;
      endRun(S, false);
    }
  }

  function applyPickup(S, pk) {
    const p = S.player;
    if (pk.kind === 'corn') {
      S.pickupPts += C.CORN_SCORE;
      S.gap = Math.min(1, S.gap + C.GAP_CORN);
      TGE.World.floater(S.world, pk.x, pk.y - 20, '+25', '#ffd94d');
      TGE.Audio.corn();
    } else if (pk.kind === 'feather') {
      S.pickupPts += C.FEATHER_SCORE;
      S.gap = Math.min(1, S.gap + C.GAP_FEATHER);
      TGE.World.floater(S.world, pk.x, pk.y - 20, '+100', '#ffd94d');
      TGE.Audio.feather();
    } else if (pk.kind === 'gravy') {
      p.shield = true;
      TGE.World.floater(S.world, pk.x, pk.y - 20, 'GRAVY SHIELD!', '#fff3c4');
      TGE.Audio.shield();
    }
  }

  function update(S, dt) {
    S.time += dt;
    if (S.banner && S.banner.t > 0) S.banner.t -= dt;
    if (S.shake > 0) S.shake = Math.max(0, S.shake - dt * 3);
    if (S.frozen) return; // posed screenshot: hold the frame exactly
    if (S.mode !== 'play') return;

    S.elapsed += dt;
    const p = S.player;
    const hiding = p.hiding;

    // Speed: grows with distance, zero while hiding.
    const targetSpeed = hiding ? 0 : Math.min(C.MAX_SPEED, C.BASE_SPEED + S.distance * C.SPEED_PER_M);
    S.speed += (targetSpeed - S.speed) * Math.min(1, dt * 2);
    const speed = S.speed;

    if (!hiding) {
      S.distance += (speed * dt) / 14; // ~14 px per metre
      S.scrollX += speed * dt;
    } else {
      S.gap = Math.min(1, S.gap + (C.GAP_HIDE / C.HIDE_TIME) * dt);
    }

    // Zone progression.
    const zone = TGE.World.zoneOf(S.distance);
    if (zone !== S.zone) {
      S.zone = zone;
      S.zonePts += C.ZONE_BONUS;
      showBanner(S, TGE.ZONES[zone].name + '!', TGE.ZONES[zone].sub, 2.4);
      TGE.Audio.zone();
    }

    // Win: the forest gate.
    if (S.distance >= C.WIN_DISTANCE) {
      S.distance = C.WIN_DISTANCE;
      endRun(S, true);
      return;
    }

    TGE.Turkey.update(p, dt, speed);
    TGE.Farmer.update(S.farmer, dt, S.gap, hiding);
    TGE.World.update(S.world, dt, speed, S.distance, S.zone);

    // Haystack prompt.
    S.nearHay = !!TGE.World.nearestHaystack(S.world, p) && !hiding;

    // Hits and pickups.
    const events = TGE.World.checkHits(S.world, p, S);
    for (const ev of events) {
      if (ev.type === 'hit') { applyHit(S); if (S.mode !== 'play') return; }
      if (ev.type === 'pickup') applyPickup(S, ev.pickup);
    }

    // Score: distance points + pickup points + zone bonuses.
    S.score = Math.floor(S.distance) * C.SCORE_PER_M + S.pickupPts + S.zonePts;

    // Comic gobble now and then.
    S.gobbleIn -= dt;
    if (S.gobbleIn <= 0) {
      S.gobbleIn = 4 + S.rng.next() * 4;
      p.gobbleT = 1.1;
      TGE.Audio.gobble();
    }
  }

  function buttonAt(S, x, y) {
    for (const b of S.buttons || []) {
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b.id;
    }
    return null;
  }

  function handleIntents(S, intents) {
    for (const it of intents) {
      if (it === 'mute') {
        S.muted = TGE.Audio.toggleMute();
        continue;
      }
      if (it === 'fullscreen') {
        try {
          if (document.fullscreenElement) document.exitFullscreen();
          else document.documentElement.requestFullscreen();
        } catch (e) { /* not available */ }
        continue;
      }
      if (S.mode === 'title') {
        if (it === 'jump' || it === 'confirm') { startRun(S); continue; }
        if (it === 'click') {
          const cp = TGE.Input.clickPos();
          const id = cp ? buttonAt(S, cp.x, cp.y) : null;
          if (id === 'start') { TGE.Audio.click(); startRun(S); }
          else if (id === 'howto') { S.showHelp = true; TGE.Audio.click(); }
          else if (id === 'sound') { S.muted = TGE.Audio.toggleMute(); }
          else if (id === 'close-help') { S.showHelp = false; TGE.Audio.click(); }
          TGE.Input.clearClick();
        }
        continue;
      }
      if (S.mode === 'play') {
        if (it === 'jump') TGE.Turkey.tryJump(S.player);
        else if (it === 'slide') TGE.Turkey.trySlide(S.player);
        else if (it === 'hide') {
          const spot = TGE.World.nearestHaystack(S.world, S.player);
          if (spot) TGE.Turkey.startHide(S.player, spot);
        } else if (it === 'pause') S.mode = 'pause';
        else if (it === 'restart') startRun(S);
        else if (it === 'click') {
          const cp = TGE.Input.clickPos();
          if (cp) TGE.Turkey.tryJump(S.player);
          TGE.Input.clearClick();
        }
        continue;
      }
      if (S.mode === 'pause') {
        if (it === 'pause' || it === 'jump' || it === 'confirm') { S.mode = 'play'; continue; }
        if (it === 'restart') { startRun(S); continue; }
        if (it === 'click') {
          const cp = TGE.Input.clickPos();
          const id = cp ? buttonAt(S, cp.x, cp.y) : null;
          if (id === 'resume') S.mode = 'play';
          else if (id === 'restart') startRun(S);
          else if (id === 'menu') S.mode = 'title';
          TGE.Input.clearClick();
        }
        continue;
      }
      if (S.mode === 'caught' || S.mode === 'escaped') {
        if (it === 'jump' || it === 'confirm' || it === 'restart') { startRun(S); continue; }
        if (it === 'click') {
          const cp = TGE.Input.clickPos();
          const id = cp ? buttonAt(S, cp.x, cp.y) : null;
          if (id === 'restart') startRun(S);
          else if (id === 'menu') S.mode = 'title';
          TGE.Input.clearClick();
        }
        continue;
      }
    }
  }

  function renderGameToText(S) {
    const p = S.player;
    const payload = {
      mode: S.mode,
      coords: 'origin top-left, x right, y down, canvas 960x540, ground y=470',
      player: {
        x: Math.round(p.x), y: Math.round(p.y), vy: Math.round(p.vy),
        grounded: p.grounded, sliding: p.sliding, hiding: p.hiding,
        invulnerable: p.invulnT > 0, shield: p.shield,
      },
      farmerGap: +S.gap.toFixed(3),
      farmerDanger: TGE.Farmer.danger(S.gap),
      score: S.score,
      distance: +S.distance.toFixed(1),
      zone: TGE.ZONES[S.zone].name,
      speed: Math.round(S.speed),
      time: +S.elapsed.toFixed(1),
      obstacles: S.world.obstacles.filter(function (o) { return o.x > -100 && o.x < 1000; }).map(function (o) {
        return { kind: o.kind, x: Math.round(o.x), w: o.w, h: o.h };
      }),
      pickups: S.world.pickups.filter(function (pk) { return pk.x > -50 && pk.x < 1000; }).map(function (pk) {
        return { kind: pk.kind, x: Math.round(pk.x), y: Math.round(pk.y) };
      }),
      nearHaystack: !!S.nearHay,
    };
    return JSON.stringify(payload);
  }

  function boot() {
    const canvas = document.getElementById('game');
    const ctx = canvas.getContext('2d');
    const S = createState();
    TGE.Input.attach(canvas);
    TGE.Audio.setMuted(false);

    // Track hover for button highlights.
    canvas.addEventListener('pointermove', function (e) {
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) * (C.W / r.width);
      const y = (e.clientY - r.top) * (C.H / r.height);
      S.hoverId = buttonAt(S, x, y);
    });

    // Screenshot poses.
    const shot = TGE.Shots.nameFromUrl();
    const seed = TGE.Shots.seedFromUrl();
    if (seed) { S.seed = seed; S.rng = TGE.makeRng(seed); }
    if (shot) TGE.Shots.apply(S, shot);

    let last = performance.now();
    function frame(now) {
      let dt = (now - last) / 1000;
      last = now;
      if (dt > 1 / 20) dt = 1 / 20;
      if (dt < 0) dt = 0;
      handleIntents(S, TGE.Input.drain());
      update(S, dt);
      TGE.Render.render(ctx, S);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);

    window.render_game_to_text = function () { return renderGameToText(S); };
    window.advanceTime = function (ms) {
      const steps = Math.max(1, Math.round(ms / (1000 / 60)));
      for (let i = 0; i < steps; i++) update(S, 1 / 60);
      TGE.Render.render(ctx, S);
    };
    window.TGE_STATE = S;
    return S;
  }

  return {
    boot: boot, startRun: startRun, endRun: endRun,
    createState: createState, update: update, renderGameToText: renderGameToText,
  };
})();

document.addEventListener('DOMContentLoaded', function () { TGE.Main.boot(); });
