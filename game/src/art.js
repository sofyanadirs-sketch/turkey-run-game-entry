// Semua gambar digambar langsung di canvas — tanpa file gambar.
// Kalkun, petani, rintangan, pungutan, dan latar tiap babak (halaman,
// ladang jagung, hutan gugur, dapur) digambar dari bentuk-bentuk dasar
// supaya tiap piksel layar terisi dan adegannya terbaca sekali lihat.
import { GROUND_Y, STAGES, VIEW } from './config.js';

function circle(c, x, y, r) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

function ellipse(c, x, y, rx, ry) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fill();
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
  c.fill();
}

// ---------------------------------------------------------------- kalkun
// Kalkun jagoan: badan cokelat, ekor kipas warna-warni, kepala merah,
// pial (wattle) merah, paruh kuning, kaki oranye yang berlari.
// `pose`: 'run' | 'jump' | 'slide' | 'hurt' | 'win' | 'caught'.
export function drawTurkey(c, x, y, scale, pose, time, blink) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const runPhase = time * 14;
  const legSwing = pose === 'run' || pose === 'hurt' ? Math.sin(runPhase) * 14 : 0;
  const bodyBob = pose === 'run' || pose === 'hurt' ? Math.abs(Math.sin(runPhase)) * -3 : 0;

  // Ekor kipas (di belakang badan).
  const tailColors = ['#b5541e', '#d97b29', '#e8a33d', '#c65f4a', '#8a5a2b'];
  for (let i = 0; i < 5; i += 1) {
    const ang = (-0.9 + i * 0.45) + (pose === 'win' ? Math.sin(time * 6 + i) * 0.08 : 0);
    c.save();
    c.translate(-16, -18 + bodyBob);
    c.rotate(ang);
    c.fillStyle = tailColors[i];
    ellipse(c, -14, 0, 20, 8);
    c.fillStyle = '#f7e8c8';
    ellipse(c, -26, 0, 5, 4);
    c.restore();
  }

  // Kaki (dua, bergantian saat lari; rapat saat meluncur).
  c.strokeStyle = '#e8862e';
  c.lineWidth = 5;
  c.lineCap = 'round';
  if (pose === 'slide') {
    c.beginPath();
    c.moveTo(-4, 0);
    c.lineTo(16, 2);
    c.moveTo(6, 0);
    c.lineTo(24, 2);
    c.stroke();
  } else if (pose === 'jump') {
    c.beginPath();
    c.moveTo(-6, 0);
    c.lineTo(-12, 12);
    c.moveTo(6, 0);
    c.lineTo(12, 10);
    c.stroke();
  } else {
    c.beginPath();
    c.moveTo(-6, 0);
    c.lineTo(-6 + legSwing, 12);
    c.moveTo(6, 0);
    c.lineTo(6 - legSwing, 12);
    c.stroke();
  }

  // Badan.
  c.fillStyle = '#8a5a2b';
  ellipse(c, 0, -18 + bodyBob, 26, 22);
  c.fillStyle = '#a06a35';
  ellipse(c, 4, -14 + bodyBob, 18, 15);
  // Bulu dada.
  c.fillStyle = '#c98a4a';
  for (let i = 0; i < 3; i += 1) ellipse(c, -6 + i * 9, -8 + bodyBob, 6, 5);
  // Sayap.
  c.fillStyle = '#6e4520';
  c.save();
  c.translate(-4, -20 + bodyBob);
  c.rotate(pose === 'jump' ? -0.9 : -0.25 + Math.sin(runPhase) * 0.12);
  ellipse(c, -8, 0, 16, 9);
  c.restore();

  // Leher + kepala.
  c.fillStyle = '#d97b29';
  rr(c, 16, -46 + bodyBob, 10, 26, 5);
  c.fillStyle = '#e8543f';
  circle(c, 22, -50 + bodyBob, 11);
  // Pial merah.
  c.fillStyle = '#c0392b';
  ellipse(c, 24, -40 + bodyBob, 4, 7);
  // Paruh.
  c.fillStyle = '#f5b301';
  c.beginPath();
  c.moveTo(30, -54 + bodyBob);
  c.lineTo(44, -49 + bodyBob);
  c.lineTo(30, -45 + bodyBob);
  c.closePath();
  c.fill();
  // Mata (berkedip, atau X kalau ketangkap).
  if (pose === 'caught') {
    c.strokeStyle = '#222';
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(17, -56 + bodyBob);
    c.lineTo(25, -48 + bodyBob);
    c.moveTo(25, -56 + bodyBob);
    c.lineTo(17, -48 + bodyBob);
    c.stroke();
  } else if (!blink) {
    c.fillStyle = '#fff';
    circle(c, 23, -52 + bodyBob, 4.5);
    c.fillStyle = '#222';
    circle(c, 24.5, -52 + bodyBob, 2.4);
  } else {
    c.strokeStyle = '#222';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(19, -52 + bodyBob);
    c.lineTo(27, -52 + bodyBob);
    c.stroke();
  }
  c.restore();
}

