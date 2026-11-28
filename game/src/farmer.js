// Tom's Great Escape — the farmer.
// One job: the chase. The farmer's position IS the lose condition:
// gap 1 = far behind, gap 0 = caught. He runs, searches and lunges.
window.TGE = window.TGE || {};

TGE.Farmer = (function () {
  const C = TGE.CONFIG;

  function create() {
    return {
      runPhase: 0,
      lunge: 0,      // 0..1 lunge animation after a hit
      searching: false,
      searchT: 0,
      yellT: 0,
    };
  }

  // Screen x of the farmer, from the gap: close gap = close to Tom.
  function screenX(gap) {
    // gap 1 -> x ~ 30 (far left edge), gap 0 -> x ~ Tom's x - 10.
    return 30 + (1 - gap) * (C.PLAYER_X - 46);
  }

  function update(f, dt, gap, hiding) {
    f.runPhase += dt * 11;
    if (f.lunge > 0) f.lunge = Math.max(0, f.lunge - dt * 2.2);
    if (f.yellT > 0) f.yellT -= dt;
    if (hiding) {
      if (!f.searching) {
        f.searching = true;
        f.searchT = C.HIDE_TIME;
      }
      f.searchT -= dt;
      if (f.searchT <= 0) f.searching = false;
    } else {
      f.searching = false;
    }
  }

  function onHit(f) {
    f.lunge = 1;
    f.yellT = 0.9;
  }

  function danger(gap) {
    if (gap < 0.25) return 'caught-soon';
    if (gap < 0.45) return 'close';
    return 'safe';
  }

  return { create: create, screenX: screenX, update: update, onHit: onHit, danger: danger };
})();
