// Tom's Great Escape — deterministic screenshot poses.
// One job: ?shot=title|play|kitchen|caught|escaped puts the game in a
// fixed, good-looking state so screenshots replay exactly.
window.TGE = window.TGE || {};

TGE.Shots = (function () {
  function apply(S, name) {
    const C = TGE.CONFIG;
    if (name === 'play') {
      TGE.Main.startRun(S, 7);
      S.distance = 132;
      S.zone = 0;
      S.speed = 380;
      S.gap = 0.78;
      S.pickupPts = 75;
      S.zonePts = 0;
      S.score = 132 * C.SCORE_PER_M + 75;
      S.world.obstacles = [
        { kind: 'fence', x: 430, w: 26, h: 72, passed: false, bob: 0, slidePhase: 0 },
        { kind: 'pumpkin', x: 760, w: 42, h: 36, passed: false, bob: 0, slidePhase: 0 },
      ];
      S.world.pickups = [
        { kind: 'corn', x: 370, y: C.GROUND_Y - 96, taken: false },
        { kind: 'corn', x: 396, y: C.GROUND_Y - 128, taken: false },
        { kind: 'corn', x: 422, y: C.GROUND_Y - 96, taken: false },
        { kind: 'corn', x: 640, y: C.GROUND_Y - 26, taken: false },
      ];
      S.world.nextSpawnX = 1000;
      S.player.y = C.GROUND_Y - 70;
      S.player.vy = -220;
      S.player.grounded = false;
      S.player.gobbleT = 0.8;
      S.scrollX = 900;
      S.banner = null;
      S.frozen = true;
    } else if (name === 'kitchen') {
      TGE.Main.startRun(S, 21);
      S.distance = 1080;
      S.zone = 2;
      S.speed = 480;
      S.gap = 0.55;
      S.pickupPts = 250;
      S.zonePts = 1000;
      S.score = 1080 * C.SCORE_PER_M + 1250;
      S.world.obstacles = [
        { kind: 'oven', x: 650, w: 96, h: 118, passed: false, bob: 0, slidePhase: 0 },
        { kind: 'knife', x: 880, w: 18, h: 150, passed: false, bob: 0, slidePhase: 0.6 },
      ];
      S.world.pickups = [
        { kind: 'corn', x: 560, y: C.GROUND_Y - 26, taken: false },
        { kind: 'feather', x: 720, y: C.GROUND_Y - 150, taken: false },
      ];
      S.world.nextSpawnX = 1100;
      S.world.knifePhase = 2.2;
      S.scrollX = 4200;
      S.banner = null;
      S.frozen = true;
    } else if (name === 'caught') {
      TGE.Main.startRun(S, 5);
      S.distance = 742;
      S.zone = 1;
      S.speed = 0;
      S.gap = 0;
      S.pickupPts = 150;
      S.zonePts = 500;
      S.elapsed = 47.3;
      S.player.y = C.GROUND_Y;
      S.player.grounded = true;
      TGE.Main.endRun(S, false);
    } else if (name === 'escaped') {
      TGE.Main.startRun(S, 9);
      S.distance = 1500;
      S.zone = 2;
      S.speed = 0;
      S.gap = 0.9;
      S.pickupPts = 325;
      S.zonePts = 1000;
      S.elapsed = 61.2;
      TGE.Main.endRun(S, true);
    }
    // title: default state, nothing to pose.
  }

  return {
    nameFromUrl: function () {
      const q = new URLSearchParams(window.location.search);
      return q.get('shot') || null;
    },
    seedFromUrl: function () {
      const q = new URLSearchParams(window.location.search);
      const s = parseInt(q.get('seed') || '0', 10);
      return Number.isFinite(s) && s > 0 ? s : null;
    },
    apply: apply,
  };
})();