// ---------------------------------------------------------------- petani
// Petani pengejar: topi jerami, kemeja kotak-kotak merah, overall biru,
// garpu rumput di tangan, wajah marah. Berlari dari kiri layar.
export function drawFarmer(c, x, y, scale, time, shouting) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  const phase = time * 12;
  const swing = Math.sin(phase) * 12;

  // Kaki.
  c.strokeStyle = '#2c4a7c';
  c.lineWidth = 7;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(-4, -34);
  c.lineTo(-4 + swing, 0);
  c.moveTo(6, -34);
  c.lineTo(6 - swing, 0);
  c.stroke();

  // Badan overall.
  c.fillStyle = '#2c4a7c';
  rr(c, -16, -78, 34, 46, 8);
  // Kemeja kotak-kotak.
  c.fillStyle = '#c0392b';
  rr(c, -16, -78, 34, 16, 8);
  c.strokeStyle = '#7b241c';
  c.lineWidth = 2;
  for (let i = -8; i <= 8; i += 8) {
    c.beginPath();
    c.moveTo(i, -78);
    c.lineTo(i, -62);
    c.stroke();
  }
  c.beginPath();
  c.moveTo(-16, -70);
  c.lineTo(18, -70);
  c.stroke();

  // Lengan memegang garpu.
  c.strokeStyle = '#c0392b';
  c.lineWidth = 7;
  c.beginPath();
  c.moveTo(10, -72);
  c.lineTo(30, -52 + Math.sin(phase) * 3);
  c.stroke();

  // Garpu rumput.
  c.strokeStyle = '#8a6d3b';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(30, -52);
  c.lineTo(52, -96);
  c.stroke();
  c.strokeStyle = '#c0c0c0';
  c.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    c.beginPath();
    c.moveTo(52 + i * 6, -96);
    c.lineTo(56 + i * 6, -110);
    c.stroke();
  }

  // Kepala + topi jerami.
  c.fillStyle = '#f0c8a0';
  circle(c, 2, -92, 13);
  c.fillStyle = '#e8c832';
  ellipse(c, 2, -100, 22, 6);
  c.fillStyle = '#d4af37';
  rr(c, -8, -116, 20, 12, 5);
  // Mata marah + kumis.
  c.strokeStyle = '#222';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(-6, -98);
  c.lineTo(0, -95);
  c.moveTo(10, -98);
  c.lineTo(4, -95);
  c.stroke();
  c.fillStyle = '#6e4520';
  ellipse(c, 2, -84, 7, 3);
  // Mulut teriak.
  if (shouting) {
    c.fillStyle = '#5b1a1a';
    ellipse(c, 2, -80, 5, 6);
  } else {
    c.strokeStyle = '#5b1a1a';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(-3, -80);
    c.lineTo(7, -80);
    c.stroke();
  }
  c.restore();
}
// ------------------------------------------------------- rintangan & pungutan
// Tiap rintangan digambar dari bentuk dasar dengan warna tegas supaya
// pemain langsung tahu: yang ini dilompati, yang itu diseluncuri.
export function drawObstacle(c, o, time) {
  c.save();
  c.translate(o.x, o.y);
  if (o.kind === 'fence') {
    c.fillStyle = '#8a5a2b';
    c.fillRect(-4, -58, 8, 58);
    c.fillRect(o.w - 4, -58, 8, 58);
    c.fillStyle = '#a06a35';
    c.fillRect(-14, -56, o.w + 28, 9);
    c.fillRect(-14, -32, o.w + 28, 9);
    c.fillStyle = '#fff';
    c.font = 'bold 13px sans-serif';
    c.textAlign = 'center';
    c.fillText('LOMPAT!', o.w / 2, -66);
  } else if (o.kind === 'hay') {
    c.fillStyle = '#d9a441';
    circle(c, o.w / 2, -26, 30);
    c.fillStyle = '#b9852c';
    c.beginPath();
    c.arc(o.w / 2, -26, 30, 0.4, Math.PI - 0.4);
    c.lineTo(o.w / 2, -26);
    c.closePath();
    c.fill();
    c.strokeStyle = '#8a6d1f';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(o.w / 2, -26, 22, 0.6, Math.PI - 0.6);
    c.stroke();
    c.fillStyle = '#5b7a1e';
    ellipse(c, o.w / 2 - 18, -52, 10, 5);
    ellipse(c, o.w / 2 + 14, -54, 10, 5);
  } else if (o.kind === 'pumpkin') {
    c.fillStyle = '#e8722a';
    ellipse(c, o.w / 2, -24, 30, 26);
    c.fillStyle = '#d95d1e';
    ellipse(c, o.w / 2 - 12, -24, 10, 24);
    ellipse(c, o.w / 2 + 12, -24, 10, 24);
    c.fillStyle = '#5b7a1e';
    rr(c, o.w / 2 - 3, -58, 6, 14, 3);
    c.fillStyle = '#222';
    circle(c, o.w / 2 - 10, -30, 3);
    circle(c, o.w / 2 + 10, -30, 3);
    c.strokeStyle = '#222';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(o.w / 2, -22, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    c.stroke();
  } else if (o.kind === 'log') {
    c.fillStyle = '#7a4a21';
    rr(c, 0, -30, o.w, 30, 12);
    c.fillStyle = '#a06a35';
    ellipse(c, 8, -15, 7, 12);
    c.strokeStyle = '#5b3a17';
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(8, -15, 4, 8, 0, 0, Math.PI * 2);
    c.stroke();
    c.fillStyle = '#5b7a1e';
    ellipse(c, o.w * 0.3, -32, 12, 5);
    ellipse(c, o.w * 0.7, -33, 12, 5);
  } else if (o.kind === 'branch') {
    // Dahan rendah: diseluncuri (slide), bukan dilompati.
    c.fillStyle = '#6e4520';
    rr(c, -8, -118, o.w + 16, 16, 8);
    c.fillStyle = '#c65f1e';
    for (let i = 0; i < 5; i += 1) {
      ellipse(c, 4 + i * ((o.w - 8) / 4), -104 + (i % 2) * 6, 13, 7);
    }
    c.fillStyle = '#e8722a';
    ellipse(c, o.w * 0.25, -96, 8, 6);
    ellipse(c, o.w * 0.7, -98, 8, 6);
    c.fillStyle = '#fff';
    c.font = 'bold 13px sans-serif';
    c.textAlign = 'center';
    c.fillText('SELUNCUR! (↓)', o.w / 2, -126);
  } else if (o.kind === 'oven') {
    // Oven Thanksgiving: kotak besi panas dengan api di bawah pintu.
    c.fillStyle = '#3a3a3a';
    rr(c, 0, -96, o.w, 96, 8);
    c.fillStyle = '#555';
    rr(c, 6, -90, o.w - 12, 62, 6);
    c.fillStyle = '#ff9d00';
    const flick = Math.sin(time * 14) * 4;
    c.beginPath();
    c.moveTo(14, -34);
    c.quadraticCurveTo(24, -58 - flick, 34, -34);
    c.quadraticCurveTo(44, -58 - flick, 54, -34);
    c.quadraticCurveTo(64, -58 - flick, 74, -34);
    c.closePath();
    c.fill();
    c.fillStyle = '#fff3c4';
    c.font = 'bold 15px sans-serif';
    c.textAlign = 'center';
    c.fillText('OVEN PANAS!', o.w / 2, -12);
    c.fillStyle = '#e8543f';
    circle(c, o.w - 12, -100, 7);
  } else if (o.kind === 'knife') {
    // Pisau ukir raksasa menancap miring di tanah — bilah mengkilap.
    c.save();
    c.translate(o.w / 2, 0);
    c.rotate(-0.28 + Math.sin(time * 3) * 0.02);
    c.fillStyle = '#c0c8d0';
    c.beginPath();
    c.moveTo(-8, -108);
    c.lineTo(10, -108);
    c.lineTo(10, -18);
    c.lineTo(1, 0);
    c.lineTo(-8, -18);
    c.closePath();
    c.fill();
    c.fillStyle = '#e8edf2';
    c.beginPath();
    c.moveTo(-8, -108);
    c.lineTo(1, -108);
    c.lineTo(1, -18);
    c.lineTo(-8, -18);
    c.closePath();
    c.fill();
    c.fillStyle = '#5b3a17';
    rr(c, -10, -132, 20, 26, 6);
    c.fillStyle = '#fff';
    c.font = 'bold 13px sans-serif';
    c.textAlign = 'center';
    c.fillText('AWAS PISAU!', 0, -142);
    c.restore();
  } else if (o.kind === 'pot') {
    c.fillStyle = '#2f2f2f';
    rr(c, 0, -52, o.w, 52, 10);
    c.fillStyle = '#e8e8e8';
    ellipse(c, o.w / 2, -52, o.w / 2, 8);
    c.fillStyle = '#ff9d00';
    const flick = Math.sin(time * 11 + 2) * 3;
    c.beginPath();
    c.moveTo(10, -52);
    c.quadraticCurveTo(20, -70 - flick, 30, -52);
    c.quadraticCurveTo(40, -70 - flick, 50, -52);
    c.closePath();
    c.fill();
    c.fillStyle = '#fff';
    c.font = 'bold 12px sans-serif';
    c.textAlign = 'center';
    c.fillText('PANCI MENDIDIH', o.w / 2, -74);
  } else if (o.kind === 'pin') {
    // Penggilas adonan menggelinding ke arah kalkun.
    c.save();
    c.translate(o.w / 2, -16);
    c.rotate(time * 9);
    c.fillStyle = '#c9a06a';
    rr(c, -26, -9, 52, 18, 9);
    c.fillStyle = '#8a6d3b';
    c.fillRect(-34, -4, 10, 8);
    c.fillRect(24, -4, 10, 8);
    c.restore();
  }
  c.restore();
}

export function drawPickup(c, p, time) {
  const bob = Math.sin(time * 5 + p.x * 0.01) * 4;
  c.save();
  c.translate(p.x, p.y + bob);
  if (p.kind === 'corn') {
    c.fillStyle = '#f5b301';
    ellipse(c, 0, 0, 11, 16);
    c.fillStyle = '#d99400';
    for (let i = -1; i <= 1; i += 1) {
      c.beginPath();
      c.arc(i * 6, -6, 2, 0, Math.PI * 2);
      c.arc(i * 6, 2, 2, 0, Math.PI * 2);
      c.arc(i * 6, 10, 2, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#5b7a1e';
    ellipse(c, -8, 14, 7, 4);
    ellipse(c, 8, 14, 7, 4);
  } else if (p.kind === 'feather') {
    c.fillStyle = '#f5b301';
    c.beginPath();
    c.ellipse(0, 0, 8, 18, 0.4, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fff3c4';
    c.beginPath();
    c.ellipse(-2, -2, 4, 12, 0.4, 0, Math.PI * 2);
    c.fill();
    c.strokeStyle = '#b9852c';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(0, -18);
    c.lineTo(6, 18);
    c.stroke();
  } else if (p.kind === 'pie') {
    c.fillStyle = '#e8a33d';
    c.beginPath();
    c.moveTo(-16, 10);
    c.lineTo(16, 10);
    c.lineTo(0, -14);
    c.closePath();
    c.fill();
    c.fillStyle = '#8a5a2b';
    c.beginPath();
    c.moveTo(-16, 10);
    c.lineTo(16, 10);
    c.lineTo(16, 16);
    c.lineTo(-16, 16);
    c.closePath();
    c.fill();
    c.fillStyle = '#fff';
    circle(c, 0, -2, 5);
  }
  c.restore();
}

// ------------------------------------------------------------------- latar
// Latar tiap babak digambar berlapis (parallax): langit + matahari + awan,
// bukit jauh, pepohonan/bangunan, lalu tanah dengan bunga dan rumput.
// `scroll` = jarak dunia dalam px; `rng` dipakai untuk hiasan yang stabil.
export function drawBackground(c, stage, scroll, time) {
  const sky = c.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, stage.skyTop);
  sky.addColorStop(0.62, stage.skyBottom);
  sky.addColorStop(0.62, stage.ground);
  sky.addColorStop(1, stage.groundDark);
  c.fillStyle = sky;
  c.fillRect(0, 0, VIEW.width, VIEW.height);

  // Matahari siang yang cerah + sinar.
  c.fillStyle = '#fff3b0';
  circle(c, 1120, 92, 52);
  c.fillStyle = '#ffe066';
  circle(c, 1120, 92, 42);
  c.strokeStyle = 'rgba(255, 240, 150, 0.7)';
  c.lineWidth = 5;
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + time * 0.05;
    c.beginPath();
    c.moveTo(1120 + Math.cos(a) * 58, 92 + Math.sin(a) * 58);
    c.lineTo(1120 + Math.cos(a) * 76, 92 + Math.sin(a) * 76);
    c.stroke();
  }

  // Awan putih bergerak pelan.
  c.fillStyle = 'rgba(255,255,255,0.92)';
  for (let i = 0; i < 5; i += 1) {
    const cx = ((i * 317 - scroll * 0.12) % 1500 + 1500) % 1500 - 110;
    const cy = 70 + i * 42;
    ellipse(c, cx, cy, 62, 20);
    ellipse(c, cx + 40, cy + 6, 44, 16);
    ellipse(c, cx - 42, cy + 8, 40, 14);
  }

  // Burung-burung kecil beterbangan.
  c.strokeStyle = '#3a5a7c';
  c.lineWidth = 2.5;
  for (let i = 0; i < 4; i += 1) {
    const bx = ((i * 421 - scroll * 0.35 - time * 30) % 1500 + 1500) % 1500 - 110;
    const by = 130 + i * 36 + Math.sin(time * 2 + i * 2) * 8;
    const flap = Math.sin(time * 9 + i * 3) * 5;
    c.beginPath();
    c.moveTo(bx - 12, by + flap);
    c.quadraticCurveTo(bx, by - 6, bx, by);
    c.quadraticCurveTo(bx, by - 6, bx + 12, by + flap);
    c.stroke();
  }

  // Bukit jauh.
  c.fillStyle = 'rgba(90, 160, 80, 0.55)';
  for (let i = 0; i < 3; i += 1) {
    const hx = ((i * 560 - scroll * 0.2) % 1700 + 1700) % 1700 - 220;
    c.beginPath();
    c.ellipse(hx, 470, 320, 90, 0, Math.PI, 0);
    c.fill();
  }

  // Pepohonan / bangunan tiap babak (lapis tengah, parallax 0.45).
  const mid = (scroll * 0.45) % 640;
  if (stage.name === 'HALAMAN PETERNAKAN') {
    drawBarn(c, 900 - mid, 470);
    drawFarmhouse(c, 240 - mid, 480);
    drawWindmill(c, 1250 - mid, 470);
    drawTree(c, 560 - mid, 500, '#e8722a');
    drawTree(c, 60 - mid, 505, '#d97b29');
  } else if (stage.name === 'LADANG JAGUNG') {
    for (let i = 0; i < 6; i += 1) drawCornStalk(c, 120 + i * 210 - mid, 505);
    drawScarecrow(c, 700 - mid, 490);
    drawTree(c, 1080 - mid, 500, '#e8a33d');
  } else if (stage.name === 'HUTAN MUSIM GUGUR') {
    drawTree(c, 180 - mid, 500, '#c65f1e');
    drawTree(c, 520 - mid, 495, '#e8722a');
    drawTree(c, 860 - mid, 500, '#d97b29');
    drawTree(c, 1180 - mid, 495, '#b5541e');
  } else {
    // Dapur: jendela dapur raksasa, rak piring, dan jam dinding di latar.
    drawKitchenBack(c, time);
  }

  // Tanah: rumput/bunga rapat + pagar kayu kecil di depan.
  c.fillStyle = stage.groundDark;
  c.fillRect(0, GROUND_Y + 46, VIEW.width, VIEW.height - GROUND_Y - 46);
  c.fillStyle = stage.ground;
  c.fillRect(0, GROUND_Y, VIEW.width, 48);
  // Bunga + rumput (padat, parallax penuh).
  for (let i = 0; i < 46; i += 1) {
    const fx = ((i * 97 - scroll) % 1400 + 1400) % 1400 - 60;
    const fy = GROUND_Y + 12 + (i % 4) * 12;
    if (i % 3 === 0) {
      c.fillStyle = ['#ff6b9d', '#ffd93d', '#fff', '#c084fc'][i % 4];
      circle(c, fx, fy, 4);
      c.fillStyle = '#fff3c4';
      circle(c, fx, fy, 1.8);
    } else {
      c.strokeStyle = '#3f7a26';
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(fx, fy + 8);
      c.lineTo(fx - 3, fy - 4);
      c.moveTo(fx + 4, fy + 8);
      c.lineTo(fx + 7, fy - 3);
      c.stroke();
    }
  }
  // Daun gugur berterbangan (musim gugur).
  c.fillStyle = 'rgba(232, 122, 42, 0.85)';
  for (let i = 0; i < 10; i += 1) {
    const lx = ((i * 173 - scroll * 0.7 - time * 26) % 1400 + 1400) % 1400 - 60;
    const ly = 120 + ((i * 89 + time * 34) % 430);
    ellipse(c, lx, ly, 6, 3.5);
  }
}

function drawTree(c, x, y, color) {
  c.fillStyle = '#6e4520';
  c.fillRect(x - 7, y - 70, 14, 70);
  c.fillStyle = color;
  circle(c, x, y - 92, 42);
  circle(c, x - 30, y - 66, 28);
  circle(c, x + 30, y - 66, 28);
  c.fillStyle = '#e8a33d';
  circle(c, x - 12, y - 100, 8);
  circle(c, x + 16, y - 82, 7);
}

function drawBarn(c, x, y) {
  c.fillStyle = '#b03a2e';
  c.fillRect(x - 90, y - 130, 180, 130);
  c.fillStyle = '#7b241c';
  c.beginPath();
  c.moveTo(x - 100, y - 128);
  c.lineTo(x, y - 190);
  c.lineTo(x + 100, y - 128);
  c.closePath();
  c.fill();
  c.fillStyle = '#f7e8c8';
  c.fillRect(x - 26, y - 84, 52, 84);
  c.strokeStyle = '#7b241c';
  c.lineWidth = 4;
  c.beginPath();
  c.moveTo(x - 26, y - 84);
  c.lineTo(x + 26, y);
  c.moveTo(x + 26, y - 84);
  c.lineTo(x - 26, y);
  c.stroke();
  c.fillStyle = '#ffe066';
  c.fillRect(x - 70, y - 110, 26, 26);
  c.fillRect(x + 44, y - 110, 26, 26);
}

function drawFarmhouse(c, x, y) {
  c.fillStyle = '#f7e8c8';
  c.fillRect(x - 70, y - 96, 140, 96);
  c.fillStyle = '#c0392b';
  c.beginPath();
  c.moveTo(x - 80, y - 94);
  c.lineTo(x, y - 150);
  c.lineTo(x + 80, y - 94);
  c.closePath();
  c.fill();
  c.fillStyle = '#7ec8f7';
  c.fillRect(x - 48, y - 70, 24, 24);
  c.fillRect(x + 24, y - 70, 24, 24);
  c.fillStyle = '#6e4520';
  c.fillRect(x - 12, y - 52, 24, 52);
}

function drawWindmill(c, x, y) {
  c.fillStyle = '#d9c8a8';
  c.beginPath();
  c.moveTo(x - 26, y);
  c.lineTo(x - 14, y - 150);
  c.lineTo(x + 14, y - 150);
  c.lineTo(x + 26, y);
  c.closePath();
  c.fill();
  c.save();
  c.translate(x, y - 158);
  c.rotate(0.5 + 0.15 * Math.sin(0));
  c.fillStyle = '#8a5a2b';
  for (let i = 0; i < 4; i += 1) {
    c.save();
    c.rotate((i * Math.PI) / 2);
    c.fillRect(-5, -70, 10, 62);
    c.restore();
  }
  c.restore();
  c.fillStyle = '#6e4520';
  circle(c, x, y - 158, 8);
}

function drawCornStalk(c, x, y) {
  c.strokeStyle = '#3f7a26';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - 120);
  c.stroke();
  c.fillStyle = '#f5b301';
  ellipse(c, x - 8, y - 70, 9, 20);
  ellipse(c, x + 10, y - 90, 9, 20);
  c.fillStyle = '#5da83c';
  ellipse(c, x - 16, y - 40, 14, 6);
  ellipse(c, x + 16, y - 30, 14, 6);
}

function drawScarecrow(c, x, y) {
  c.strokeStyle = '#6e4520';
  c.lineWidth = 6;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x, y - 110);
  c.moveTo(x - 34, y - 84);
  c.lineTo(x + 34, y - 84);
  c.stroke();
  c.fillStyle = '#c0392b';
  rr(c, x - 26, y - 104, 52, 34, 6);
  c.fillStyle = '#f5b301';
  circle(c, x, y - 116, 13);
  c.fillStyle = '#e8c832';
  c.beginPath();
  c.moveTo(x - 22, y - 124);
  c.lineTo(x + 22, y - 124);
  c.lineTo(x, y - 140);
  c.closePath();
  c.fill();
}

