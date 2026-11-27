// Boot dan satu loop utama: input dibaca tiap frame, dunia maju dalam
// langkah tetap 1/60 detik, renderer melukis apa yang ada. Game berpindah
// empat layar: judul, main, jeda, dan akhir.
// ?seed=N menetapkan pola dunia. ?shot=start|play|play2|end (dengan
// &seed=N) memanggung adegan itu, melukisnya dua kali, lalu menandai
// window.__shotReady untuk screenshot.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './rng.js';
import { createWorld, EVENT_HIT, EVENT_OVER, EVENT_PICKUP, EVENT_STAGE, EVENT_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_JUMP, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, ACTION_SLIDE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Penyimpanan bisa mati (jendela privat): skor terbaik hanya bertahan kunjungan ini.
  }
}

// Hook untuk playtest otomatis (dan untuk shot): dunia + state terlihat.
window.__game = { world, get state() { return world.state; } };

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, world, scene.screen, scene.best, world.state.time);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, onAction);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let jumpQueued = false;
  let slideHeld = false;

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    accumulator = 0;
    jumpQueued = false;
    screen = SCREEN_PLAY;
    audio.unlock();
    audio.startMusic();
    announce('Bermain. Lari dari petani!');
  }

  function endGame() {
    screen = SCREEN_OVER;
    audio.stopMusic();
    if (world.state.won) audio.win();
    else audio.lose();
    if (world.state.score > best) {
      best = world.state.score;
      saveBest(best);
    }
    announce(world.state.won
      ? `Kabur! Skor ${world.state.score}. Terbaik ${best}.`
      : `Ketangkap. Skor ${world.state.score}. Terbaik ${best}.`);
  }

  function onAction(action, value) {
    if (action === ACTION_MUTE) {
      audio.setMuted(!audio.isMuted());
      announce(audio.isMuted() ? 'Suara mati.' : 'Suara hidup.');
      return;
    }
    if (action === ACTION_SLIDE) {
      slideHeld = value === true;
      if (slideHeld) audio.slide();
      return;
    }
    if (screen === SCREEN_TITLE) {
      if (action === ACTION_CONFIRM || action === ACTION_JUMP) startGame();
      return;
    }
    if (screen === SCREEN_OVER) {
      if (action === ACTION_CONFIRM || action === ACTION_RESTART || action === ACTION_JUMP) startGame();
      return;
    }
    if (screen === SCREEN_PAUSED) {
      if (action === ACTION_PAUSE || action === ACTION_CONFIRM) {
        screen = SCREEN_PLAY;
        announce('Lanjut bermain.');
      } else if (action === ACTION_RESTART) {
        startGame();
      }
      return;
    }
    // SCREEN_PLAY
    if (action === ACTION_JUMP) jumpQueued = true;
    else if (action === ACTION_PAUSE) {
      screen = SCREEN_PAUSED;
      announce('Jeda.');
    } else if (action === ACTION_RESTART) {
      startGame();
    }
  }

  function handleEvents(events) {
    if (events & EVENT_HIT) {
      audio.hit();
      audio.farmerShout();
      announce(`Aduh! Nyawa tinggal ${world.state.lives}.`);
    }
    if (events & EVENT_PICKUP) audio.pickup(world.state.combo);
    if (events & EVENT_STAGE) {
      announce(`Babak baru: ${world.state.stageIndex}.`);
      audio.gobble();
    }
    if (events & EVENT_WIN) endGame();
    else if (events & EVENT_OVER) endGame();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    let dt = (now - last) / 1000;
    last = now;
    if (dt > MAX_FRAME) dt = MAX_FRAME;
    if (screen === SCREEN_PLAY) {
      accumulator += dt;
      while (accumulator >= STEP) {
        accumulator -= STEP;
        const events = world.step(STEP, { jump: jumpQueued, slide: slideHeld });
        jumpQueued = false;
        handleEvents(events);
        if (screen !== SCREEN_PLAY) break;
      }
    }
    renderer.draw(world.state, world, screen, best, world.state.time);
  }

  announce('Kalkun Kabur! Tekan Enter atau klik untuk mulai.');
  window.__ready = true;
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
