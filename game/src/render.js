// Pelukis: mengubah state dunia jadi gambar tiap frame — latar parallax,
// rintangan, pungutan, partikel, petani pengejar, kalkun, lalu HUD dan
// layar judul/jeda/akhir. Semua lewat fungsi gambar di art.js.
import { GROUND_Y, PLAYER_X, STAGES, VIEW } from './config.js';
import {
  drawBackground, drawBubble, drawEnd, drawFarmer, drawHUD,
  drawObstacle, drawPaused, drawPickup, drawTitle, drawTurkey,
} from './art.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

// Ayam hiasan di halaman peternakan: lari kecil menjauh saat kalkun dekat.
function drawChicken(c, x, y, time, fleeing) {
  const hop = fleeing ? Math.abs(Math.sin(time * 12)) * -8 : 0;
  c.save();
  c.translate(x, y + hop);
  c.fillStyle = '#fff';
  c.beginPath();
  c.ellipse(0, -12, 14, 11, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#e8543f';
  c.beginPath();
  c.moveTo(-4, -24);
  c.lineTo(-1, -30);
  c.lineTo(2, -24);
  c.closePath();
  c.fill();
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(6, -24, 7, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = '#f5b301';
  c.beginPath();
  c.moveTo(12, -26);
  c.lineTo(19, -23);
  c.lineTo(12, -21);
  c.closePath();
  c.fill();
  c.fillStyle = '#222';
  c.beginPath();
  c.arc(8, -25, 1.8, 0, Math.PI * 2);
  c.fill();
  c.strokeStyle = '#f5b301';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(-4, -2);
  c.lineTo(-4, 0);
  c.moveTo(4, -2);
  c.lineTo(4, 0);
  c.stroke();
  c.restore();
}

export function createRenderer(canvas) {
  const c = canvas.getContext('2d');

  function drawWorld(state, world, time, hideActors = false) {
    const stage = STAGES[state.stageIndex];
    const scroll = state.playerWorldX;
    drawBackground(c, stage, scroll, time);

    // Ayam-ayam hiasan (hanya di halaman peternakan).
    if (state.stageIndex === 0) {
      for (let i = 0; i < 3; i += 1) {
        const wx = 500 + i * 900;
        const sx = PLAYER_X + (wx - state.playerWorldX);
        if (sx > -60 && sx < VIEW.width + 60) {
          const fleeing = Math.abs(wx - state.playerWorldX) < 260;
          drawChicken(c, sx + (fleeing ? 40 : 0), GROUND_Y + 8, time, fleeing);
        }
      }
    }

    // Garis tanah tempat kaki menapak (bayangan kalkun).
    const p = state.player;
    const feetY = GROUND_Y - p.y;
    c.fillStyle = 'rgba(0,0,0,0.18)';
    c.beginPath();
    c.ellipse(PLAYER_X, GROUND_Y + 8, 34, 7, 0, 0, Math.PI * 2);
    c.fill();

    // Pungutan (yang belum diambil). y pungutan = tinggi di atas tanah.
    for (const pk of state.pickups) {
      const sx = PLAYER_X + (pk.x - state.playerWorldX);
      if (sx > -40 && sx < VIEW.width + 40) drawPickup(c, { ...pk, x: sx, y: GROUND_Y - pk.y }, time);
    }

    // Rintangan.
    for (const o of state.obstacles) {
      const sx = PLAYER_X + (o.x - state.playerWorldX);
      if (sx + o.w < -40 || sx > VIEW.width + 40) continue;
      drawObstacle(c, { ...o, x: sx, y: GROUND_Y }, time);
      // Bayangan rintangan.
      c.fillStyle = 'rgba(0,0,0,0.15)';
      c.beginPath();
      c.ellipse(sx + o.w / 2, GROUND_Y + 8, o.w / 2, 6, 0, 0, Math.PI * 2);
      c.fill();
    }

    // Partikel (debu, bulu, percik).
    for (const pt of state.particles) {
      const sx = PLAYER_X + (pt.x - state.playerWorldX);
      c.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      c.fillStyle = pt.color;
      c.beginPath();
      c.arc(sx, GROUND_Y - pt.y, pt.size, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 1;

    // Petani pengejar di belakang kalkun (kiri layar). Di layar judul
    // petani digambar sendiri oleh drawTitle, jadi di sini disembunyikan.
    if (!hideActors) {
      const farmerX = PLAYER_X - state.farmerGap - 66;
      const shouting = state.farmerGap < 110;
      drawFarmer(c, farmerX, GROUND_Y + 10, 1.05, time, shouting);
      if (shouting) drawBubble(c, farmerX + 10, GROUND_Y - 130, 'HEI! BALIK SINI!');
      if (state.farmerGap < 60) {
        c.fillStyle = '#c0392b';
        c.font = 'bold 22px sans-serif';
        c.textAlign = 'center';
        c.fillText('⚠ PETANI HAMPIR MENANGKAPMU! ⚠', VIEW.width / 2, 140);
        c.textAlign = 'left';
      }
    }

    // Kalkun (berkedip saat kebal sehabis kena pukul). Di layar judul
    // kalkun digambar sendiri oleh drawTitle.
    if (!hideActors) {
      const blink = p.invuln > 0 && Math.floor(time * 12) % 2 === 0;
      if (!blink) {
        drawTurkey(c, PLAYER_X, feetY, 1.0, world.pose(), time, Math.floor(time * 2.4) % 3 === 0);
      }
      if (state.time < 3 && !state.over) {
        drawBubble(c, PLAYER_X + 10, feetY - 110, 'GOBBLE! GOBBLE!');
      }
    }
  }

  function draw(state, world, screen, best, time) {
    c.clearRect(0, 0, VIEW.width, VIEW.height);
    if (screen === SCREEN_TITLE) {
      drawWorld(state, world, time, true);
      drawTitle(c, best, time);
      return;
    }
    drawWorld(state, world, time);
    drawHUD(c, {
      score: state.score,
      distance: Math.floor(state.distance),
      lives: state.lives,
      stageName: STAGES[state.stageIndex].name,
      farmerGap: state.farmerGap,
      combo: state.combo,
      popups: state.popups.map((pop) => ({ ...pop, x: pop.x })),
      banner: state.banner,
    });
    if (screen === SCREEN_PAUSED) drawPaused(c);
    if (screen === SCREEN_OVER) {
      drawEnd(c, {
        won: state.won,
        reason: state.reason,
        score: state.score,
        distance: Math.floor(state.distance),
        corn: state.corn,
        best,
        newBest: state.score >= best && state.score > 0,
      }, time);
    }
  }

  return { draw };
}