function drawKitchenBack(c, time) {
  // Dinding dapur krem + ubin, jendela, rak piring, jam dinding.
  c.fillStyle = 'rgba(247, 232, 200, 0.9)';
  c.fillRect(0, 0, VIEW.width, 470);
  c.strokeStyle = 'rgba(180, 140, 90, 0.35)';
  c.lineWidth = 2;
  for (let y = 24; y < 470; y += 48) {
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(VIEW.width, y);
    c.stroke();
  }
  // Jendela siang.
  c.fillStyle = '#7ec8f7';
  rr(c, 90, 90, 220, 170, 10);
  c.fillStyle = '#fff';
  c.fillRect(192, 90, 12, 170);
  c.fillRect(90, 168, 220, 12);
  c.fillStyle = '#ffe066';
  circle(c, 150, 130, 26);
  c.fillStyle = 'rgba(255,255,255,0.9)';
  ellipse(c, 250, 130, 34, 12);
  // Jam dinding.
  c.fillStyle = '#fff';
  circle(c, 1080, 150, 46);
  c.strokeStyle = '#5b3a17';
  c.lineWidth = 4;
  c.beginPath();
  c.arc(1080, 150, 46, 0, Math.PI * 2);
  c.stroke();
  c.beginPath();
  c.moveTo(1080, 150);
  c.lineTo(1080, 118);
  c.moveTo(1080, 150);
  c.lineTo(1104, 150);
  c.stroke();
  // Rak piring + panci gantung.
  c.fillStyle = '#8a5a2b';
  c.fillRect(420, 200, 360, 12);
  c.fillStyle = '#fff';
  for (let i = 0; i < 5; i += 1) circle(c, 450 + i * 66, 186, 15);
  c.fillStyle = '#c0392b';
  for (let i = 0; i < 3; i += 1) ellipse(c, 500 + i * 110, 250, 26, 14);
  // Poster "DICARI: KALKUN" + panci gantung — pengisi dinding tengah.
  c.fillStyle = '#fff8dc';
  rr(c, 60, 300, 170, 130, 8);
  c.strokeStyle = '#8a5a2b';
  c.lineWidth = 3;
  c.strokeRect(60, 300, 170, 130);
  c.fillStyle = '#c0392b';
  c.font = 'bold 22px sans-serif';
  c.textAlign = 'center';
  c.fillText('DICARI!', 145, 332);
  c.fillStyle = '#333';
  c.font = 'bold 16px sans-serif';
  c.fillText('KALKUN KABUR', 145, 356);
  c.font = '13px sans-serif';
  c.fillText('Hidup atau...', 145, 378);
  c.fillText('jadi makan malam', 145, 396);
  c.fillStyle = '#b5541e';
  c.font = 'bold 13px sans-serif';
  c.fillText('Hadiah: 1 jagung', 145, 416);
  c.textAlign = 'left';
  // Panci-panci gantung di kanan.
  for (let i = 0; i < 3; i += 1) {
    const px = 880 + i * 110;
    c.strokeStyle = '#5b3a17';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(px, 300);
    c.lineTo(px, 326);
    c.stroke();
    c.fillStyle = i === 1 ? '#c0392b' : '#3a3a3a';
    c.beginPath();
    c.arc(px, 350, 26, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#555';
    c.beginPath();
    c.arc(px, 350, 18, 0, Math.PI * 2);
    c.fill();
  }
  // Uap dari panci (animasi).
  c.fillStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 3; i += 1) {
    const uy = 236 - ((time * 22 + i * 14) % 60);
    ellipse(c, 500 + i * 110 + Math.sin(time * 2 + i) * 5, uy, 10, 6);
  }
}

