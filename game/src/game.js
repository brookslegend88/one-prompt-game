// Orbit Hop — the game itself. One file, one job: the state machine
// (title, playing, over), the loop, the score and the HUD. It wires the
// world, the comet and the hazards together and nothing else.
(function (global) {
  'use strict';

  var CFG = global.OrbitHopConfig;
  var World = global.OrbitHopWorld;
  var Comet = global.OrbitHopComet;
  var Hazards = global.OrbitHopHazards;
  var Audio = global.OrbitHopAudio;

  var STATE_TITLE = 'title';
  var STATE_PLAYING = 'playing';
  var STATE_OVER = 'over';

  function createGame(canvas) {
    var ctx = canvas.getContext('2d');
    return {
      canvas: canvas,
      ctx: ctx,
      state: STATE_TITLE,
      paused: false,
      time: 0,
      score: 0,
      best: 0,
      hops: 0,
      comet: Comet.create(),
      hazards: Hazards.create(),
      lastTs: 0,
      flash: 0, // red flash on crash, 0..1
    };
  }

  function angularSpeed(game) {
    return Math.min(
      CFG.cometMaxAngularSpeed,
      CFG.cometAngularSpeed + game.score * CFG.cometSpeedPerPoint
    );
  }

  function startGame(game) {
    game.state = STATE_PLAYING;
    game.score = 0;
    game.hops = 0;
    game.comet = Comet.create();
    game.hazards = Hazards.create();
    game.flash = 0;
    Audio.start();
  }

  function endGame(game) {
    game.state = STATE_OVER;
    game.flash = 1;
    if (game.score > game.best) game.best = game.score;
    Audio.crash();
  }

  // One hop input. On the title screen it starts the game; while playing
  // it hops the comet; on the game-over screen it restarts.
  function onHop(game) {
    Audio.unlock();
    if (game.state === STATE_TITLE) {
      startGame(game);
      return;
    }
    if (game.state === STATE_OVER) {
      startGame(game);
      return;
    }
    if (game.paused) return;
    if (Comet.hop(game.comet)) {
      game.hops++;
      Audio.hop();
    }
  }

  function togglePause(game) {
    if (game.state !== STATE_PLAYING) return;
    game.paused = !game.paused;
  }

  function step(game, dt) {
    game.time += dt;
    if (game.flash > 0) game.flash = Math.max(0, game.flash - dt * 1.8);
    if (game.state === STATE_TITLE) {
      // The comet drifts on its own behind the title.
      Comet.update(game.comet, dt, CFG.cometAngularSpeed * 0.6);
      return;
    }
    if (game.state !== STATE_PLAYING || game.paused) return;
    Comet.update(game.comet, dt, angularSpeed(game));
    Hazards.update(game.hazards, dt, game.score);
    var pos = Comet.positionOf(game.comet);
    if (Hazards.collectsStardust(game.hazards, pos)) {
      game.score++;
      Audio.collect();
    }
    if (Hazards.hitsComet(game.hazards, pos)) {
      endGame(game);
    }
  }

  function drawHud(ctx, game) {
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = CFG.colors.hud;
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText('SCORE  ' + game.score, 18, 14);
    ctx.fillStyle = CFG.colors.hudDim;
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText('BEST  ' + game.best, 18, 48);
    ctx.textAlign = 'right';
    ctx.fillText('HOPS  ' + game.hops, CFG.width - 18, 14);
    ctx.fillText('SPACE / CLICK — hop   ·   P — pause   ·   M — sound', CFG.width - 18, 48);
    ctx.textAlign = 'left';
  }

  function drawCenterText(ctx, lines) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    var y = CFG.height / 2 - (lines.length - 1) * 28;
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      ctx.font = line.font;
      ctx.fillStyle = line.color;
      ctx.fillText(line.text, CFG.width / 2, y);
      y += 56;
    }
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
  }

  function draw(game) {
    var ctx = game.ctx;
    World.drawBackground(ctx);
    World.drawStar(ctx, game.time);
    World.drawRings(ctx, game.state === STATE_PLAYING ? game.comet.ring : -1);
    Hazards.draw(ctx, game.hazards, game.time);
    Comet.draw(ctx, game.comet);
    drawHud(ctx, game);
    if (game.state === STATE_TITLE) {
      ctx.fillStyle = 'rgba(7, 11, 26, 0.45)';
      ctx.fillRect(0, 0, CFG.width, CFG.height);
      drawCenterText(ctx, [
        { text: 'ORBIT HOP', font: 'bold 64px system-ui, sans-serif', color: CFG.colors.hud },
        { text: 'one button. one comet. how long can you keep it alive?', font: '20px system-ui, sans-serif', color: CFG.colors.hudDim },
        { text: 'SPACE or CLICK to hop orbits · dodge the rocks · catch the stardust', font: '20px system-ui, sans-serif', color: CFG.colors.hudDim },
        { text: 'press SPACE or CLICK to start', font: 'bold 22px system-ui, sans-serif', color: CFG.colors.stardust },
      ]);
    } else if (game.state === STATE_OVER) {
      ctx.fillStyle = 'rgba(7, 11, 26, 0.55)';
      ctx.fillRect(0, 0, CFG.width, CFG.height);
      drawCenterText(ctx, [
        { text: 'CRASHED', font: 'bold 56px system-ui, sans-serif', color: CFG.colors.danger },
        { text: 'score ' + game.score + '  ·  ' + game.hops + ' hops  ·  best ' + game.best, font: '22px system-ui, sans-serif', color: CFG.colors.hud },
        { text: 'press R or CLICK to fly again', font: 'bold 22px system-ui, sans-serif', color: CFG.colors.stardust },
      ]);
    } else if (game.paused) {
      ctx.fillStyle = 'rgba(7, 11, 26, 0.55)';
      ctx.fillRect(0, 0, CFG.width, CFG.height);
      drawCenterText(ctx, [
        { text: 'PAUSED', font: 'bold 48px system-ui, sans-serif', color: CFG.colors.hud },
        { text: 'press P to keep flying', font: '20px system-ui, sans-serif', color: CFG.colors.hudDim },
      ]);
    }
    if (game.flash > 0) {
      ctx.fillStyle = 'rgba(255, 60, 80, ' + (game.flash * 0.28).toFixed(3) + ')';
      ctx.fillRect(0, 0, CFG.width, CFG.height);
    }
  }

  function frame(game, ts) {
    var dt = game.lastTs ? Math.min(0.05, (ts - game.lastTs) / 1000) : 0.016;
    game.lastTs = ts;
    step(game, dt);
    draw(game);
  }

  global.OrbitHopGame = {
    create: createGame,
    onHop: onHop,
    togglePause: togglePause,
    step: step,
    draw: draw,
    frame: frame,
    startGame: startGame,
    states: { title: STATE_TITLE, playing: STATE_PLAYING, over: STATE_OVER },
  };
})(typeof window !== 'undefined' ? window : globalThis);
