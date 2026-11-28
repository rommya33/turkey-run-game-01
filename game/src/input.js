// Tom's Great Escape — keyboard and mouse input.
// One job: turn keys and clicks into game intents, with edge detection.
window.TGE = window.TGE || {};

TGE.Input = (function () {
  const pressed = {};   // key -> held
  const queued = [];    // one-shot intents, consumed by the game loop
  let canvas = null;
  let clickPos = null;

  function keyName(e) {
    return e.code || e.key || '';
  }

  function push(intent) { queued.push(intent); }

  function onKeyDown(e) {
    const k = keyName(e);
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(k) >= 0) {
      e.preventDefault();
    }
    if (!pressed[k]) {
      if (k === 'Space' || k === 'KeyW' || k === 'ArrowUp') push('jump');
      if (k === 'KeyS' || k === 'ArrowDown') push('slide');
      if (k === 'KeyE') push('hide');
      if (k === 'KeyP' || k === 'Escape') push('pause');
      if (k === 'KeyM') push('mute');
      if (k === 'KeyF') push('fullscreen');
      if (k === 'KeyR') push('restart');
      if (k === 'Enter') push('confirm');
    }
    pressed[k] = true;
  }

  function onKeyUp(e) { pressed[keyName(e)] = false; }

  function onPointerDown(e) {
    TGE.Audio.unlock();
    if (!canvas) return;
    const r = canvas.getBoundingClientRect();
    clickPos = {
      x: (e.clientX - r.left) * (TGE.CONFIG.W / r.width),
      y: (e.clientY - r.top) * (TGE.CONFIG.H / r.height),
    };
    push('click');
  }

  return {
    attach: function (cv) {
      canvas = cv;
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      cv.addEventListener('pointerdown', onPointerDown);
      cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    },
    held: function (k) { return !!pressed[k]; },
    drain: function () { const out = queued.splice(0, queued.length); return out; },
    clickPos: function () { return clickPos; },
    clearClick: function () { clickPos = null; },
  };
})();