// --------------------------------------------------------------------- HUD
// Panel HUD di atas layar: skor, jarak, nyawa (hati), babak, kombo,
// dan meter jarak petani — semua digambar di canvas supaya ikut
// terlihat di screenshot.
export function drawHUD(c, hud) {
  // Panel atas (semi-transparan, sudut membulat).
  c.fillStyle = 'rgba(20, 40, 20, 0.55)';
  rr(c, 14, 12, 500, 66, 14);
  c.fillStyle = 'rgba(20, 40, 20, 0.55)';
  rr(c, VIEW.width - 314, 12, 300, 66, 14);

  c.textAlign = 'left';
  c.fillStyle = '#fff';
  c.font = 'bold 26px sans-serif';
  c.fillText(`SKOR ${hud.score}`, 30, 42);
  c.font = 'bold 17px sans-serif';
  c.fillStyle = '#ffe066';
  c.fillText(`JARAK ${hud.distance} m / 1500 m`, 30, 66);
  if (hud.combo > 1) {
    c.fillStyle = '#ff9d00';
    c.font = 'bold 20px sans-serif';
    c.fillText(`KOMBO x${hud.combo}`, 300, 42);
  }

  // Nyawa: hati merah.
  for (let i = 0; i < 3; i += 1) {
    const hx = VIEW.width - 288 + i * 36;
    const hy = 34;
    c.fillStyle = i < hud.lives ? '#e8543f' : 'rgba(255,255,255,0.25)';
    c.beginPath();
    c.moveTo(hx, hy + 10);
    c.bezierCurveTo(hx - 12, hy, hx - 8, hy - 10, hx, hy - 3);
    c.bezierCurveTo(hx + 8, hy - 10, hx + 12, hy, hx, hy + 10);
    c.fill();
  }
  c.fillStyle = '#fff';
  c.font = 'bold 15px sans-serif';
  c.textAlign = 'left';
  c.fillText(hud.stageName, VIEW.width - 288, 66);

  // Meter petani: bar merah di bawah panel kiri — makin penuh makin dekat.
  c.fillStyle = 'rgba(20, 40, 20, 0.55)';
  rr(c, 14, 86, 500, 30, 10);
  c.fillStyle = '#e8543f';
  const w = Math.max(0, Math.min(1, 1 - hud.farmerGap / 260));
  rr(c, 18, 90, 492 * w, 22, 8);
  c.fillStyle = '#fff';
  c.font = 'bold 14px sans-serif';
  c.textAlign = 'left';
  c.fillText(w > 0.72 ? 'PETANI MAKIN DEKAT! LARI!' : 'JARAK PETANI', 28, 106);
  c.textAlign = 'right';
  c.fillText(`${Math.round(hud.farmerGap)} px`, 500, 106);
  c.textAlign = 'left';

  // Pop-up skor mengambang.
  c.textAlign = 'center';
  for (const pop of hud.popups) {
    c.globalAlpha = Math.max(0, pop.life);
    c.fillStyle = pop.color;
    c.font = 'bold 20px sans-serif';
    c.fillText(pop.text, pop.x, pop.y);
  }
  c.globalAlpha = 1;
  c.textAlign = 'left';

  // Pesan tengah layar (mis. "BABAK BARU: LADANG JAGUNG!").
  if (hud.banner) {
    c.globalAlpha = Math.min(1, hud.banner.life * 1.4);
    c.fillStyle = 'rgba(20, 40, 20, 0.6)';
    const bw = 620;
    rr(c, (VIEW.width - bw) / 2, 150, bw, 56, 16);
    c.fillStyle = '#ffe066';
    c.font = 'bold 28px sans-serif';
    c.textAlign = 'center';
    c.fillText(hud.banner.text, VIEW.width / 2, 188);
    c.globalAlpha = 1;
    c.textAlign = 'left';
  }
}

