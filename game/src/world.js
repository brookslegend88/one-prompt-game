// Orbit Hop — the world. One file, one job: the star, the orbit rings and
// the background stars. It draws the field and knows nothing about the
// comet, the asteroids or the score.
(function (global) {
  'use strict';

  var CFG = global.OrbitHopConfig;

  // A fixed field of background stars, placed once so they never twinkle
  // into a new pattern mid-game.
  var backgroundStars = [];
  (function seedBackground() {
    var seed = 20261202;
    function rnd() {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    }
    for (var i = 0; i < 90; i++) {
      backgroundStars.push({
        x: rnd() * CFG.width,
        y: rnd() * CFG.height,
        r: 0.6 + rnd() * 1.4,
        a: 0.25 + rnd() * 0.55,
      });
    }
  })();

  function drawBackground(ctx) {
    ctx.fillStyle = CFG.colors.background;
    ctx.fillRect(0, 0, CFG.width, CFG.height);
    for (var i = 0; i < backgroundStars.length; i++) {
      var s = backgroundStars[i];
      ctx.globalAlpha = s.a;
      ctx.fillStyle = '#cfe6ff';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawStar(ctx, time) {
    var x = CFG.starX;
    var y = CFG.starY;
    var pulse = 1 + Math.sin(time * 1.6) * 0.04;
    var glow = ctx.createRadialGradient(x, y, 4, x, y, CFG.starRadius * 3.2);
    glow.addColorStop(0, CFG.colors.starGlow);
    glow.addColorStop(0.35, 'rgba(255, 190, 80, 0.28)');
    glow.addColorStop(1, 'rgba(255, 190, 80, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, CFG.starRadius * 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CFG.colors.starCore;
    ctx.beginPath();
    ctx.arc(x, y, CFG.starRadius * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 240, 190, 0.85)';
    ctx.beginPath();
    ctx.arc(x - 8, y - 9, CFG.starRadius * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawRings(ctx, activeRing) {
    for (var i = 0; i < CFG.rings.length; i++) {
      ctx.strokeStyle = i === activeRing ? CFG.colors.ringActive : CFG.colors.ring;
      ctx.lineWidth = i === activeRing ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.arc(CFG.starX, CFG.starY, CFG.rings[i], 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  global.OrbitHopWorld = {
    drawBackground: drawBackground,
    drawStar: drawStar,
    drawRings: drawRings,
  };
})(typeof window !== 'undefined' ? window : globalThis);
