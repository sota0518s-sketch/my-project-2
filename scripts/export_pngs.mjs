#!/usr/bin/env node
/**
 * 高解像度バトルマップ PNG 自動書き出しスクリプト（2560×1920px / 1マス=64px）
 * 使い方: node scripts/export_pngs.mjs
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const mapsDir = path.join(rootDir, 'maps');
fs.mkdirSync(mapsDir, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
};

// GMオーバーレイで使う日本語文字を確実にロードさせるためのダミーテキスト
const JP_PRELOAD_SAMPLE =
  '天上サルガッソー海漂着桟橋連絡艇シリウス号星海帆船アルカディア号星石の祭壇島環状列石墜落飛行船残骸半沈蒸気鉄船インスマススター号虚空の星渦アストラルメイルストロム南星礁と漂流貨物群星雲の濃霧バンク箇所標高深淵視界遮蔽エリア西ルート倒壊マスト鉄骨橋東連絡路南西筏マス新クトゥルフ神話戦術マップ通常地形コスト甲板岩礁渡り板困難星藻密生帯引き潮帯通行不可飛行可破線円黄色基準主要動線';

const renderPageHtml = `<!DOCTYPE html>
<html lang="ja">
<head>
  <meta charset="UTF-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500;700&display=swap" rel="stylesheet" />
  <style>
    html, body { margin: 0; padding: 0; overflow: hidden; background: #061124; }
    canvas { display: block; width: 2560px; height: 1920px; }
    .font-preload {
      position: absolute; left: -9999px; top: -9999px;
      font-family: "Noto Sans JP", sans-serif; font-weight: 700; font-size: 24px;
    }
  </style>
</head>
<body>
  <div class="font-preload">${JP_PRELOAD_SAMPLE}</div>
  <canvas id="c" width="2560" height="1920"></canvas>
  <script type="module">
    import { buildBattleMapGrid } from '/src/mapData.js';
    import { renderBattleMap } from '/src/renderer.js';

    const params = new URLSearchParams(location.search);
    const preset = params.get('preset') || 'grid';
    const grid = buildBattleMapGrid();
    const canvas = document.getElementById('c');

    async function run() {
      try {
        await document.fonts.ready;
      } catch (_) {}

      const presets = {
        grid: {
          cellSize: 64,
          showGrid: true,
          showCoords: true,
          showFog: true,
          showElevation: false,
          showGmOverlay: false,
          showTokens: false,
        },
        gridless: {
          cellSize: 64,
          showGrid: false,
          showCoords: false,
          showFog: true,
          showElevation: false,
          showGmOverlay: false,
          showTokens: false,
        },
        gm: {
          cellSize: 64,
          showGrid: true,
          showCoords: true,
          showFog: true,
          showElevation: true,
          showGmOverlay: true,
          showLegendBanner: true,
          showTokens: false,
        },
      };

      renderBattleMap(canvas, grid, presets[preset] || presets.grid);
      document.title = 'RENDER_DONE_' + preset;
    }

    run();
  </script>
</body>
</html>`;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://127.0.0.1');
  if (url.pathname === '/__render.html') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(renderPageHtml);
    return;
  }

  const filePath = path.join(rootDir, url.pathname.replace(/^\/+/, ''));
  if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();

const jobs = [
  { preset: 'grid', file: 'celestial_sargasso_40x30_grid.png' },
  { preset: 'gridless', file: 'celestial_sargasso_40x30_gridless.png' },
  { preset: 'gm', file: 'celestial_sargasso_40x30_gm.png' },
];

try {
  for (const job of jobs) {
    const outPath = path.join(mapsDir, job.file);
    const targetUrl = `http://127.0.0.1:${port}/__render.html?preset=${job.preset}`;
    console.log(`Rendering ${job.file} (2560x1920)...`);
    await execFileAsync('chromium', [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--window-size=2560,1920',
      '--virtual-time-budget=4000',
      `--screenshot=${outPath}`,
      targetUrl,
    ]);
    const stat = fs.statSync(outPath);
    console.log(`  -> Saved ${outPath} (${(stat.size / 1024).toFixed(1)} KB)`);
  }
} finally {
  server.close();
}
