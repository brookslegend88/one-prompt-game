// Orbit Hop — boot and input. One file, one job: start the game, wire the
// keyboard, mouse and touch to it, and run the self-test (?selftest=1)
// that proves the loop, the hop, the pickup and the crash all work.
(function (global) {
  'use strict';

  var CFG = global.OrbitHopConfig;
  var Game = global.OrbitHopGame;
  var Audio = global.OrbitHopAudio;

  function boot() {
    var canvas = document.getElementById('game');
    canvas.width = CFG.width;
    canvas.height = CFG.height;
    var game = Game.create(canvas);

    function hop() { Game.onHop(game); }

    document.addEventListener('keydown', function (e) {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        hop();
      } else if (e.code === 'KeyR') {
        if (game.state === Game.states.over) Game.startGame(game);
      } else if (e.code === 'KeyP') {
        Game.togglePause(game);
      } else if (e.code === 'KeyM') {
        Audio.toggleMute();
      }
    });
    canvas.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      hop();
    });
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });

    function loop(ts) {
      Game.frame(game, ts);
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);

    // Expose the game for tests and debugging.
    global.__orbitHop = game;
    return game;
  }

  // Self-test: drives the state machine without a human and reports.
  // Open game/index.html?selftest=1 — the page writes SELFTEST PASS or
  // SELFTEST FAIL into #selftest and document.title.
  function selfTest(game) {
    var out = document.getElementById('selftest');
    function fail(msg) {
      out.textContent = 'SELFTEST FAIL: ' + msg;
      document.title = 'SELFTEST FAIL: ' + msg;
      console.error('SELFTEST FAIL: ' + msg);
    }
    try {
      if (game.state !== Game.states.title) return fail('starts on title');
      Game.onHop(game); // starts the game
      if (game.state !== Game.states.playing) return fail('hop starts play');
      var ringBefore = game.comet.ring;
      Game.onHop(game); // hops a ring
      if (game.comet.ring === ringBefore && !game.comet.hopping) return fail('hop changes ring');
      // Force a stardust pickup: put the mote on the comet.
      var pos = global.OrbitHopComet.positionOf(game.comet);
      game.hazards.stardust.x = pos.x;
      game.hazards.stardust.y = pos.y;
      var scoreBefore = game.score;
      Game.step(game, 0.016);
      if (game.score !== scoreBefore + 1) return fail('stardust scores');
      // Force a crash: put an asteroid on the comet.
      game.hazards.asteroids.push({
        x: pos.x, y: pos.y, vx: 0, vy: 0, r: 14, rot: 0, rotSpeed: 0,
        bumps: [1, 1, 1, 1, 1, 1, 1, 1],
      });
      Game.step(game, 0.016);
      if (game.state !== Game.states.over) return fail('asteroid ends game');
      if (game.best !== game.score) return fail('best records score');
      Game.onHop(game); // restarts
      if (game.state !== Game.states.playing || game.score !== 0) return fail('restart resets');
      out.textContent = 'SELFTEST PASS';
      document.title = 'SELFTEST PASS';
      console.log('SELFTEST PASS');
    } catch (err) {
      fail(err && err.message ? err.message : String(err));
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var game = boot();
    if (/[?&]selftest=1/.test(global.location.search)) {
      setTimeout(function () { selfTest(game); }, 300);
    }
  });
})(typeof window !== 'undefined' ? window : globalThis);
