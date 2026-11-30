// Orbit Hop — tuning constants. One file, one job: every number the game
// plays by lives here, so the feel can be tuned without touching logic.
(function (global) {
  'use strict';

  var CONFIG = {
    // Canvas (internal resolution; CSS scales it to fit).
    width: 960,
    height: 600,
    // Star at the centre of the field.
    starX: 480,
    starY: 300,
    starRadius: 34,
    // The three orbit rings, inner to outer.
    rings: [92, 152, 212],
    // Comet.
    cometRadius: 13,
    cometStartRing: 1,
    cometStartAngle: -Math.PI / 2,
    cometAngularSpeed: 1.55, // radians per second, before the level ramp
    cometSpeedPerPoint: 0.02, // extra rad/s per stardust collected
    cometMaxAngularSpeed: 2.6,
    hopDuration: 0.16, // seconds a hop's radius animation takes
    // Asteroids.
    asteroidMinRadius: 11,
    asteroidMaxRadius: 22,
    asteroidStartInterval: 1.9, // seconds between spawns, before the ramp
    asteroidMinInterval: 0.7,
    asteroidIntervalPerPoint: 0.05, // interval shrinks this much per point
    asteroidMinSpeed: 55, // px per second
    asteroidMaxSpeed: 130,
    asteroidSpeedPerPoint: 2.5,
    asteroidMaxSpeedCap: 260,
    asteroidMaxAlive: 14,
    // Stardust.
    stardustRadius: 9,
    stardustCollectRadius: 26, // comet centre to stardust centre
    stardustLifetime: 9, // seconds before a missed mote fades and respawns
    // Colours.
    colors: {
      background: '#070b1a',
      starCore: '#fff7d6',
      starGlow: '#ffcf5c',
      ring: 'rgba(120, 200, 255, 0.28)',
      ringActive: 'rgba(140, 220, 255, 0.75)',
      comet: '#eafcff',
      cometTrail: 'rgba(120, 220, 255, 0.55)',
      asteroid: '#8b93a7',
      asteroidDark: '#565e73',
      stardust: '#ffd76a',
      stardustGlow: 'rgba(255, 215, 106, 0.5)',
      hud: '#eafcff',
      hudDim: 'rgba(234, 252, 255, 0.6)',
      danger: '#ff5d73',
    },
  };

  global.OrbitHopConfig = CONFIG;
})(typeof window !== 'undefined' ? window : globalThis);
