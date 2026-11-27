// Dunia lari: generator level, fisika kalkun, tabrakan, pungutan,
// dan petani pengejar. Murni logika (tanpa DOM) supaya bisa diuji
// di Node dan dimainkan autopilot untuk screenshot.
// Satuan: jarak dunia dalam px (50 px = 1 meter), tinggi dalam px
// di atas tanah (0 = kaki menapak).
import { ESCAPE_DISTANCE, FARMER, LIVES, PHYSICS, PICKUP_SCORE, STAGES, speedAt } from './config.js';

export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_PICKUP = 4;
export const EVENT_STAGE = 8;
export const EVENT_WIN = 16;
export const EVENT_JUMP = 32;

const PX_PER_METRE = 50;
const PLAYER_W = 44;
const PLAYER_H = 64;
const SLIDE_H = 30;
const SLIDE_W = 58;

// Rintangan: [lebar, tinggi, y-bawah, y-atas] (di atas tanah).
// Kebanyakan menempel tanah (y-bawah 0); dahan menggantung (60..96)
// sehingga hanya bisa dilewati sambil seluncur.
const OBSTACLES = {
  fence: { w: 70, h: 58, bottom: 0, top: 58, kind: 'jump' },
  hay: { w: 62, h: 56, bottom: 0, top: 56, kind: 'jump' },
  pumpkin: { w: 60, h: 52, bottom: 0, top: 52, kind: 'jump' },
  log: { w: 92, h: 30, bottom: 0, top: 30, kind: 'jump' },
  branch: { w: 110, h: 36, bottom: 60, top: 96, kind: 'slide' },
  oven: { w: 92, h: 96, bottom: 0, top: 96, kind: 'jump' },
  knife: { w: 26, h: 132, bottom: 0, top: 132, kind: 'jump' },
  pot: { w: 66, h: 52, bottom: 0, top: 52, kind: 'jump' },
  pin: { w: 60, h: 32, bottom: 0, top: 32, kind: 'jump', rolling: true },
};

const STAGE_OBSTACLES = [
  ['fence', 'hay', 'pumpkin', 'log'],
  ['fence', 'hay', 'log', 'pumpkin', 'branch'],
  ['log', 'branch', 'pumpkin', 'fence'],
  ['oven', 'knife', 'pot', 'pin'],
];

