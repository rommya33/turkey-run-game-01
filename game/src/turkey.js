// Tom's Great Escape — the turkey (player).
// One job: Tom's physics, jumping, sliding, hiding and stumbling.
window.TGE = window.TGE || {};

TGE.Turkey = (function () {
  const C = TGE.CONFIG;

  function create() {
    return {
      x: C.PLAYER_X,
      y: C.GROUND_Y,
      vy: 0,
      w: 46,
      h: 52,
      grounded: true,
      sliding: false,
      slideT: 0,
      hiding: false,
      hideT: 0,
      hideSpot: null,
      invulnT: 0,
      shield: false,
      runPhase: 0,
      squash: 0,   // landing squash 0..1
      gobbleT: 0,
    };
  }

  function heightOf(p) {
    if (p.hiding) return 34;
    if (p.sliding) return 26;
    return 52;
  }

  function box(p) {
    return { x: p.x - 18, y: p.y - heightOf(p), w: 40, h: heightOf(p) };
  }

  function tryJump(p) {
    if (p.hiding) return false;
    if (!p.grounded) return false;
    p.vy = C.JUMP_V;
    p.grounded = false;
    p.sliding = false;
    p.slideT = 0;
    TGE.Audio.jump();
    return true;
  }

  function trySlide(p) {
    if (p.hiding || !p.grounded) return false;
    if (p.sliding) return false;
    p.sliding = true;
    p.slideT = C.SLIDE_TIME;
    return true;
  }

  function startHide(p, spot) {
    if (p.hiding || !p.grounded) return false;
    p.hiding = true;
    p.hideT = C.HIDE_TIME;
    p.hideSpot = spot;
    p.sliding = false;
    TGE.Audio.hide();
    return true;
  }

  function update(p, dt, speed) {
    p.runPhase += dt * (speed / 28);
    if (p.squash > 0) p.squash = Math.max(0, p.squash - dt * 5);
    if (p.invulnT > 0) p.invulnT -= dt;
    if (p.gobbleT > 0) p.gobbleT -= dt;
    if (p.sliding) {
      p.slideT -= dt;
      if (p.slideT <= 0) p.sliding = false;
    }
    if (p.hiding) {
      p.hideT -= dt;
      if (p.hideT <= 0) {
        p.hiding = false;
        p.hideSpot = null;
      }
      return;
    }
    if (!p.grounded) {
      p.vy += C.GRAVITY * dt;
      p.y += p.vy * dt;
      if (p.y >= C.GROUND_Y) {
        p.y = C.GROUND_Y;
        p.vy = 0;
        p.grounded = true;
        p.squash = 1;
        TGE.Audio.land();
      }
    }
  }

  return { create: create, box: box, heightOf: heightOf, tryJump: tryJump, trySlide: trySlide, startHide: startHide, update: update };
})();
