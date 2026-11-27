// Suara sintetis WebAudio murni — tanpa file audio sama sekali.
// Melodi latar gaya banjo pedesaan (nada-nada petik berurutan),
// efek lompat, pungut, kena pukul, dan jingle menang/kalah.
// Semua suara lewat satu master gain supaya tombol M bisa membisukan.
const MELODY = [
  // [nada (Hz), durasi (detik)] — lagu riang "lari dari oven", diulang.
  [523.25, 0.16], [659.25, 0.16], [783.99, 0.16], [659.25, 0.16],
  [587.33, 0.16], [659.25, 0.16], [523.25, 0.32], [0, 0.08],
  [523.25, 0.16], [659.25, 0.16], [880.0, 0.16], [783.99, 0.16],
  [659.25, 0.16], [587.33, 0.16], [659.25, 0.32], [0, 0.08],
  [698.46, 0.16], [783.99, 0.16], [880.0, 0.16], [1046.5, 0.32],
  [987.77, 0.16], [880.0, 0.16], [783.99, 0.16], [659.25, 0.32],
];

export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  let melodyTimer = null;
  let melodyIndex = 0;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.5;
      master.connect(ctx.destination);
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function playMelodyStep() {
    if (muted) {
      melodyTimer = window.setTimeout(playMelodyStep, 200);
      return;
    }
    const [freq, dur] = MELODY[melodyIndex % MELODY.length];
    melodyIndex += 1;
    if (freq > 0) tone(freq, dur * 0.9, 'triangle', 0.11);
    melodyTimer = window.setTimeout(playMelodyStep, dur * 1000);
  }

  return {
    unlock() {
      if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
    },
    startMusic() {
      this.unlock();
      if (melodyTimer === null) playMelodyStep();
    },
    stopMusic() {
      if (melodyTimer !== null) {
        window.clearTimeout(melodyTimer);
        melodyTimer = null;
      }
    },
    setMuted(value) {
      muted = value;
      if (master) master.gain.value = muted ? 0 : 0.5;
    },
    isMuted() {
      return muted;
    },
    jump() {
      tone(420, 0.16, 'square', 0.16, 0, 840);
    },
    doubleJump() {
      tone(560, 0.14, 'square', 0.14, 0, 1100);
    },
    pickup(combo) {
      const base = 660 + Math.min(combo, 5) * 90;
      tone(base, 0.1, 'sine', 0.2);
      tone(base * 1.5, 0.12, 'sine', 0.16, 0.07);
    },
    slide() {
      tone(300, 0.12, 'sawtooth', 0.08, 0, 180);
    },
    hit() {
      tone(160, 0.28, 'sawtooth', 0.28, 0, 60);
      tone(90, 0.3, 'square', 0.2, 0.02, 45);
    },
    gobble() {
      tone(300, 0.09, 'square', 0.14, 0, 210);
      tone(300, 0.09, 'square', 0.14, 0.11, 210);
      tone(380, 0.12, 'square', 0.14, 0.22, 240);
    },
    farmerShout() {
      tone(220, 0.18, 'sawtooth', 0.18, 0, 140);
      tone(180, 0.22, 'sawtooth', 0.18, 0.16, 110);
    },
    win() {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.34, 'triangle', 0.2, i * 0.13));
    },
    lose() {
      [392.0, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, 0.4, 'triangle', 0.18, i * 0.17));
    },
  };
}
