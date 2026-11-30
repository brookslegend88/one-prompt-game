// Orbit Hop — sound. One file, one job: every sound the game makes is a
// short WebAudio oscillator blip, synthesised at play time. No audio files,
// no network. The context is created on the first user gesture; M mutes.
(function (global) {
  'use strict';

  var ctx = null;
  var muted = false;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  // A single tone: frequency slides from f0 to f1 over `dur` seconds.
  function tone(f0, f1, dur, type, gain) {
    if (muted) return;
    var ac = ensureContext();
    if (!ac) return;
    var t = ac.currentTime;
    var osc = ac.createOscillator();
    var amp = ac.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(f0, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
    amp.gain.setValueAtTime(gain || 0.12, t);
    amp.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(amp);
    amp.connect(ac.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  var Audio = {
    unlock: function () { ensureContext(); },
    toggleMute: function () {
      muted = !muted;
      return muted;
    },
    isMuted: function () { return muted; },
    // Hop: a quick upward blip.
    hop: function () { tone(620, 920, 0.09, 'square', 0.10); },
    // Stardust: a bright two-note chime.
    collect: function () {
      tone(880, 880, 0.07, 'sine', 0.14);
      setTimeout(function () { tone(1318, 1318, 0.12, 'sine', 0.12); }, 60);
    },
    // Crash: a low thud.
    crash: function () { tone(220, 55, 0.35, 'sawtooth', 0.16); },
    // Start: a short rising arpeggio.
    start: function () {
      tone(523, 523, 0.08, 'triangle', 0.12);
      setTimeout(function () { tone(659, 659, 0.08, 'triangle', 0.12); }, 80);
      setTimeout(function () { tone(784, 784, 0.14, 'triangle', 0.12); }, 160);
    },
  };

  global.OrbitHopAudio = Audio;
})(typeof window !== 'undefined' ? window : globalThis);
