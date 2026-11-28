// Tom's Great Escape — everything drawn on the canvas.
// One job: turn the game state into a picture (background, actors, HUD, screens).
window.TGE = window.TGE || {};

TGE.Render = (function () {
  const C = TGE.CONFIG;
  const P = TGE.PALETTE;

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ellipse(ctx, x, y, rx, ry, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // ------------------------------------------------------------ background
  function drawBackground(ctx, S) {
    const z = TGE.ZONES[S.zone];
    const g = ctx.createLinearGradient(0, 0, 0, C.H);
    g.addColorStop(0, z.sky[0]);
    g.addColorStop(0.55, z.sky[1]);
    g.addColorStop(1, z.sky[2]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, C.W, C.H);

    // Sun.
    const sx = 800, sy = 86;
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(sx, sy, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,243,196,0.7)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + S.time * 0.05;
      ctx.beginPath();
      ctx.moveTo(sx + Math.cos(a) * 44, sy + Math.sin(a) * 44);
      ctx.lineTo(sx + Math.cos(a) * 58, sy + Math.sin(a) * 58);
      ctx.stroke();
    }

    if (S.zone === 2) {
      drawKitchenInterior(ctx, S);
      return;
    }

    // Clouds.
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 260 - S.scrollX * 0.08 + S.time * 6) % 1100 + 1100) % 1100 - 70;
      const cy = 60 + i * 34;
      ellipse(ctx, cx, cy, 42, 16, 'rgba(255,255,255,0.85)');
      ellipse(ctx, cx + 30, cy + 6, 30, 13, 'rgba(255,255,255,0.85)');
      ellipse(ctx, cx - 32, cy + 6, 26, 11, 'rgba(255,255,255,0.85)');
    }

    // Far hills.
    ctx.fillStyle = z.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 400);
    for (let x = 0; x <= C.W; x += 40) {
      const hx = x - ((S.scrollX * 0.15) % 240);
      ctx.lineTo(x, 400 - Math.sin((hx * 0.011) + 1.2) * 26 - 18);
    }
    ctx.lineTo(C.W, 470);
    ctx.lineTo(0, 470);
    ctx.closePath();
    ctx.fill();

    // Barn + trees (mid parallax). Barn base sits on the horizon line.
    const barnX = 700 - ((S.scrollX * 0.3) % 1200);
    drawBarn(ctx, barnX, 452, 1.05);
    drawBarn(ctx, barnX - 1200, 452, 1.05);
    for (let i = 0; i < 5; i++) {
      const tx = ((i * 230 - S.scrollX * 0.3) % 1200 + 1200) % 1200 - 60;
      drawTree(ctx, tx, 428, 1 + (i % 2) * 0.25);
    }

    // Near hills.
    ctx.fillStyle = z.hill;
    ctx.beginPath();
    ctx.moveTo(0, 440);
    for (let x = 0; x <= C.W; x += 40) {
      const hx = x - ((S.scrollX * 0.35) % 200);
      ctx.lineTo(x, 442 - Math.sin(hx * 0.017) * 14 - 8);
    }
    ctx.lineTo(C.W, 470);
    ctx.lineTo(0, 470);
    ctx.closePath();
    ctx.fill();
  }

  function drawKitchenInterior(ctx, S) {
    // Warm wooden wall, tile band, hanging pots, window to the yard.
    ctx.fillStyle = '#b07a45';
    ctx.fillRect(0, 0, C.W, 300);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    for (let y = 0; y < 300; y += 34) ctx.fillRect(0, y, C.W, 2);
    // Tile band.
    ctx.fillStyle = '#f3e2c2';
    ctx.fillRect(0, 300, C.W, 90);
    ctx.strokeStyle = '#c9a86a';
    ctx.lineWidth = 2;
    for (let x = 0; x < C.W; x += 45) {
      ctx.strokeRect(x, 300, 45, 45);
      ctx.strokeRect(x, 345, 45, 45);
    }
    // Window with the yard outside.
    ctx.fillStyle = '#7a4a22';
    rr(ctx, 60, 60, 190, 150, 8);
    ctx.fill();
    const wg = ctx.createLinearGradient(0, 70, 0, 200);
    wg.addColorStop(0, '#ffd9a0');
    wg.addColorStop(1, '#ff9d45');
    ctx.fillStyle = wg;
    ctx.fillRect(70, 70, 170, 130);
    ctx.fillStyle = '#7a9a3d';
    ctx.fillRect(70, 168, 170, 32);
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(66, 132, 178, 8);
    ctx.fillRect(150, 70, 8, 130);
    // Hanging pots and pans.
    for (let i = 0; i < 4; i++) {
      const px = 330 + i * 110;
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px, 46);
      ctx.stroke();
      ctx.fillStyle = i % 2 ? '#3d3d3d' : '#8a8f96';
      ctx.beginPath();
      ctx.arc(px, 74, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(px - 8, 66, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Shelf with jars.
    ctx.fillStyle = '#7a4a22';
    ctx.fillRect(680, 250, 240, 10);
    const jarColors = ['#d94f2e', '#e8a93d', '#7a9a3d', '#2e5aa8'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = jarColors[i];
      rr(ctx, 692 + i * 56, 208, 40, 42, 6);
      ctx.fill();
      ctx.fillStyle = '#f3e2c2';
      ctx.fillRect(692 + i * 56, 220, 40, 6);
    }
  }

  function drawBarn(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#b03a2a';
    ctx.fillRect(-70, -90, 140, 90);
    ctx.fillStyle = '#8a2a1e';
    ctx.beginPath();
    ctx.moveTo(-78, -90);
    ctx.lineTo(0, -140);
    ctx.lineTo(78, -90);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f3e2c2';
    ctx.fillRect(-26, -46, 52, 46);
    ctx.strokeStyle = '#8a2a1e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-26, -46);
    ctx.lineTo(26, 0);
    ctx.moveTo(26, -46);
    ctx.lineTo(-26, 0);
    ctx.stroke();
    ctx.restore();
  }

  function drawTree(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-5, -46, 10, 46);
    ctx.fillStyle = '#c96a1e';
    ctx.beginPath();
    ctx.arc(0, -58, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8a93d';
    ctx.beginPath();
    ctx.arc(-14, -66, 16, 0, Math.PI * 2);
    ctx.arc(14, -66, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGround(ctx, S) {
    const z = TGE.ZONES[S.zone];
    if (S.zone === 2) {
      // Kitchen floor: warm wooden planks, no grass.
      ctx.fillStyle = '#8a5a30';
      ctx.fillRect(0, C.GROUND_Y, C.W, C.H - C.GROUND_Y);
      ctx.fillStyle = '#a9743f';
      ctx.fillRect(0, C.GROUND_Y, C.W, 8);
      ctx.strokeStyle = 'rgba(60,35,10,0.5)';
      ctx.lineWidth = 2;
      for (let y = C.GROUND_Y + 22; y < C.H; y += 22) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(C.W, y);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(60,35,10,0.3)';
      for (let i = 0; i < 10; i++) {
        const px = ((i * 173 - S.scrollX) % 1100 + 1100) % 1100 - 70;
        ctx.beginPath();
        ctx.moveTo(px, C.GROUND_Y + 8);
        ctx.lineTo(px, C.H);
        ctx.stroke();
      }
      return;
    }
    ctx.fillStyle = z.ground;
    ctx.fillRect(0, C.GROUND_Y, C.W, C.H - C.GROUND_Y);
    ctx.fillStyle = z.groundTop;
    ctx.fillRect(0, C.GROUND_Y, C.W, 10);
    // Grass tufts scrolling by.
    ctx.strokeStyle = z.grass;
    ctx.lineWidth = 3;
    for (let i = 0; i < 24; i++) {
      const gx = ((i * 173 - S.scrollX) % 1100 + 1100) % 1100 - 70;
      const gy = C.GROUND_Y + 4 + (i % 3) * 16;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx - 4, gy - 10);
      ctx.moveTo(gx + 4, gy);
      ctx.lineTo(gx + 6, gy - 12);
      ctx.moveTo(gx + 9, gy);
      ctx.lineTo(gx + 12, gy - 9);
      ctx.stroke();
    }
    // Fence posts scrolling by (farmyard/barnyard only).
    if (S.zone < 2) {
      ctx.fillStyle = z.fence;
      for (let i = 0; i < 8; i++) {
        const fx = ((i * 190 - S.scrollX * 0.9) % 1200 + 1200) % 1200 - 100;
        ctx.fillRect(fx, C.GROUND_Y - 52, 10, 52);
        ctx.fillRect(fx - 4, C.GROUND_Y - 58, 18, 8);
      }
      ctx.fillRect(0, C.GROUND_Y - 46, C.W, 6);
      ctx.fillRect(0, C.GROUND_Y - 26, C.W, 6);
    }
  }

  // ------------------------------------------------------------ actors
  function drawTurkey(ctx, p, S) {
    if (p.invulnT > 0 && Math.floor(S.time * 8) % 4 === 0) return; // brief blink (off 25% of the time)
    const x = p.x, y = p.y;
    const squash = 1 - p.squash * 0.18;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, squash);
    const run = Math.sin(p.runPhase * 2) * 4;
    const legSwing = p.grounded && !p.sliding ? Math.sin(p.runPhase * 2) * 10 : 0;

    if (p.hiding) {
      // Only the tail fan sticks out of the haystack.
      ctx.fillStyle = P.featherRed;
      for (let i = -1; i <= 1; i++) {
        ctx.save();
        ctx.translate(-6 + i * 14, -30);
        ctx.rotate(i * 0.5);
        ctx.beginPath();
        ctx.ellipse(0, -12, 7, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    // Legs.
    ctx.strokeStyle = '#ff8c1a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, -8);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();

    // Tail fan (rear = left).
    const tailCols = [P.featherRed, P.featherGold, P.turkeyLight, P.featherGold, P.featherRed];
    for (let i = 0; i < 5; i++) {
      const a = -0.9 + i * 0.45 - 0.4;
      ctx.save();
      ctx.translate(-16, -26);
      ctx.rotate(a + (p.sliding ? 0.5 : 0));
      ctx.fillStyle = tailCols[i];
      ctx.beginPath();
      ctx.ellipse(-14, 0, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Body.
    const bodyY = p.sliding ? -16 : -28;
    const bodyRx = p.sliding ? 30 : 24;
    const bodyRy = p.sliding ? 12 : 20;
    ctx.strokeStyle = '#4a2c14';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(0, bodyY, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.stroke();
    ellipse(ctx, 0, bodyY, bodyRx, bodyRy, P.turkeyBody);
    ellipse(ctx, -4, bodyY + 4, 14, 10, P.turkeyLight);

    // Wing.
    const flap = p.grounded ? Math.sin(p.runPhase * 2) * 0.25 : -0.7;
    ctx.save();
    ctx.translate(-2, bodyY - 2);
    ctx.rotate(flap);
    ctx.fillStyle = P.turkeyDark;
    ctx.beginPath();
    ctx.ellipse(-4, 0, 14, 8, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (!p.sliding) {
      // Neck + head.
      ctx.strokeStyle = P.turkeyBody;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(16, bodyY - 8);
      ctx.quadraticCurveTo(24, -44, 22, -52);
      ctx.stroke();
      // Head.
      ellipse(ctx, 22, -56, 10, 9, '#e8b48a');
      ellipse(ctx, 22, -58, 9, 6, '#c94f5e');
      // Beak.
      ctx.fillStyle = P.beak;
      ctx.beginPath();
      ctx.moveTo(30, -58);
      ctx.lineTo(42, -54);
      ctx.lineTo(30, -50);
      ctx.closePath();
      ctx.fill();
      // Wattle.
      ctx.fillStyle = P.wattle;
      ctx.beginPath();
      ctx.ellipse(28, -46, 4, 7, 0.3, 0, Math.PI * 2);
      ctx.fill();
      // Eye.
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.arc(25, -59, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.arc(26, -59, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Sliding: head low, beak forward.
      ellipse(ctx, 24, -20, 9, 8, '#e8b48a');
      ctx.fillStyle = P.beak;
      ctx.beginPath();
      ctx.moveTo(31, -22);
      ctx.lineTo(42, -18);
      ctx.lineTo(31, -14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.arc(26, -22, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gobble bubble.
    if (p.gobbleT > 0) {
      ctx.fillStyle = '#fff';
      rr(ctx, 34, -108, 74, 26, 12);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(44, -82);
      ctx.lineTo(50, -72);
      ctx.lineTo(56, -82);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#222';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GOBBLE!', 71, -90);
    }
    ctx.restore();
  }

  function drawFarmer(ctx, f, S) {
    const gap = S.gap;
    let x = TGE.Farmer.screenX(gap) + f.lunge * 34;
    const y = C.GROUND_Y;
    const run = Math.sin(f.runPhase * 2);
    ctx.save();
    ctx.translate(x, y);
    if (f.searching) {
      // Scratching his head, looking around: "?"
      ctx.fillStyle = P.farmerSkin;
      ctx.beginPath();
      ctx.arc(0, -96, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = P.straw;
      ctx.beginPath();
      ctx.ellipse(0, -104, 20, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = P.farmerShirt;
      rr(ctx, -14, -84, 30, 46, 8);
      ctx.fill();
      ctx.fillStyle = P.farmerOveralls;
      ctx.fillRect(-12, -52, 26, 52);
      ctx.strokeStyle = '#222';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, -78);
      ctx.lineTo(24, -96);
      ctx.stroke();
      ctx.fillStyle = '#222';
      ctx.font = 'bold 26px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('?', 34, -100);
      ctx.restore();
      return;
    }
    // Legs.
    ctx.strokeStyle = P.farmerOveralls;
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -40);
    ctx.lineTo(-4 + run * 12, 0);
    ctx.moveTo(6, -40);
    ctx.lineTo(6 - run * 12, 0);
    ctx.stroke();
    // Body: overalls + shirt.
    ctx.fillStyle = P.farmerOveralls;
    rr(ctx, -14, -78, 30, 44, 8);
    ctx.fill();
    ctx.fillStyle = P.farmerShirt;
    rr(ctx, -16, -92, 34, 22, 8);
    ctx.fill();
    // Arm + pitchfork.
    ctx.strokeStyle = P.farmerSkin;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(12, -86);
    ctx.lineTo(26, -70 + run * 4);
    ctx.stroke();
    ctx.strokeStyle = '#8a6a3d';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(28, -108);
    ctx.lineTo(28, -52);
    ctx.stroke();
    ctx.strokeStyle = '#c8ccd4';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(28 + i * 6, -108);
      ctx.lineTo(28 + i * 6, -122);
      ctx.stroke();
    }
    // Head + hat.
    ctx.fillStyle = P.farmerSkin;
    ctx.beginPath();
    ctx.arc(0, -100, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = P.straw;
    ctx.beginPath();
    ctx.ellipse(0, -108, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(0, -112, 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Angry brows + mustache.
    ctx.strokeStyle = '#3d2b1a';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-8, -104);
    ctx.lineTo(-1, -101);
    ctx.moveTo(8, -104);
    ctx.lineTo(1, -101);
    ctx.stroke();
    ctx.fillStyle = '#3d2b1a';
    ctx.fillRect(-7, -94, 14, 3);
    ctx.fillStyle = '#222';
    ctx.beginPath();
    ctx.arc(4, -102, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(10, -102, 1.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ------------------------------------------------------------ obstacles & pickups
  function drawObstacle(ctx, o, S) {
    const gy = C.GROUND_Y;
    if (o.kind === 'fence') {
      ctx.fillStyle = '#8a5a2b';
      ctx.fillRect(o.x, gy - 72, 8, 72);
      ctx.fillRect(o.x + o.w - 8, gy - 72, 8, 72);
      ctx.fillRect(o.x - 4, gy - 64, o.w + 8, 8);
      ctx.fillRect(o.x - 4, gy - 38, o.w + 8, 8);
      ctx.fillStyle = '#a9743f';
      ctx.fillRect(o.x, gy - 72, 8, 6);
      ctx.fillRect(o.x + o.w - 8, gy - 72, 8, 6);
    } else if (o.kind === 'pumpkin') {
      ctx.fillStyle = '#e86a1e';
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, gy - 18, 22, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c94f1a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(o.x + 14, gy - 34);
      ctx.quadraticCurveTo(o.x + 21, gy - 18, o.x + 14, gy - 4);
      ctx.moveTo(o.x + 28, gy - 34);
      ctx.quadraticCurveTo(o.x + 21, gy - 18, o.x + 28, gy - 4);
      ctx.stroke();
      ctx.fillStyle = '#5f7a2e';
      ctx.fillRect(o.x + 18, gy - 42, 6, 10);
      // Jack-o-lantern face.
      ctx.fillStyle = '#3d2200';
      ctx.beginPath();
      ctx.moveTo(o.x + 12, gy - 26);
      ctx.lineTo(o.x + 17, gy - 18);
      ctx.lineTo(o.x + 12, gy - 14);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(o.x + 30, gy - 26);
      ctx.lineTo(o.x + 25, gy - 18);
      ctx.lineTo(o.x + 30, gy - 14);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(o.x + 12, gy - 10);
      ctx.lineTo(o.x + 18, gy - 6);
      ctx.lineTo(o.x + 24, gy - 10);
      ctx.lineTo(o.x + 30, gy - 6);
      ctx.lineTo(o.x + 30, gy - 11);
      ctx.lineTo(o.x + 12, gy - 11);
      ctx.closePath();
      ctx.fill();
    } else if (o.kind === 'barrel') {
      const rot = (o.x * 0.02) % (Math.PI * 2);
      ctx.save();
      ctx.translate(o.x + o.w / 2, gy - o.h / 2);
      ctx.rotate(rot);
      ctx.fillStyle = '#8a5a2b';
      rr(ctx, -23, -23, 46, 46, 8);
      ctx.fill();
      ctx.strokeStyle = '#5d3a1a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-23, -12);
      ctx.lineTo(23, -12);
      ctx.moveTo(-23, 12);
      ctx.lineTo(23, 12);
      ctx.stroke();
      ctx.strokeStyle = '#3d3d3d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-23, -18);
      ctx.lineTo(23, -18);
      ctx.moveTo(-23, 18);
      ctx.lineTo(23, 18);
      ctx.stroke();
      ctx.restore();
    } else if (o.kind === 'oven') {
      ctx.fillStyle = P.ovenBrick;
      rr(ctx, o.x, gy - 118, o.w, 118, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.25)';
      ctx.lineWidth = 2;
      for (let yy = gy - 100; yy < gy - 10; yy += 18) {
        ctx.beginPath();
        ctx.moveTo(o.x + 4, yy);
        ctx.lineTo(o.x + o.w - 4, yy);
        ctx.stroke();
      }
      // Fire mouth.
      const flick = Math.sin(S.time * 9 + o.x) * 4;
      ctx.fillStyle = '#3d1500';
      ctx.beginPath();
      ctx.arc(o.x + o.w / 2, gy - 34, 26, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = P.ovenFire;
      ctx.beginPath();
      ctx.moveTo(o.x + o.w / 2 - 16, gy - 34);
      ctx.quadraticCurveTo(o.x + o.w / 2 - 8, gy - 62 - flick, o.x + o.w / 2, gy - 40);
      ctx.quadraticCurveTo(o.x + o.w / 2 + 8, gy - 62 - flick, o.x + o.w / 2 + 16, gy - 34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffe08a';
      ctx.beginPath();
      ctx.moveTo(o.x + o.w / 2 - 8, gy - 34);
      ctx.quadraticCurveTo(o.x + o.w / 2, gy - 52 - flick, o.x + o.w / 2 + 8, gy - 34);
      ctx.closePath();
      ctx.fill();
      // Chimney + smoke.
      ctx.fillStyle = P.ovenBrick;
      ctx.fillRect(o.x + o.w - 30, gy - 148, 20, 34);
      ctx.fillStyle = 'rgba(220,220,220,0.75)';
      for (let i = 0; i < 3; i++) {
        const sy = gy - 160 - ((S.time * 22 + i * 22) % 66);
        const sx = o.x + o.w - 20 + Math.sin(S.time * 2 + i) * 6;
        ctx.beginPath();
        ctx.arc(sx, sy, 7 + i * 2, 0, Math.PI * 2);
        ctx.fill();
      }
      // HOT sign.
      ctx.fillStyle = '#fff3c4';
      rr(ctx, o.x + 8, gy - 112, 42, 18, 4);
      ctx.fill();
      ctx.fillStyle = '#c93b2e';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', o.x + 29, gy - 99);
    } else if (o.kind === 'knife') {
      // Rail at the top, blade sliding down/up.
      ctx.fillStyle = '#5d3a1a';
      ctx.fillRect(o.x - 14, 148, o.w + 28, 8);
      const tipY = TGE.World.knifeBladeY(o, S.world.knifePhase);
      const topY = 156;
      ctx.fillStyle = P.knifeSteel;
      ctx.beginPath();
      ctx.moveTo(o.x - 2, topY);
      ctx.lineTo(o.x + o.w + 2, topY);
      ctx.lineTo(o.x + o.w / 2 + 4, tipY);
      ctx.lineTo(o.x + o.w / 2 - 4, tipY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#8a8f96';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(o.x + 2, topY + 6);
      ctx.lineTo(o.x + o.w / 2, tipY - 8);
      ctx.stroke();
      // Glint.
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(o.x + 3, topY + 14);
      ctx.lineTo(o.x + 8, topY + 14);
      ctx.lineTo(o.x + o.w / 2 - 1, tipY - 12);
      ctx.lineTo(o.x + o.w / 2 - 4, tipY - 12);
      ctx.closePath();
      ctx.fill();
      // Handle.
      ctx.fillStyle = '#3d2200';
      rr(ctx, o.x - 2, 128, o.w + 4, 22, 4);
      ctx.fill();
    } else if (o.kind === 'haystack') {
      ctx.fillStyle = '#e8c95a';
      ctx.beginPath();
      ctx.moveTo(o.x, gy);
      ctx.quadraticCurveTo(o.x + o.w / 2, gy - 96, o.x + o.w, gy);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c9a83d';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const hx = o.x + 12 + i * 12;
        ctx.beginPath();
        ctx.moveTo(hx, gy - 12 - (i % 3) * 14);
        ctx.lineTo(hx + 6, gy - 30 - (i % 3) * 14);
        ctx.stroke();
      }
      if (S.nearHay) {
        ctx.fillStyle = '#fff';
        rr(ctx, o.x + 8, gy - 96, 68, 24, 8);
        ctx.fill();
        ctx.fillStyle = '#222';
        ctx.font = 'bold 14px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Press E — hide!', o.x + 42, gy - 79);
      }
    }
  }

  function drawPickup(ctx, p, S) {
    const bob = Math.sin(S.time * 4 + p.x * 0.05) * 3;
    if (p.kind === 'corn') {
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.fillStyle = P.corn;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 12, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#c9a83d';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-3, -8);
      ctx.lineTo(-3, 8);
      ctx.moveTo(1, -9);
      ctx.lineTo(1, 9);
      ctx.stroke();
      ctx.fillStyle = '#5f7a2e';
      ctx.beginPath();
      ctx.moveTo(-6, 8);
      ctx.lineTo(0, 16);
      ctx.lineTo(6, 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (p.kind === 'feather') {
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.rotate(Math.sin(S.time * 3) * 0.3);
      ctx.fillStyle = P.featherGold;
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a6a3d';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(0, 18);
      ctx.stroke();
      ctx.fillStyle = '#fff';
      for (let i = 0; i < 3; i++) {
        const a = S.time * 2 + i * 2.1;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 14, Math.sin(a) * 20, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    } else if (p.kind === 'gravy') {
      ctx.save();
      ctx.translate(p.x, p.y + bob);
      ctx.fillStyle = '#fff';
      ctx.beginPath();
      ctx.moveTo(-16, -6);
      ctx.quadraticCurveTo(0, 14, 16, -6);
      ctx.quadraticCurveTo(0, 2, -16, -6);
      ctx.fill();
      ctx.fillStyle = '#c98a3d';
      ctx.beginPath();
      ctx.ellipse(0, -4, 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#888';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(12, -8);
      ctx.quadraticCurveTo(22, -12, 20, -2);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawParticles(ctx, S) {
    for (const pt of S.world.particles) {
      ctx.globalAlpha = Math.max(0, pt.life);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (const f of S.world.floaters) {
      ctx.globalAlpha = Math.max(0, f.life);
      ctx.fillStyle = f.color;
      ctx.font = 'bold 18px sans-serif';
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  // ------------------------------------------------------------ HUD
  function drawHUD(ctx, S) {
    // Top bar.
    ctx.fillStyle = 'rgba(30,18,8,0.55)';
    rr(ctx, 12, 10, 936, 56, 12);
    ctx.fill();
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('SCORE ' + S.score, 28, 32);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(S.distance.toFixed(0) + ' m  ·  ' + TGE.ZONES[S.zone].name, 28, 54);

    // Progress to the forest gate.
    const px = 330, pw = 260;
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, px, 26, pw, 12, 6);
    ctx.fill();
    ctx.fillStyle = '#7a9a3d';
    rr(ctx, px, 26, pw * Math.min(1, S.distance / C.WIN_DISTANCE), 12, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FOREST GATE ' + C.WIN_DISTANCE + 'm', px + pw / 2, 52);
    // Little finish flag at the end of the progress bar.
    ctx.fillStyle = '#7a9a3d';
    ctx.fillRect(px + pw + 8, 14, 3, 24);
    ctx.beginPath();
    ctx.moveTo(px + pw + 11, 14);
    ctx.lineTo(px + pw + 26, 19);
    ctx.lineTo(px + pw + 11, 24);
    ctx.closePath();
    ctx.fill();

    // Farmer gap bar.
    const bx = 660, bw = 180;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffb0a0';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('FARMER', bx, 26);
    const gapCol = S.gap > 0.45 ? '#7ac74f' : S.gap > 0.25 ? '#ffb02e' : '#e83a2a';
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, bx, 32, bw, 12, 6);
    ctx.fill();
    ctx.fillStyle = gapCol;
    rr(ctx, bx, 32, bw * Math.max(0, S.gap), 12, 6);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(S.gap > 0.45 ? 'far behind' : S.gap > 0.25 ? "HE'S CLOSE!" : 'RUN!!', bx, 56);
    if (S.player.shield) {
      ctx.fillStyle = P.gravy;
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText('SHIELD', bx + 130, 56);
    }

    // Danger vignette when the farmer is close.
    if (S.gap < 0.45) {
      const pulse = 0.12 + 0.1 * Math.sin(S.time * 6);
      ctx.strokeStyle = 'rgba(232,58,42,' + pulse.toFixed(3) + ')';
      ctx.lineWidth = 26;
      ctx.strokeRect(0, 0, C.W, C.H);
    }

    // Banner.
    if (S.banner && S.banner.t > 0) {
      const a = Math.min(1, S.banner.t);
      ctx.globalAlpha = a;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 44px sans-serif';
      ctx.strokeStyle = 'rgba(30,18,8,0.8)';
      ctx.lineWidth = 8;
      ctx.strokeText(S.banner.text, C.W / 2, 190);
      ctx.fillText(S.banner.text, C.W / 2, 190);
      if (S.banner.sub) {
        ctx.font = 'bold 18px sans-serif';
        ctx.strokeText(S.banner.sub, C.W / 2, 222);
        ctx.fillText(S.banner.sub, C.W / 2, 222);
      }
      ctx.globalAlpha = 1;
    }

    if (S.player.hiding) {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 20px sans-serif';
      ctx.strokeStyle = 'rgba(30,18,8,0.8)';
      ctx.lineWidth = 5;
      ctx.strokeText('HIDING… shhh!', C.W / 2, 250);
      ctx.fillText('HIDING… shhh!', C.W / 2, 250);
    }

    ctx.textAlign = 'right';
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '12px sans-serif';
    ctx.fillText('P pause · M sound · F fullscreen', C.W - 14, C.H - 12);
  }

  // ------------------------------------------------------------ screens
  function button(ctx, b, label, sub) {
    ctx.fillStyle = b.hover ? '#ffb02e' : '#ff8c1a';
    rr(ctx, b.x, b.y, b.w, b.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#7a3d00';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, b.x + b.w / 2, b.y + (sub ? 28 : 34));
    if (sub) {
      ctx.font = '13px sans-serif';
      ctx.fillText(sub, b.x + b.w / 2, b.y + 46);
    }
  }

  function drawTitle(ctx, S) {
    drawBackground(ctx, S);
    drawGround(ctx, S);
    // Big turkey, right side (clear of the centred buttons), farmer closing in from the left.
    // Note: drawTurkey offsets by the turkey's own x/y, so pose it at the origin.
    ctx.save();
    ctx.translate(760, 470);
    ctx.scale(1.8, 1.8);
    const fake = TGE.Turkey.create();
    fake.x = 0;
    fake.y = 0;
    fake.runPhase = Math.sin(S.time * 2) * 0.4;
    fake.gobbleT = (Math.sin(S.time * 0.7) > 0.55) ? 1 : 0;
    drawTurkey(ctx, fake, S);
    ctx.restore();
    const f = TGE.Farmer.create();
    f.runPhase = S.time * 3;
    const saveGap = S.gap;
    S.gap = 0.12;
    drawFarmer(ctx, f, S);
    S.gap = saveGap;

    ctx.fillStyle = 'rgba(30,18,8,0.45)';
    ctx.fillRect(0, 0, C.W, C.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 64px sans-serif';
    ctx.strokeStyle = 'rgba(60,30,0,0.9)';
    ctx.lineWidth = 10;
    ctx.strokeText("TOM'S GREAT", C.W / 2, 110);
    ctx.fillText("TOM'S GREAT", C.W / 2, 110);
    ctx.fillStyle = '#ff8c1a';
    ctx.strokeText('ESCAPE', C.W / 2, 172);
    ctx.fillText('ESCAPE', C.W / 2, 172);
    ctx.fillStyle = '#fff';
    ctx.font = 'italic bold 20px sans-serif';
    ctx.fillText('A Thanksgiving turkey\u2019s last run — don\u2019t be dinner!', C.W / 2, 206);

    const buttons = [];
    buttons.push({ id: 'start', x: C.W / 2 - 130, y: 300, w: 260, h: 56 });
    buttons.push({ id: 'howto', x: C.W / 2 - 130, y: 366, w: 260, h: 44 });
    buttons.push({ id: 'sound', x: C.W / 2 - 130, y: 420, w: 260, h: 44 });
    for (const b of buttons) b.hover = S.hoverId === b.id;
    button(ctx, buttons[0], '▶  START RUN');
    button(ctx, buttons[1], 'HOW TO PLAY', 'keys, hiding & the farmer');
    button(ctx, buttons[2], S.muted ? 'SOUND: OFF' : 'SOUND: ON', 'M to toggle');
    S.buttons = buttons;

    if (S.showHelp) {
      ctx.fillStyle = 'rgba(20,12,4,0.92)';
      rr(ctx, 180, 96, 600, 340, 16);
      ctx.fill();
      ctx.strokeStyle = '#ffb02e';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText('HOW TO PLAY', C.W / 2, 134);
      ctx.fillStyle = '#fff';
      ctx.font = '16px sans-serif';
      const lines = [
        'SPACE / W / ↑ / CLICK — jump the fences, pumpkins and barrels',
        'S / ↓ — slide under the carving knife',
        'E — hide in a haystack when the farmer is close',
        'Grab corn (+25) and golden feathers (+100). Gravy = one free hit.',
        'Every hit lets the farmer gain. If he reaches you — CAUGHT!',
        'Run 1500 m through Farmyard, Barnyard and Kitchen',
        'to reach the forest gate and ESCAPE Thanksgiving.',
        '',
        'P pause · M sound · F fullscreen · R restart',
      ];
      lines.forEach(function (ln, i) { ctx.fillText(ln, C.W / 2, 166 + i * 26); });
      const closeBtn = { id: 'close-help', x: C.W / 2 - 80, y: 396, w: 160, h: 34 };
      closeBtn.hover = S.hoverId === closeBtn.id;
      button(ctx, closeBtn, 'GOT IT!');
      S.buttons.push(closeBtn);
    }

    if (S.best > 0) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText('Best escape: ' + S.best.toFixed(0) + ' m', C.W / 2, 492);
    }
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '13px sans-serif';
    ctx.fillText('An original game — art, sound and code made for this bounty.', C.W / 2, 522);
  }

  function drawPause(ctx, S) {
    ctx.lineJoin = 'round';
    ctx.fillStyle = 'rgba(20,12,4,0.7)';
    ctx.fillRect(0, 0, C.W, C.H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 54px sans-serif';
    ctx.fillText('PAUSED', C.W / 2, 170);
    ctx.fillStyle = '#fff';
    ctx.font = '18px sans-serif';
    ctx.fillText('Tom is catching his breath. The farmer is not.', C.W / 2, 206);
    const buttons = [
      { id: 'resume', x: C.W / 2 - 130, y: 260, w: 260, h: 52 },
      { id: 'restart', x: C.W / 2 - 130, y: 324, w: 260, h: 52 },
      { id: 'menu', x: C.W / 2 - 130, y: 388, w: 260, h: 52 },
    ];
    for (const b of buttons) b.hover = S.hoverId === b.id;
    button(ctx, buttons[0], 'RESUME');
    button(ctx, buttons[1], 'RESTART');
    button(ctx, buttons[2], 'MAIN MENU');
    S.buttons = buttons;
  }

  function drawEnd(ctx, S, won) {
    ctx.lineJoin = 'round';
    ctx.fillStyle = won ? 'rgba(20,50,16,0.55)' : 'rgba(50,10,6,0.72)';
    ctx.fillRect(0, 0, C.W, C.H);
    ctx.textAlign = 'center';
    if (won) {
      // Confetti.
      for (let i = 0; i < 60; i++) {
        const a = S.time * 1.4 + i * 2.4;
        const cx = 480 + Math.cos(a) * (140 + (i % 5) * 60);
        const cy = 120 + Math.sin(a * 1.7) * 60 + (i % 7) * 14;
        ctx.fillStyle = ['#ffd94d', '#e83a2a', '#7ac74f', '#2e5aa8', '#ff8c1a'][i % 5];
        ctx.fillRect(cx, cy, 8, 5);
      }
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 58px sans-serif';
      ctx.strokeStyle = 'rgba(20,40,10,0.9)';
      ctx.lineWidth = 9;
      ctx.strokeText('ESCAPED!', C.W / 2, 120);
      ctx.fillText('ESCAPED!', C.W / 2, 120);
      ctx.fillStyle = '#fff';
      ctx.font = 'italic bold 20px sans-serif';
      ctx.fillText('Tom made it to the woods — Thanksgiving is saved!', C.W / 2, 156);
    } else {
      ctx.fillStyle = '#ffb0a0';
      ctx.font = 'bold 58px sans-serif';
      ctx.strokeStyle = 'rgba(40,8,2,0.9)';
      ctx.lineWidth = 9;
      ctx.strokeText('CAUGHT!', C.W / 2, 120);
      ctx.fillText('CAUGHT!', C.W / 2, 120);
      ctx.fillStyle = '#fff';
      ctx.font = 'italic bold 20px sans-serif';
      ctx.fillText('The farmer got Tom at ' + S.distance.toFixed(0) + ' m. Dinner is served…', C.W / 2, 156);
      ctx.font = '16px sans-serif';
      ctx.fillText('…unless you run again.', C.W / 2, 182);
    }
    // Score breakdown.
    const bd = S.breakdown;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    rr(ctx, C.W / 2 - 210, 210, 420, 132, 12);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '17px sans-serif';
    const rows = [
      ['Distance', bd.distancePts + ' pts'],
      ['Corn & feathers', bd.pickupPts + ' pts'],
      ['Zone bonuses', bd.zonePts + ' pts'],
      ['TOTAL SCORE', S.score + ' pts'],
    ];
    rows.forEach(function (r, i) {
      ctx.textAlign = 'left';
      ctx.fillText(r[0], C.W / 2 - 190, 240 + i * 28);
      ctx.textAlign = 'right';
      ctx.font = i === 3 ? 'bold 19px sans-serif' : '17px sans-serif';
      ctx.fillText(r[1], C.W / 2 + 190, 240 + i * 28);
      ctx.font = '17px sans-serif';
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Best distance: ' + S.best.toFixed(0) + ' m  ·  Time: ' + S.elapsed.toFixed(1) + ' s', C.W / 2, 372);
    const buttons = [
      { id: 'restart', x: C.W / 2 - 130, y: 396, w: 260, h: 52 },
      { id: 'menu', x: C.W / 2 - 130, y: 458, w: 260, h: 44 },
    ];
    for (const b of buttons) b.hover = S.hoverId === b.id;
    button(ctx, buttons[0], '↻  RUN AGAIN');
    button(ctx, buttons[1], 'MAIN MENU');
    S.buttons = buttons;
  }

  function render(ctx, S) {
    ctx.clearRect(0, 0, C.W, C.H);
    ctx.lineJoin = 'round'; // stroked text (title, banners) must not grow miter spikes
    ctx.save();
    if (S.shake > 0) {
      ctx.translate((Math.random() - 0.5) * S.shake * 14, (Math.random() - 0.5) * S.shake * 14);
    }
    if (S.mode === 'title') {
      drawTitle(ctx, S);
      ctx.restore();
      return;
    }
    drawBackground(ctx, S);
    drawGround(ctx, S);
    for (const o of S.world.obstacles) {
      if (o.x > -140 && o.x < C.W + 140) drawObstacle(ctx, o, S);
    }
    for (const p of S.world.pickups) {
      if (!p.taken && p.x > -40 && p.x < C.W + 40) drawPickup(ctx, p, S);
    }
    drawTurkey(ctx, S.player, S);
    if (S.mode !== 'escaped') drawFarmer(ctx, S.farmer, S);
    drawParticles(ctx, S);
    if (S.mode === 'play' || S.mode === 'pause') drawHUD(ctx, S);
    ctx.restore();
    if (S.mode === 'pause') drawPause(ctx, S);
    if (S.mode === 'caught') drawEnd(ctx, S, false);
    if (S.mode === 'escaped') drawEnd(ctx, S, true);
  }

  return { render: render, button: button };
})();