// Layar judul: judul besar, kalkun pamer ekor, petani mengintip dari kiri,
// daftar kontrol, skor terbaik, tombol mulai (klik / Enter / Space).
export function drawTitle(c, best, time) {
  c.fillStyle = 'rgba(20, 50, 90, 0.35)';
  c.fillRect(0, 0, VIEW.width, VIEW.height);
  // Kartu judul.
  c.fillStyle = 'rgba(255, 251, 235, 0.96)';
  rr(c, 210, 84, 860, 330, 24);
  c.strokeStyle = '#e8722a';
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(210 + 24, 84);
  c.arcTo(210 + 860, 84, 210 + 860, 84 + 330, 24);
  c.arcTo(210 + 860, 84 + 330, 210, 84 + 330, 24);
  c.arcTo(210, 84 + 330, 210, 84, 24);
  c.arcTo(210, 84, 210 + 860, 84, 24);
  c.closePath();
  c.stroke();
  c.textAlign = 'center';
  c.fillStyle = '#b5541e';
  c.font = 'bold 64px sans-serif';
  c.fillText('KALKUN KABUR!', VIEW.width / 2, 168);
  c.fillStyle = '#3a5a1e';
  c.font = 'bold 30px sans-serif';
  c.fillText('Lari dari Thanksgiving', VIEW.width / 2, 214);
  c.fillStyle = '#444';
  c.font = '20px sans-serif';
  c.fillText('Petani mau menangkapmu jadi makan malam. Lari 1500 m sampai hutan bebas!', VIEW.width / 2, 254);
  c.fillText('Lompati pagar, jerami, oven & pisau ukir — seluncur di bawah dahan — pungut jagung!', VIEW.width / 2, 284);
  c.fillStyle = '#b5541e';
  c.font = 'bold 20px sans-serif';
  c.fillText('SPASI / ↑ / KLIK = lompat (2x = lompat ganda)   •   ↓ / S = seluncur', VIEW.width / 2, 322);
  c.fillText('P = jeda   •   R = ulang   •   M = suara', VIEW.width / 2, 350);
  c.fillStyle = '#c0392b';
  c.font = 'bold 26px sans-serif';
  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  c.globalAlpha = pulse;
  c.fillText('▶  TEKAN ENTER ATAU KLIK UNTUK MULAI  ◀', VIEW.width / 2, 388);
  c.globalAlpha = 1;
  if (best > 0) {
    c.fillStyle = '#3a5a1e';
    c.font = 'bold 20px sans-serif';
    c.fillText(`Skor terbaikmu: ${best}`, VIEW.width / 2, 408);
  }
  // Kalkun pamer di depan kartu + petani mengintip dari kiri.
  drawTurkey(c, 1050, GROUND_Y, 1.15, 'win', time, false);
  c.textAlign = 'center';
  c.fillStyle = '#fff';
  c.font = 'bold 18px sans-serif';
  c.fillText('GOBBLE! GOBBLE!', 1050, GROUND_Y - 150);
  drawFarmer(c, 150, GROUND_Y + 12, 1.0, time, true);
  c.fillStyle = '#fff';
  c.font = 'bold 18px sans-serif';
  c.fillText('HEI! BALIK SINI!', 150, GROUND_Y - 175);
  c.textAlign = 'left';
}

