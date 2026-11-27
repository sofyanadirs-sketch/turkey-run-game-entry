// Adegan screenshot di balik ?shot=start|play|play2|end.
// Tiap adegan memainkan aturan asli maju dari dunia baru dengan
// autopilot sederhana (lihat ke depan, lompat/seluncur tepat waktu),
// jadi tiap frame adalah tampilan game sungguhan — bukan panggung
// yang diatur tangan. Seed yang sama selalu memberi frame yang sama.
import { STEP } from './config.js';
import { EVENT_OVER } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

// Jarak (px, dari tepi depan kalkun ke tepi depan rintangan) saat
// autopilot mulai lompat. Lompat menempuh ~260 px di kecepatan awal,
// jadi lompat harus cukup dekat supaya mendarat LEWAT tepi jauh
// rintangan (lead ≈ jarak lompat − lebar rintangan − 44 px badan).
const JUMP_LEAD = { knife: 180, oven: 120, fence: 145, hay: 145, pumpkin: 145, log: 145, pot: 145, pin: 140 };
const SLIDE_LEAD = 150;

function nearestObstacle(world) {
  const s = world.state;
  let best = null;
  let bestD = Infinity;
  for (const o of s.obstacles) {
    const d = o.x - (s.playerWorldX + 22);
    if (d + o.w < -30) continue;
    if (d < bestD) {
      bestD = d;
      best = o;
    }
  }
  return { obstacle: best, d: bestD };
}

/** Satu keputusan autopilot per langkah: lompat / seluncur / tidak. */
export function autopilot(world) {
  const s = world.state;
  const p = s.player;
  const { obstacle, d } = nearestObstacle(world);
  const input = { jump: false, slide: false };
  if (!obstacle) return input;
  if (obstacle.kind === 'branch') {
    // Dahan rendah: tahan seluncur selama dahan dekat.
    if (d < SLIDE_LEAD && d > -obstacle.w) input.slide = true;
    return input;
  }
  const lead = JUMP_LEAD[obstacle.kind] ?? 240;
  if (p.y === 0 && d <= lead && d > -10) {
    input.jump = true;
    return input;
  }
  // Koreksi di udara: lompat ganda saat sudah menurun dan masih ada
  // rintangan di depan/di bawah yang belum terlewati — menyelamatkan
  // lompatan yang bakal mendarat di atas rintangan.
  if (p.y > 0 && p.vy < 0 && p.jumps < 2 && d > -obstacle.w && d < 150 && p.y < 130) {
    input.jump = true;
  }
  return input;
}

/**
 * Mainkan dunia maju sampai `until(state)` benar, lalu kembalikan
 * layar yang harus digambar. Selalu pakai autopilot; kalau kalkun
 * ketangkap di tengah jalan, dunia di-reset dan simulasi diulang
 * dari awal (adegan tetap dari permainan asli, bukan sulap).
 */
function simulate(world, until, maxSeconds) {
  const limit = Math.ceil(maxSeconds / STEP);
  for (let i = 0; i < limit; i += 1) {
    const events = world.step(STEP, autopilot(world));
    if (world.state.over) {
      if (until(world.state)) return true;
      world.reset();
      continue;
    }
    if (until(world.state)) return true;
  }
  return until(world.state);
}

export function stageShot(name, world) {
  world.reset();
  if (name === 'play') {
    simulate(world, (s) => s.time >= 12, 40);
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'play2') {
    // Masuk dapur (1200 m), lalu main 2,5 detik di sana.
    simulate(world, (s) => s.distance >= 1240, 200);
    if (!world.state.over) {
      const target = world.state.time + 2.5;
      simulate(world, (s) => s.time >= target, 10);
    }
    return { screen: world.state.over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'end') {
    simulate(world, (s) => s.over, 300);
    return { screen: SCREEN_OVER, best: world.state.score };
  }
  // start: mode tarik (attract) — dunia berjalan 5 detik di balik judul.
  simulate(world, (s) => s.time >= 5, 12);
  if (world.state.over) world.reset();
  return { screen: SCREEN_TITLE, best: 0 };
}

export { EVENT_OVER };
