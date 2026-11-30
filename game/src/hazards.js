// Orbit Hop — hazards and pickups. One file, one job: the asteroids that
// drift across the field and the stardust the comet collects. It spawns,
// moves and draws them, and answers collision and collection questions.
(function (global) {
  'use strict';

  var CFG = global.OrbitHopConfig;

  function randomAsteroid(score) {
    // Enter from a random edge, heading across the field.
    var edge = Math.floor(Math.random() * 4);
    var x, y;
    if (edge === 0) { x = -30; y = Math.random() * CFG.height; }
    else if (edge === 1) { x = CFG.width + 30; y = Math.random() * CFG.height; }
    else if (edge === 2) { x = Math.random() * CFG.width; y = -30; }
    else { x = Math.random() * CFG.width; y = CFG.height + 30; }
    var tx = CFG.starX + (Math.random() - 0.5) * 260;
    var ty = CFG.starY + (Math.random() - 0.5) * 260;
    var dx = tx - x;
    var dy = ty - y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var speed = Math.min(
      CFG.asteroidMaxSpeedCap,
      CFG.asteroidMinSpeed + Math.random() * (CFG.asteroidMaxSpeed - CFG.asteroidMinSpeed) +
        score * CFG.asteroidSpeedPerPoint
    );
    return {
      x: x, y: y,
      vx: (dx / len) * speed,
      vy: (dy / len) * speed,
      r: CFG.asteroidMinRadius + Math.random() * (CFG.asteroidMaxRadius - CFG.asteroidMinRadius),
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.6,
      // A fixed craggy outline so each rock keeps its shape.
      bumps: [0.82, 1.08, 0.9, 1.12, 0.86, 1.05, 0.92, 1.1],
    };
  }

  function randomStardust() {
    var ring = CFG.rings[Math.floor(Math.random() * CFG.rings.length)];
    var angle = Math.random() * Math.PI * 2;
    return {
      x: CFG.starX + Math.cos(angle) * ring,
      y: CFG.starY + Math.sin(angle) * ring,
      ring: ring,
      angle: angle,
      age: 0,
      pulse: Math.random() * Math.PI * 2,
    };
  }

  function createHazards() {
    return {
      asteroids: [],
      stardust: randomStardust(),
      spawnTimer: 1.2,
    };
  }

  function update(hazards, dt, score) {
    // Asteroid spawns, quickening as the score grows.
    var interval = Math.max(
      CFG.asteroidMinInterval,
      CFG.asteroidStartInterval - score * CFG.asteroidIntervalPerPoint
    );
    hazards.spawnTimer -= dt;
    if (hazards.spawnTimer <= 0 && hazards.asteroids.length < CFG.asteroidMaxAlive) {
      hazards.asteroids.push(randomAsteroid(score));
      hazards.spawnTimer = interval * (0.75 + Math.random() * 0.5);
    }
    for (var i = hazards.asteroids.length - 1; i >= 0; i--) {
      var a = hazards.asteroids[i];
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.rot += a.rotSpeed * dt;
      if (a.x < -60 || a.x > CFG.width + 60 || a.y < -60 || a.y > CFG.height + 60) {
        hazards.asteroids.splice(i, 1);
      }
    }
    // Stardust fades and respawns when missed for too long.
    hazards.stardust.age += dt;
    hazards.stardust.pulse += dt * 4;
    if (hazards.stardust.age > CFG.stardustLifetime) {
      hazards.stardust = randomStardust();
    }
  }

  // True when any asteroid touches the comet.
  function hitsComet(hazards, cometPos) {
    for (var i = 0; i < hazards.asteroids.length; i++) {
      var a = hazards.asteroids[i];
      var dx = a.x - cometPos.x;
      var dy = a.y - cometPos.y;
      var rr = a.r + CFG.cometRadius - 3;
      if (dx * dx + dy * dy < rr * rr) return true;
    }
    return false;
  }

  // True when the comet picks up the stardust; a fresh mote is spawned.
  function collectsStardust(hazards, cometPos) {
    var s = hazards.stardust;
    var dx = s.x - cometPos.x;
    var dy = s.y - cometPos.y;
    if (dx * dx + dy * dy < CFG.stardustCollectRadius * CFG.stardustCollectRadius) {
      hazards.stardust = randomStardust();
      return true;
    }
    return false;
  }

  function drawAsteroid(ctx, a) {
    ctx.save();
    ctx.translate(a.x, a.y);
    ctx.rotate(a.rot);
    ctx.fillStyle = CFG.colors.asteroid;
    ctx.beginPath();
    for (var i = 0; i < a.bumps.length; i++) {
      var ang = (i / a.bumps.length) * Math.PI * 2;
      var rr = a.r * a.bumps[i];
      if (i === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
      else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = CFG.colors.asteroidDark;
    ctx.beginPath();
    ctx.arc(-a.r * 0.25, -a.r * 0.2, a.r * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(a.r * 0.3, a.r * 0.25, a.r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function draw(ctx, hazards, time) {
    for (var i = 0; i < hazards.asteroids.length; i++) {
      drawAsteroid(ctx, hazards.asteroids[i]);
    }
    var s = hazards.stardust;
    var twinkle = 0.7 + Math.sin(s.pulse) * 0.3;
    var glow = ctx.createRadialGradient(s.x, s.y, 1, s.x, s.y, CFG.stardustRadius * 3);
    glow.addColorStop(0, CFG.colors.stardustGlow);
    glow.addColorStop(1, 'rgba(255, 215, 106, 0)');
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(s.x, s.y, CFG.stardustRadius * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CFG.colors.stardust;
    ctx.beginPath();
    ctx.arc(s.x, s.y, CFG.stardustRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // A four-point sparkle on the mote.
    ctx.strokeStyle = 'rgba(255, 240, 190, 0.9)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(s.x - 13, s.y);
    ctx.lineTo(s.x + 13, s.y);
    ctx.moveTo(s.x, s.y - 13);
    ctx.lineTo(s.x, s.y + 13);
    ctx.stroke();
  }

  global.OrbitHopHazards = {
    create: createHazards,
    update: update,
    draw: draw,
    hitsComet: hitsComet,
    collectsStardust: collectsStardust,
  };
})(typeof window !== 'undefined' ? window : globalThis);
