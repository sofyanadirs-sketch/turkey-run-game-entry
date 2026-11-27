// Entrypoint "Kalkun Kabur! Lari dari Thanksgiving" (Node 22, standard
// library saja): game-nya adalah folder game/ di sebelah file ini —
// file statis polos yang dimuat browser offline (game/index.html dan
// modul-modul ES-nya, tanpa library dan tanpa network) — dan program
// ini menyerahkannya. Ia menyalin game/ dan screenshots/ dari repo ke
// /output lalu menulis /output/dossier.json, ringkasan yang dibaca juri,
// dengan library make.fun yang sudah di-vendor.
//
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Izin file: dossier.json ditulis dulu, lalu izin ISI /output saja
// yang dilonggarkan (file 0644, direktori 0755), masing-masing chmod
// dibungkus try/catch sendiri — direktori output paling atas TIDAK
// PERNAH di-chmod, karena di grader ia milik harness dan chmod di
// sana gagal EPERM.
import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Batas-batas scorer (reference/gate.json): hanya text_max_bytes yang
// membentuk byte; sisanya menolak entri yang scorer tolak (lebih dari
// 4 screenshot atau satu di atas 256 KiB; lebih dari 993 file di game/
// atau 48 MiB file game, atau path di bawah game/ di atas 1000 byte).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

function loosen(path) {
  try {
    const st = statSync(path);
    if (st.isDirectory()) {
      try {
        chmodSync(path, 0o755);
      } catch {
        // Direktori yang bukan milik proses ini (milik harness) dilewati.
      }
      for (const name of readdirSync(path)) loosen(join(path, name));
    } else {
      try {
        chmodSync(path, 0o644);
      } catch {
        // File yang bukan milik proses ini dilewati.
      }
    }
  } catch {
    // Entri yang hilang di antara baca dan chmod dilewati.
  }
}

for (const name of readdirSync(out)) loosen(join(out, name));
