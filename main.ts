// Dompet Keluarga — program penyerahan (Node 22, pustaka standar saja).
// Situsnya ada di app/ (file statis, tanpa build step, tanpa request
// jaringan) dan tangkapan layarnya di screenshots/. Program ini menyalin
// keduanya ke /output lalu menulis /output/dossier.json dengan pustaka
// make.fun yang divendor, supaya juri bisa membaca situsnya.
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Batas yang dipakai scorer: teks dossier dibatasi 160 KiB; selebihnya
// menolak entri yang memang akan ditolak scorer (lebih dari 4
// tangkapan layar, satu di atas 256 KiB, app/ di atas 993 file atau
// 16 MiB — semuanya berbagi pagu /output 1.000 entri dan 64 MiB).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