// Layar akhir: menang (kabur) atau kalah (ketangkap), lengkap dengan skor,
// jarak, jagung terkumpul, dan tombol main lagi.
export function drawEnd(c, result, time) {
  c.fillStyle = result.won ? 'rgba(30, 90, 40, 0.45)' : 'rgba(90, 20, 20, 0.5)';
  c.fillRect(0, 0, VIEW.width, VIEW.height);
  c.fillStyle = 'rgba(255, 251, 235, 0.96)';
  rr(c, 280, 120, 720, 420, 24);
  c.textAlign = 'center';
  if (result.won) {
    c.fillStyle = '#2e7d32';
    c.font = 'bold 58px sans-serif';
    c.fillText('KABUR! SELAMAT!', VIEW.width / 2, 200);
    c.fillStyle = '#3a5a1e';
    c.font = 'bold 26px sans-serif';
    c.fillText('Kamu lolos dari Thanksgiving dan sampai di hutan bebas!', VIEW.width / 2, 244);
    drawTurkey(c, VIEW.width / 2, 420, 1.5, 'win', time, false);
  } else {
    c.fillStyle = '#c0392b';
    c.font = 'bold 58px sans-serif';
    c.fillText('KETANGKAP!', VIEW.width / 2, 200);
    c.fillStyle = '#5b1a1a';
    c.font = 'bold 26px sans-serif';
    c.fillText(result.reason, VIEW.width / 2, 244);
    drawFarmer(c, VIEW.width / 2 - 60, 430, 1.5, time, true);
    drawTurkey(c, VIEW.width / 2 + 120, 430, 1.1, 'caught', time, false);
  }
  c.fillStyle = '#333';
  c.font = 'bold 24px sans-serif';
  c.fillText(`Skor akhir: ${result.score}    •    Jarak: ${result.distance} m    •    Jagung: ${result.corn}`, VIEW.width / 2, 470);
  if (result.best > 0) {
    c.fillStyle = '#b5541e';
    c.font = 'bold 22px sans-serif';
    c.fillText(result.newBest ? `SKOR TERBAIK BARU! ${result.best}` : `Skor terbaik: ${result.best}`, VIEW.width / 2, 502);
  }
  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  c.globalAlpha = pulse;
  c.fillStyle = '#c0392b';
  c.font = 'bold 24px sans-serif';
  c.fillText('TEKAN ENTER / R / KLIK UNTUK MAIN LAGI', VIEW.width / 2, 528);
  c.globalAlpha = 1;
  c.textAlign = 'left';
}

// Layar jeda.
export function drawPaused(c) {
  c.fillStyle = 'rgba(20, 40, 20, 0.55)';
  c.fillRect(0, 0, VIEW.width, VIEW.height);
  c.textAlign = 'center';
  c.fillStyle = '#fff';
  c.font = 'bold 56px sans-serif';
  c.fillText('JEDA', VIEW.width / 2, 330);
  c.font = '22px sans-serif';
  c.fillText('Tekan P untuk lanjut • R untuk mulai dari awal • M untuk suara', VIEW.width / 2, 380);
  c.textAlign = 'left';
}

// Gelembung ucapan kecil di atas kalkun/petani.
export function drawBubble(c, x, y, text) {
  c.font = 'bold 16px sans-serif';
  const w = c.measureText(text).width + 24;
  c.fillStyle = 'rgba(255,255,255,0.95)';
  rr(c, x - w / 2, y - 34, w, 30, 12);
  c.beginPath();
  c.moveTo(x - 8, y - 4);
  c.lineTo(x + 8, y - 4);
  c.lineTo(x, y + 8);
  c.closePath();
  c.fill();
  c.fillStyle = '#333';
  c.textAlign = 'center';
  c.fillText(text, x, y - 13);
  c.textAlign = 'left';
}
