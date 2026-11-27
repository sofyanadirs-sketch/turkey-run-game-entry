// Konfigurasi dunia "Kalkun Kabur! Lari dari Thanksgiving" —
// satu tempat untuk semua angka tuning: ukuran layar, fisika kalkun,
// jarak tiap babak, kecepatan, dan hadiah. Babak berganti tiap jarak
// tempuh supaya larinya terasa makin jauh dan makin sulit.
export const VIEW = { width: 1280, height: 720 };
export const GROUND_Y = 612;
export const PLAYER_X = 300;
export const STEP = 1 / 60;

// Jarak (meter) tiap babak dan namanya; dapur adalah babak terakhir.
export const STAGES = [
  { from: 0, to: 400, name: 'HALAMAN PETERNAKAN', skyTop: '#7ec8f7', skyBottom: '#dff3ff', ground: '#7ec850', groundDark: '#5da83c' },
  { from: 400, to: 900, name: 'LADANG JAGUNG', skyTop: '#8fd0f2', skyBottom: '#fff3c4', ground: '#e0a83c', groundDark: '#b9852c' },
  { from: 900, to: 1200, name: 'HUTAN MUSIM GUGUR', skyTop: '#a5d8f0', skyBottom: '#ffe9b0', ground: '#c98a3d', groundDark: '#9c6a2a' },
  { from: 1200, to: 1500, name: 'DAPUR THANKSGIVING', skyTop: '#f7c873', skyBottom: '#ffe9b8', ground: '#c98d5f', groundDark: '#a06a42' },
];

// Jarak lari sampai kalkun dinyatakan kabur (menang).
export const ESCAPE_DISTANCE = 1500;
export const LIVES = 3;

// Fisika kalkun: y = tinggi di atas tanah (0 = kaki menapak),
// vy positif = bergerak ke atas. Lompat dibuat tinggi dan lama
// supaya sempat melewati rintangan lebar sebelum mendarat.
export const PHYSICS = {
  gravity: 2400,
  jumpVelocity: 1100,
  doubleJumpVelocity: 980,
  runBob: 0.09,
};

// Kecepatan dunia (px/detik) naik tiap babak.
export function speedAt(distance) {
  if (distance < 400) return 330 + distance * 0.12;
  if (distance < 900) return 380 + (distance - 400) * 0.1;
  if (distance < 1200) return 430 + (distance - 900) * 0.12;
  return 470 + (distance - 1200) * 0.15;
}

// Petani: jarak (px) di belakang kalkun. 0 = ketangkap.
export const FARMER = {
  startGap: 150,
  hitGain: 70,
  safeRegenPerMetre: 0.55,
  maxGap: 260,
};

// Hadiah tiap jenis pungutan.
export const PICKUP_SCORE = { corn: 10, feather: 50, pie: 25 };
export const BEST_KEY = 'kalkun-kabur-best';