export function createWorld(rng) {
  const state = freshState();
  let nextSpawnX = 900; // px dunia untuk rintangan berikut.
  let nextPieAt = 420 * PX_PER_METRE;
  let nextFeatherAt = 700 * PX_PER_METRE;

  function freshState() {
    return {
      time: 0,
      distance: 0,
      playerWorldX: 0,
      score: 0,
      pickupScore: 0,
      lives: LIVES,
      corn: 0,
      feathers: 0,
      pies: 0,
      combo: 0,
      comboTimer: 0,
      farmerGap: FARMER.startGap,
      stageIndex: 0,
      player: { y: 0, vy: 0, jumps: 0, sliding: false, slideTimer: 0, invuln: 0, pose: 'run' },
      obstacles: [],
      pickups: [],
      particles: [],
      popups: [],
      banner: null,
      over: false,
      won: false,
      reason: '',
      events: 0,
    };
  }

  function reset() {
    const fresh = freshState();
    for (const key of Object.keys(fresh)) state[key] = fresh[key];
    nextSpawnX = 900;
    nextPieAt = 420 * PX_PER_METRE;
    nextFeatherAt = 700 * PX_PER_METRE;
  }

  function stageAt(distance) {
    for (let i = STAGES.length - 1; i >= 0; i -= 1) {
      if (distance >= STAGES[i].from) return i;
    }
    return 0;
  }

  function spawnPickupArc(x, kind) {
    if (kind === 'corn') {
      for (let i = 0; i < 5; i += 1) {
        state.pickups.push({ kind: 'corn', x: x + i * 42, y: 46 + Math.sin((i / 4) * Math.PI) * 44, taken: false });
      }
    } else if (kind === 'feather') {
      state.pickups.push({ kind: 'feather', x, y: 190, taken: false });
    } else if (kind === 'pie') {
      state.pickups.push({ kind: 'pie', x, y: 40, taken: false });
    }
  }

  function spawnGroup() {
    const stage = stageAt(state.distance);
    const pool = STAGE_OBSTACLES[stage];
    const kind = rng.pick(pool);
    const def = OBSTACLES[kind];
    const x = nextSpawnX;
    state.obstacles.push({ kind, x, w: def.w, h: def.h, bottom: def.bottom, top: def.top, rolling: !!def.rolling, hit: false });
    // Busur jagung di atas rintangan lompat, supaya lompat terasa berhadiah.
    if (def.kind === 'jump' && rng.next() < 0.75) {
      spawnPickupArc(x - 60, 'corn');
    }
    // Kadang rintangan kedua yang kecil, dengan jarak aman.
    if (rng.next() < 0.35) {
      const kind2 = rng.pick(['log', 'pumpkin']);
      const def2 = OBSTACLES[kind2];
      const x2 = x + def.w + 260 + rng.int(0, 120);
      state.obstacles.push({ kind: kind2, x: x2, w: def2.w, h: def2.h, bottom: 0, top: def2.top, rolling: false, hit: false });
      nextSpawnX = x2 + def2.w + rng.int(320, 520);
    } else {
      nextSpawnX = x + def.w + rng.int(340, 560);
    }
    // Garis jagung di tanah di antara rintangan.
    if (rng.next() < 0.5) {
      const gx = x + def.w + 120;
      for (let i = 0; i < 4; i += 1) {
        state.pickups.push({ kind: 'corn', x: gx + i * 44, y: 40, taken: false });
      }
    }
  }

  function addPopup(text, color) {
    state.popups.push({ x: 330, y: 480, text, color, life: 1.1 });
  }

  function burst(x, y, color, n) {
    for (let i = 0; i < n; i += 1) {
      state.particles.push({
        x, y,
        vx: rng.range(-140, 60),
        vy: rng.range(-260, -40),
        life: rng.range(0.4, 0.9),
        maxLife: 0.9,
        color,
        size: rng.range(3, 7),
      });
    }
  }

  function doJump() {
    const p = state.player;
    if (p.sliding) {
      p.sliding = false;
      p.slideTimer = 0;
    }
    if (p.y === 0) {
      p.vy = PHYSICS.jumpVelocity;
      p.jumps = 1;
      state.events |= EVENT_JUMP;
      return true;
    }
    if (p.jumps < 2) {
      p.vy = PHYSICS.doubleJumpVelocity;
      p.jumps = 2;
      state.events |= EVENT_JUMP;
      return true;
    }
    return false;
  }

  function step(dt, input) {
    state.events = 0;
    if (state.over) return state.events;
    state.time += dt;
    const p = state.player;

    // Input: lompat (edge) dan seluncur (tahan).
    if (input.jump) doJump();
    if (input.slide && p.y === 0) {
      // Tahan seluncur selama tombol ditahan (timer diperbarui tiap langkah).
      p.sliding = true;
      p.slideTimer = 0.55;
    }

    // Fisika kalkun: gravitasi mengurangi vy, posisi naik saat vy > 0;
    // mendarat hanya saat jatuh (vy <= 0) supaya lompat tidak batal.
    if (p.y > 0 || p.vy !== 0) {
      p.vy -= PHYSICS.gravity * dt;
      p.y += p.vy * dt;
      if (p.y <= 0 && p.vy <= 0) {
        p.y = 0;
        p.vy = 0;
        p.jumps = 0;
      }
    }
    if (p.slideTimer > 0) {
      p.slideTimer -= dt;
      if (p.slideTimer <= 0) p.sliding = false;
    }
    if (p.invuln > 0) p.invuln -= dt;

    // Maju: jarak dan kecepatan dunia.
    const speed = speedAt(state.distance);
    const dx = speed * dt;
    state.playerWorldX += dx;
    state.distance = state.playerWorldX / PX_PER_METRE;
    state.score = Math.floor(state.distance) + state.pickupScore;

    // Petani: makin dekat kalau baru kena pukul, menjauh pelan saat aman.
    state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + FARMER.safeRegenPerMetre * (dx / PX_PER_METRE));
    if (state.farmerGap <= 0) {
      endRun(false, 'Petani berhasil menangkapmu!');
      return state.events;
    }

    // Babak baru?
    const stage = stageAt(state.distance);
    if (stage !== state.stageIndex) {
      state.stageIndex = stage;
      state.banner = { text: `BABAK BARU: ${STAGES[stage].name}!`, life: 2.2 };
      state.events |= EVENT_STAGE;
    }
    if (state.banner) {
      state.banner.life -= dt;
      if (state.banner.life <= 0) state.banner = null;
    }

    // Kombo kedaluwarsa.
    if (state.comboTimer > 0) {
      state.comboTimer -= dt;
      if (state.comboTimer <= 0) state.combo = 0;
    }

    // Bangkitkan konten di depan.
    while (nextSpawnX < state.playerWorldX + 2200) spawnGroup();
    if (state.playerWorldX > nextPieAt - 2000) {
      spawnPickupArc(nextPieAt, 'pie');
      nextPieAt += 460 * PX_PER_METRE;
    }
    if (state.playerWorldX > nextFeatherAt - 2000) {
      spawnPickupArc(nextFeatherAt, 'feather');
      nextFeatherAt += 720 * PX_PER_METRE;
    }

    // Rintangan menggelinding (penggilas) bergerak ke arah kalkun.
    for (const o of state.obstacles) {
      if (o.rolling) o.x -= 130 * dt;
    }

    // Tabrakan dengan rintangan.
    const pLeft = state.playerWorldX - PLAYER_W / 2;
    const pRight = state.playerWorldX + PLAYER_W / 2;
    const pHeight = p.sliding ? SLIDE_H : PLAYER_H;
    const pBottom = p.y;
    const pTop = p.y + pHeight;
    for (const o of state.obstacles) {
      if (o.hit || o.x + o.w < pLeft - 30 || o.x > pRight + 30) continue;
      if (pRight > o.x + 4 && pLeft < o.x + o.w - 4 && pTop > o.bottom + 2 && pBottom < o.top - 2) {
        if (p.invuln <= 0) {
          o.hit = true;
          state.lives -= 1;
          state.farmerGap -= FARMER.hitGain;
          state.combo = 0;
          p.invuln = 1.4;
          burst(state.playerWorldX, 60, '#fff', 14);
          burst(state.playerWorldX, 60, '#e8a33d', 8);
          addPopup('ADUH! -1 NYAWA', '#e8543f');
          state.events |= EVENT_HIT;
          if (state.lives <= 0 || state.farmerGap <= 0) {
            endRun(false, state.lives <= 0 ? 'Kamu kehabisan nyawa — petani menangkapmu!' : 'Petani berhasil menangkapmu!');
            return state.events;
          }
        }
      }
    }

    // Pungutan.
    for (const pk of state.pickups) {
      if (pk.taken) continue;
      const dxp = pk.x - state.playerWorldX;
      const dyp = pk.y - (p.y + 34);
      if (Math.abs(dxp) < 46 && Math.abs(dyp) < 52) {
        pk.taken = true;
        state.combo = Math.min(5, state.combo + 1);
        state.comboTimer = 2.5;
        const gained = PICKUP_SCORE[pk.kind] * state.combo;
        state.pickupScore += gained;
        state.score = Math.floor(state.distance) + state.pickupScore;
        if (pk.kind === 'corn') state.corn += 1;
        if (pk.kind === 'feather') state.feathers += 1;
        if (pk.kind === 'pie') {
          state.pies += 1;
          state.farmerGap = Math.min(FARMER.maxGap, state.farmerGap + 14);
        }
        addPopup(`+${gained} ${pk.kind === 'corn' ? 'JAGUNG!' : pk.kind === 'feather' ? 'BULU EMAS!' : 'PIE!'}`, '#ffe066');
        burst(pk.x, pk.y, '#ffe066', 6);
        state.events |= EVENT_PICKUP;
      }
    }

    // Debu lari di kaki kalkun.
    if (p.y === 0 && rng.next() < 0.35) {
      state.particles.push({
        x: state.playerWorldX - 24, y: 6,
        vx: -60, vy: rng.range(10, 50),
        life: 0.4, maxLife: 0.4, color: 'rgba(214, 196, 160, 0.8)', size: 5,
      });
    }

    // Bersihkan yang sudah lewat + partikel & pop-up.
    state.obstacles = state.obstacles.filter((o) => o.x + o.w > state.playerWorldX - 500);
    state.pickups = state.pickups.filter((pk) => !pk.taken && pk.x > state.playerWorldX - 300);
    for (const pt of state.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy -= 300 * dt;
      pt.life -= dt;
    }
    state.particles = state.particles.filter((pt) => pt.life > 0);
    for (const pop of state.popups) {
      pop.y -= 34 * dt;
      pop.life -= dt;
    }
    state.popups = state.popups.filter((pop) => pop.life > 0);

    // Menang: sampai 1500 m.
    if (state.distance >= ESCAPE_DISTANCE) {
      endRun(true, '');
    }
    return state.events;
  }

  function endRun(won, reason) {
    state.over = true;
    state.won = won;
    state.reason = reason;
    state.events |= won ? EVENT_WIN : EVENT_OVER;
  }

  // Pose kalkun untuk renderer.
  function pose() {
    const p = state.player;
    if (state.over && !state.won) return 'caught';
    if (state.over && state.won) return 'win';
    if (p.invuln > 0 && Math.floor(state.time * 12) % 2 === 0) return 'hurt';
    if (p.sliding) return 'slide';
    if (p.y > 0) return 'jump';
    return 'run';
  }

  return { state, reset, step, pose, stageAt, PX_PER_METRE, PLAYER_W, PLAYER_H, SLIDE_H, SLIDE_W };
}
