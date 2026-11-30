// Orbit Hop — the comet. One file, one job: where the comet is, how it
// hops between rings, and its trail. It knows nothing about asteroids,
// stardust or the score.
(function (global) {
  'use strict';

  var CFG = global.OrbitHopConfig;

  function createComet() {
    return {
      ring: CFG.cometStartRing,
      angle: CFG.cometStartAngle,
      // Hop animation: fromRadius -> toRadius over hopDuration seconds.
      hopping: false,
      hopT: 0,
      fromRadius: CFG.rings[CFG.cometStartRing],
      toRadius: CFG.rings[CFG.cometStartRing],
      trail: [], // past {x, y} points, newest last
    };
  }

  // Current orbital radius, honouring a hop in progress.
  function radiusOf(comet) {
    if (!comet.hopping) return CFG.rings[comet.ring];
    var k = Math.min(1, comet.hopT / CFG.hopDuration);
    var eased = 1 - Math.pow(1 - k, 2); // ease-out: fast off, soft landing
    return comet.fromRadius + (comet.toRadius - comet.fromRadius) * eased;
  }

  function positionOf(comet) {
    var r = radiusOf(comet);
    return {
      x: CFG.starX + Math.cos(comet.angle) * r,
      y: CFG.starY + Math.sin(comet.angle) * r,
      r: r,
    };
  }

  // Hop to the next ring outward; from the outer ring, wrap to the inner.
  // Returns false when a hop is already in flight.
  function hop(comet) {
    if (comet.hopping) return false;
    var next = (comet.ring + 1) % CFG.rings.length;
    comet.fromRadius = radiusOf(comet);
    comet.ring = next;
    comet.toRadius = CFG.rings[next];
    comet.hopT = 0;
    comet.hopping = true;
    return true;
  }

  function update(comet, dt, angularSpeed) {
    comet.angle += angularSpeed * dt;
    if (comet.angle > Math.PI * 2) comet.angle -= Math.PI * 2;
    if (comet.hopping) {
      comet.hopT += dt;
      if (comet.hopT >= CFG.hopDuration) {
        comet.hopping = false;
        comet.hopT = 0;
      }
    }
    var p = positionOf(comet);
    comet.trail.push({ x: p.x, y: p.y });
    if (comet.trail.length > 26) comet.trail.shift();
  }

  function draw(ctx, comet) {
    // Trail, oldest faintest.
    for (var i = 0; i < comet.trail.length; i++) {
      var t = comet.trail[i];
      var k = i / comet.trail.length;
      ctx.globalAlpha = k * 0.5;
      ctx.fillStyle = CFG.colors.cometTrail;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 2 + k * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    var p = positionOf(comet);
    // Glow, then the comet head.
    var glow = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, CFG.cometRadius * 2.4);
    glow.addColorStop(0, 'rgba(190, 240, 255, 0.55)');
    glow.addColorStop(1, 'rgba(190, 240, 255, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(p.x, p.y, CFG.cometRadius * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CFG.colors.comet;
    ctx.beginPath();
    ctx.arc(p.x, p.y, CFG.cometRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7fc7e8';
    ctx.beginPath();
    ctx.arc(p.x - 3, p.y - 3, CFG.cometRadius * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }

  global.OrbitHopComet = {
    create: createComet,
    hop: hop,
    update: update,
    draw: draw,
    positionOf: positionOf,
    radiusOf: radiusOf,
  };
})(typeof window !== 'undefined' ? window : globalThis);
