/**
 * 天上サルガッソー海（Celestial Sargasso Sea）
 * 高精細 HTML5 Canvas マップレンダラー
 *
 * 1マス=64px で 2560×1920px の VTT（ココフォリア / Roll20 / Foundry）即戦力画像を生成可能。
 * すべての地形描画は 40×30 グリッドデータと完全に同期します。
 */

import {
  MAP_CONFIG,
  ZONES,
  FOG_ZONES,
  MAP_PROPS,
  colToLabel,
  mulberry32,
} from './mapData.js';

/**
 * マップ全体を指定 Canvas に描画する
 */
export function renderBattleMap(canvas, grid, options = {}) {
  const {
    cellSize = 64,
    showGrid = true,
    showCoords = true,
    showFog = true,
    showElevation = false,
    showGmOverlay = false,
    showTokens = false,
    tokens = [],
    selectedTokenId = null,
    reachable = null, // { dist, parent, startX, startY, mov }
    hoveredCell = null,
    ruler = null, // { x0, y0, x1, y1, los }
    showLegendBanner = false,
  } = options;

  const { cols, rows } = MAP_CONFIG;
  const width = cols * cellSize;
  const height = rows * cellSize;

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }

  const ctx = canvas.getContext('2d');
  ctx.save();
  ctx.imageSmoothingEnabled = true;

  const rng = mulberry32(20261210);

  // 1. 天上星海（宇宙×深海の背景・星雲・星々・エーテル波紋）
  drawCelestialSeaBackground(ctx, width, height, cellSize, rng);

  // 2. 中央：アストラル星渦（メイルストロム）
  drawAstralMaelstrom(ctx, 21.0 * cellSize, 17.0 * cellSize, cellSize, rng);

  // 3. 天上ホンダワラ（星藻）密生帯（有機的クラスタ・発光気胞・漂流木）
  drawCelestialKelp(ctx, grid, cellSize, rng);

  // 4. 構造物のドロップシャドウ＆環境光遮蔽
  drawStructureShadows(ctx, grid, cellSize);

  // 5. 浮遊星石岩礁＆祭壇島（非ユークリッド玄武岩・発光ルーン）
  drawBasaltAndAltar(ctx, grid, cellSize, rng);

  // 6. 漂流桟橋・渡り板・倒壊マスト橋・連絡艇シリウス号
  drawBridgesAndPiers(ctx, grid, cellSize, rng);

  // 7. ランドマーク船体＆残骸（高精細シルエット＋板目・鉄板・破れた帆・骨格）
  drawGalleonArcadia(ctx, grid, cellSize, rng);
  drawCrashedZeppelin(ctx, grid, cellSize, rng);
  drawSunkenSteamer(ctx, grid, cellSize, rng);

  // 8. 船縁（ブルワーク）・手すりカバー
  drawRailings(ctx, grid, cellSize);

  // 9. 戦術プロップ（モノリス・メンヒル・大砲・煙突・木箱・舵輪など）
  drawMapProps(ctx, cellSize, rng);

  // 10. 標高オーバーレイ（任意）
  if (showElevation) {
    drawElevationOverlay(ctx, grid, cellSize);
  }

  // 11. 星雲の濃霧バンク（視界遮蔽エリア）
  if (showFog) {
    drawNebulaFog(ctx, cellSize, rng);
  }

  // 12. 移動可能範囲ハイライト（インタラクティブ時）
  if (reachable) {
    drawReachableOverlay(ctx, reachable, hoveredCell, cellSize);
  }

  // 13. 正方形グリッド＆座標
  if (showGrid) {
    drawSquareGrid(ctx, cols, rows, cellSize, showCoords);
    if (showCoords) {
      drawCompassAndScale(ctx, cols, rows, cellSize);
    }
  } else if (showCoords) {
    drawCoordinatesOnly(ctx, cols, rows, cellSize);
  }

  // 14. GM用タクティカルオーバーレイ（エリア名・動線距離・凡例）
  if (showGmOverlay) {
    drawGmTacticalOverlay(ctx, cellSize, showLegendBanner);
  }

  // 15. キャラクター＆神話生物トークン
  if (showTokens && tokens.length > 0) {
    drawTokens(ctx, tokens, selectedTokenId, cellSize);
  }

  // 16. 射線・距離定規オーバーレイ
  if (ruler) {
    drawRulerOverlay(ctx, ruler, cellSize);
  }

  // 17. ホバーセルのカーソルハイライト
  if (hoveredCell) {
    drawHoveredCell(ctx, hoveredCell, cellSize);
  }

  ctx.restore();
}

/* ============================================================================
 * 1. 天上星海背景
 * ========================================================================== */
function drawCelestialSeaBackground(ctx, width, height, cs, rng) {
  // ベース深淵グラデーション
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#061124');
  bg.addColorStop(0.35, '#0b1e38');
  bg.addColorStop(0.68, '#0c273b');
  bg.addColorStop(1, '#131330');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // オーロラ星雲の雲帯（複数の柔らかい放射グラデーション）
  const nebulae = [
    { x: 0.18, y: 0.22, r: 0.36, color: 'rgba(28, 128, 148, 0.20)' },
    { x: 0.52, y: 0.18, r: 0.30, color: 'rgba(116, 78, 186, 0.22)' },
    { x: 0.82, y: 0.30, r: 0.32, color: 'rgba(42, 145, 138, 0.18)' },
    { x: 0.50, y: 0.56, r: 0.28, color: 'rgba(98, 56, 178, 0.25)' },
    { x: 0.22, y: 0.82, r: 0.30, color: 'rgba(30, 112, 138, 0.20)' },
    { x: 0.78, y: 0.78, r: 0.32, color: 'rgba(56, 94, 152, 0.19)' },
    { x: 0.38, y: 0.44, r: 0.22, color: 'rgba(202, 168, 92, 0.08)' },
  ];
  for (const n of nebulae) {
    const gx = n.x * width;
    const gy = n.y * height;
    const gr = n.r * Math.max(width, height);
    const g = ctx.createRadialGradient(gx, gy, gr * 0.05, gx, gy, gr);
    g.addColorStop(0, n.color);
    g.addColorStop(0.6, n.color.replace(/[\d.]+\)$/, '0.06)'));
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }

  // 天の川のような斜めの星塵ストリーム
  ctx.save();
  ctx.translate(width * 0.5, height * 0.5);
  ctx.rotate(-0.42);
  const band = ctx.createLinearGradient(0, -height * 0.35, 0, height * 0.35);
  band.addColorStop(0, 'rgba(0,0,0,0)');
  band.addColorStop(0.35, 'rgba(84, 176, 198, 0.07)');
  band.addColorStop(0.5, 'rgba(182, 152, 232, 0.10)');
  band.addColorStop(0.65, 'rgba(72, 166, 176, 0.06)');
  band.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = band;
  ctx.fillRect(-width, -height * 0.38, width * 2, height * 0.76);
  ctx.restore();

  // エーテル海面の緩やかな波紋・海流ライン
  ctx.save();
  ctx.strokeStyle = 'rgba(120, 210, 230, 0.055)';
  ctx.lineWidth = Math.max(1, cs * 0.025);
  for (let i = 0; i < 42; i++) {
    const startY = (i / 42) * height + (rng() - 0.5) * cs;
    ctx.beginPath();
    for (let x = 0; x <= width; x += cs * 1.2) {
      const wave =
        Math.sin(x * 0.0045 + i * 0.7) * cs * 0.42 +
        Math.cos(x * 0.009 - i * 1.1) * cs * 0.22;
      if (x === 0) ctx.moveTo(x, startY + wave);
      else ctx.lineTo(x, startY + wave);
    }
    ctx.stroke();
  }
  ctx.restore();

  // 星々（水面に映り込む天上の星空）
  const starCount = 650;
  for (let i = 0; i < starCount; i++) {
    const sx = rng() * width;
    const sy = rng() * height;
    const size = rng() < 0.08 ? cs * 0.055 : rng() < 0.3 ? cs * 0.032 : cs * 0.018;
    const alpha = 0.22 + rng() * 0.68;
    const tintRoll = rng();
    let color = `rgba(225, 242, 255, ${alpha})`;
    if (tintRoll < 0.18) color = `rgba(255, 224, 162, ${alpha})`;
    else if (tintRoll < 0.35) color = `rgba(148, 240, 230, ${alpha})`;
    else if (tintRoll < 0.46) color = `rgba(202, 175, 255, ${alpha})`;

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(sx, sy, size, 0, Math.PI * 2);
    ctx.fill();

    // 輝星には淡い十字フレア
    if (size > cs * 0.045) {
      ctx.strokeStyle = color.replace(/[\d.]+\)$/, '0.32)');
      ctx.lineWidth = Math.max(0.8, cs * 0.014);
      const flare = size * 4.2;
      ctx.beginPath();
      ctx.moveTo(sx - flare, sy);
      ctx.lineTo(sx + flare, sy);
      ctx.moveTo(sx, sy - flare);
      ctx.lineTo(sx, sy + flare);
      ctx.stroke();
    }
  }
}

/* ============================================================================
 * 2. アストラル星渦（中央メイルストロム）
 * ========================================================================== */
function drawAstralMaelstrom(ctx, cx, cy, cs, rng) {
  ctx.save();
  ctx.translate(cx, cy);

  // 外周の吸引発光オーラ
  const outerR = cs * 4.6;
  const aura = ctx.createRadialGradient(0, 0, cs * 0.6, 0, 0, outerR);
  aura.addColorStop(0, 'rgba(6, 2, 18, 0.98)');
  aura.addColorStop(0.38, 'rgba(42, 18, 92, 0.85)');
  aura.addColorStop(0.62, 'rgba(64, 128, 178, 0.42)');
  aura.addColorStop(0.82, 'rgba(40, 176, 168, 0.18)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.ellipse(0, 0, outerR, outerR * 0.82, 0, 0, Math.PI * 2);
  ctx.fill();

  // 渦巻き腕（対数スパイラル）
  const arms = 7;
  for (let a = 0; a < arms; a++) {
    const baseAngle = (a / arms) * Math.PI * 2;
    ctx.beginPath();
    for (let step = 0; step <= 48; step++) {
      const t = step / 48;
      const r = cs * (0.55 + t * 3.8);
      const ang = baseAngle + t * 3.4;
      const px = Math.cos(ang) * r;
      const py = Math.sin(ang) * r * 0.82;
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    const isCyan = a % 2 === 0;
    ctx.strokeStyle = isCyan ? 'rgba(112, 232, 240, 0.36)' : 'rgba(182, 126, 255, 0.34)';
    ctx.lineWidth = cs * (0.14 - (a % 3) * 0.025);
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  // 吸い込まれる星藻・木片デブリ
  for (let i = 0; i < 36; i++) {
    const ang = rng() * Math.PI * 2;
    const r = cs * (1.8 + rng() * 2.3);
    const px = Math.cos(ang) * r;
    const py = Math.sin(ang) * r * 0.82;
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(ang + Math.PI * 0.4);
    ctx.fillStyle = rng() < 0.5 ? 'rgba(128, 92, 58, 0.65)' : 'rgba(92, 212, 178, 0.55)';
    ctx.fillRect(-cs * 0.16, -cs * 0.035, cs * 0.32, cs * 0.07);
    ctx.restore();
  }

  // 中心の虚空の瞳（深淵）
  const core = ctx.createRadialGradient(0, 0, cs * 0.1, 0, 0, cs * 2.0);
  core.addColorStop(0, '#02010a');
  core.addColorStop(0.55, '#09041d');
  core.addColorStop(0.85, 'rgba(68, 26, 138, 0.72)');
  core.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = core;
  ctx.beginPath();
  ctx.ellipse(0, 0, cs * 2.1, cs * 1.72, 0, 0, Math.PI * 2);
  ctx.fill();

  // 深淵の奥で瞬く異界の星粒
  for (let i = 0; i < 24; i++) {
    const ang = rng() * Math.PI * 2;
    const r = rng() * cs * 1.45;
    ctx.fillStyle = rng() < 0.5 ? 'rgba(218, 178, 255, 0.75)' : 'rgba(116, 245, 232, 0.7)';
    ctx.beginPath();
    ctx.arc(Math.cos(ang) * r, Math.sin(ang) * r * 0.8, cs * (0.02 + rng() * 0.03), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/* ============================================================================
 * 3. 天上ホンダワラ（星藻）密生帯
 * ========================================================================== */
function drawCelestialKelp(ctx, grid, cs, rng) {
  const rows = grid.length;
  const cols = grid[0].length;

  ctx.save();
  // パス1: 柔らかな深緑〜青緑のベースマット（グリッドの角を丸めて自然に見せる）
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cell = grid[y][x];
      if (cell.terrain !== 'KELP_MAT' && cell.structure !== 'kelp') continue;
      const cx = (x + 0.5) * cs;
      const cy = (y + 0.5) * cs;

      const g = ctx.createRadialGradient(cx, cy, cs * 0.1, cx, cy, cs * 0.92);
      g.addColorStop(0, 'rgba(24, 96, 82, 0.78)');
      g.addColorStop(0.65, 'rgba(18, 72, 66, 0.58)');
      g.addColorStop(1, 'rgba(12, 48, 52, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx + (rng() - 0.5) * cs * 0.16, cy + (rng() - 0.5) * cs * 0.16, cs * 0.88, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // パス2: 絡み合うホンダワラの茎葉・発光気胞（黄金〜エメラルド）
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const cell = grid[y][x];
      if (cell.terrain !== 'KELP_MAT') continue;
      const cx = (x + 0.5) * cs;
      const cy = (y + 0.5) * cs;

      // 絡み合う海藻リボン
      for (let s = 0; s < 4; s++) {
        const a0 = rng() * Math.PI * 2;
        const len = cs * (0.35 + rng() * 0.45);
        const x0 = cx + (rng() - 0.5) * cs * 0.5;
        const y0 = cy + (rng() - 0.5) * cs * 0.5;
        const x1 = x0 + Math.cos(a0) * len;
        const y1 = y0 + Math.sin(a0) * len;
        const ctrlX = (x0 + x1) * 0.5 + (rng() - 0.5) * cs * 0.35;
        const ctrlY = (y0 + y1) * 0.5 + (rng() - 0.5) * cs * 0.35;

        ctx.strokeStyle = s % 2 === 0 ? 'rgba(66, 168, 128, 0.62)' : 'rgba(148, 178, 86, 0.50)';
        ctx.lineWidth = Math.max(1.2, cs * (0.045 + rng() * 0.035));
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(ctrlX, ctrlY, x1, y1);
        ctx.stroke();
      }

      // 発光する黄金の気胞（サルガッソー海特有の浮き袋＋星光）
      const berries = 3 + Math.floor(rng() * 3);
      for (let b = 0; b < berries; b++) {
        const bx = cx + (rng() - 0.5) * cs * 0.72;
        const by = cy + (rng() - 0.5) * cs * 0.72;
        const br = cs * (0.042 + rng() * 0.032);

        // 微かな発光ハロー
        ctx.fillStyle = rng() < 0.65 ? 'rgba(245, 206, 102, 0.28)' : 'rgba(98, 245, 214, 0.28)';
        ctx.beginPath();
        ctx.arc(bx, by, br * 2.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = rng() < 0.65 ? 'rgba(255, 216, 118, 0.92)' : 'rgba(136, 255, 224, 0.92)';
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }

      // 稀に流木片
      if (rng() < 0.25) {
        ctx.save();
        ctx.translate(cx + (rng() - 0.5) * cs * 0.4, cy + (rng() - 0.5) * cs * 0.4);
        ctx.rotate(rng() * Math.PI);
        ctx.fillStyle = 'rgba(104, 78, 54, 0.78)';
        ctx.fillRect(-cs * 0.24, -cs * 0.045, cs * 0.48, cs * 0.09);
        ctx.restore();
      }
    }
  }
  ctx.restore();
}

/* ============================================================================
 * 4. 構造物のドロップシャドウ
 * ========================================================================== */
function drawStructureShadows(ctx, grid, cs) {
  const rows = grid.length;
  const cols = grid[0].length;
  ctx.save();
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const c = grid[y][x];
      if (!c.structure || c.structure === 'kelp' || c.structure.startsWith('maelstrom')) continue;
      const offset = cs * (0.14 + c.elevation * 0.09);
      ctx.fillStyle = 'rgba(2, 6, 18, 0.52)';
      ctx.beginPath();
      ctx.roundRect(x * cs + offset, y * cs + offset, cs * 1.04, cs * 1.04, cs * 0.18);
      ctx.fill();
    }
  }
  ctx.restore();
}

/* ============================================================================
 * 5. 星石の浮遊岩礁＆祭壇島（非ユークリッド玄武岩）
 * ========================================================================== */
function drawBasaltAndAltar(ctx, grid, cs, rng) {
  const rows = grid.length;
  const cols = grid[0].length;

  ctx.save();
  // 玄武岩セルをベース描画（有機的な石畳・岩礁テクスチャ）
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const c = grid[y][x];
      if (c.terrain !== 'BASALT' && !(c.structure === 'altar' && c.terrain === 'OBSTACLE_FULL')) continue;
      const px = x * cs;
      const py = y * cs;
      const elev = c.elevation;

      // 標高に応じた明度差
      const baseColor = elev >= 2 ? '#4d556c' : elev === 1 ? '#3b4256' : '#2f3648';
      const edgeColor = elev >= 2 ? '#7884a6' : '#525d78';

      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.roundRect(px - cs * 0.04, py - cs * 0.04, cs * 1.08, cs * 1.08, cs * 0.14);
      ctx.fill();

      // 石板のひび割れ・面取りハイライト
      ctx.strokeStyle = edgeColor;
      ctx.lineWidth = Math.max(1, cs * 0.025);
      ctx.strokeRect(px + cs * 0.06, py + cs * 0.06, cs * 0.88, cs * 0.88);

      // ランダムな玄武岩の亀裂・鉱脈
      ctx.strokeStyle = 'rgba(18, 22, 34, 0.55)';
      ctx.lineWidth = Math.max(0.8, cs * 0.02);
      ctx.beginPath();
      ctx.moveTo(px + cs * (0.15 + rng() * 0.3), py + cs * 0.1);
      ctx.lineTo(px + cs * (0.4 + rng() * 0.3), py + cs * (0.45 + rng() * 0.2));
      ctx.lineTo(px + cs * (0.65 + rng() * 0.25), py + cs * 0.88);
      ctx.stroke();

      // 星石の微かな発光結晶点
      if (rng() < 0.45) {
        ctx.fillStyle = 'rgba(124, 232, 245, 0.45)';
        ctx.beginPath();
        ctx.arc(px + cs * (0.2 + rng() * 0.6), py + cs * (0.2 + rng() * 0.6), cs * 0.04, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 祭壇島中央の非ユークリッド発光魔法陣・同心円段差 (中心 21.5, 7.0)
  const ax = 21.5 * cs;
  const ay = 7.0 * cs;

  // 儀式壇の外環（Elev +2 の石段エッジ強調）
  ctx.strokeStyle = 'rgba(130, 232, 246, 0.45)';
  ctx.lineWidth = cs * 0.07;
  ctx.beginPath();
  ctx.ellipse(ax, ay, cs * 2.45, cs * 2.05, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 非ユークリッド幾何学ルーン円（二重円＋七芒星風の異界幾何学）
  ctx.strokeStyle = 'rgba(116, 244, 236, 0.58)';
  ctx.lineWidth = Math.max(1.5, cs * 0.038);
  ctx.beginPath();
  ctx.ellipse(ax, ay, cs * 1.95, cs * 1.62, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(210, 168, 255, 0.46)';
  ctx.lineWidth = Math.max(1.2, cs * 0.028);
  ctx.beginPath();
  for (let i = 0; i <= 7; i++) {
    const idx = (i * 3) % 7;
    const ang = (idx / 7) * Math.PI * 2 - Math.PI / 2;
    const rx = ax + Math.cos(ang) * cs * 1.9;
    const ry = ay + Math.sin(ang) * cs * 1.58;
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.stroke();

  // 祭壇中心の神秘的グロー
  const altarGlow = ctx.createRadialGradient(ax, ay, cs * 0.1, ax, ay, cs * 2.5);
  altarGlow.addColorStop(0, 'rgba(128, 248, 245, 0.34)');
  altarGlow.addColorStop(0.55, 'rgba(150, 108, 240, 0.15)');
  altarGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = altarGlow;
  ctx.beginPath();
  ctx.arc(ax, ay, cs * 2.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/* ============================================================================
 * 6. 渡り板・倒壊マスト橋・漂流桟橋・連絡艇シリウス号
 * ========================================================================== */
function drawBridgesAndPiers(ctx, grid, cs, rng) {
  const rows = grid.length;
  const cols = grid[0].length;
  ctx.save();

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const c = grid[y][x];
      const px = x * cs;
      const py = y * cs;

      if (c.terrain === 'RAFT' || (c.structure === 'pier' && c.terrain !== 'BRIDGE')) {
        // 浮遊木造桟橋・流木筏
        ctx.fillStyle = '#6c4d32';
        ctx.fillRect(px + cs * 0.03, py + cs * 0.03, cs * 0.94, cs * 0.94);

        // 横板の節目
        const planks = 5;
        for (let p = 0; p < planks; p++) {
          const py0 = py + (p / planks) * cs;
          ctx.fillStyle = p % 2 === 0 ? 'rgba(140, 104, 68, 0.55)' : 'rgba(84, 58, 36, 0.55)';
          ctx.fillRect(px + cs * 0.05, py0 + cs * 0.02, cs * 0.9, cs / planks - cs * 0.04);
          ctx.strokeStyle = 'rgba(34, 22, 12, 0.65)';
          ctx.lineWidth = Math.max(0.8, cs * 0.018);
          ctx.beginPath();
          ctx.moveTo(px + cs * 0.04, py0);
          ctx.lineTo(px + cs * 0.96, py0);
          ctx.stroke();
        }
        // 固定ロープ
        ctx.strokeStyle = 'rgba(196, 174, 130, 0.52)';
        ctx.lineWidth = Math.max(1, cs * 0.025);
        ctx.beginPath();
        ctx.moveTo(px + cs * 0.18, py + cs * 0.05);
        ctx.lineTo(px + cs * 0.18, py + cs * 0.95);
        ctx.moveTo(px + cs * 0.82, py + cs * 0.05);
        ctx.lineTo(px + cs * 0.82, py + cs * 0.95);
        ctx.stroke();
      } else if (c.terrain === 'BRIDGE') {
        // 狭橋（金属鉄骨橋か木製渡り板か判定）
        const isMetal = (x >= 25 && y <= 18) || (x >= 25 && y >= 21);
        if (isMetal) {
          // ジュラルミン鉄骨・鉄板橋
          ctx.fillStyle = '#535e6c';
          ctx.fillRect(px + cs * 0.14, py + cs * 0.06, cs * 0.72, cs * 0.88);
          ctx.strokeStyle = '#9aa8ba';
          ctx.lineWidth = Math.max(1.2, cs * 0.03);
          ctx.strokeRect(px + cs * 0.14, py + cs * 0.06, cs * 0.72, cs * 0.88);
          // トラス交差線
          ctx.strokeStyle = 'rgba(30, 36, 46, 0.7)';
          ctx.beginPath();
          ctx.moveTo(px + cs * 0.16, py + cs * 0.1);
          ctx.lineTo(px + cs * 0.84, py + cs * 0.9);
          ctx.moveTo(px + cs * 0.84, py + cs * 0.1);
          ctx.lineTo(px + cs * 0.16, py + cs * 0.9);
          ctx.stroke();
        } else {
          // 木製渡り板・倒壊マスト橋
          ctx.fillStyle = '#85603c';
          ctx.fillRect(px + cs * 0.14, py + cs * 0.06, cs * 0.72, cs * 0.88);
          ctx.strokeStyle = '#3b2615';
          ctx.lineWidth = Math.max(1, cs * 0.025);
          ctx.strokeRect(px + cs * 0.14, py + cs * 0.06, cs * 0.72, cs * 0.88);
          // 木板の縦線と釘
          for (let i = 1; i <= 3; i++) {
            const lx = px + cs * (0.14 + i * 0.18);
            ctx.beginPath();
            ctx.moveTo(lx, py + cs * 0.08);
            ctx.lineTo(lx, py + cs * 0.92);
            ctx.stroke();
          }
          // 縁にロープ手すり風ライン
          ctx.strokeStyle = 'rgba(218, 194, 146, 0.65)';
          ctx.lineWidth = Math.max(1, cs * 0.024);
          ctx.beginPath();
          ctx.moveTo(px + cs * 0.16, py + cs * 0.08);
          ctx.lineTo(px + cs * 0.16, py + cs * 0.92);
          ctx.moveTo(px + cs * 0.84, py + cs * 0.08);
          ctx.lineTo(px + cs * 0.84, py + cs * 0.92);
          ctx.stroke();
        }
      }
    }
  }

  // 連絡艇シリウス号（南西 x=3..8, y=24..26）の船体ディテール
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(3.1 * cs, 25.5 * cs);
  ctx.quadraticCurveTo(4.2 * cs, 24.05 * cs, 8.8 * cs, 24.12 * cs);
  ctx.lineTo(8.95 * cs, 26.88 * cs);
  ctx.quadraticCurveTo(4.2 * cs, 26.95 * cs, 3.1 * cs, 25.5 * cs);
  ctx.closePath();

  const launchGrad = ctx.createLinearGradient(3 * cs, 24 * cs, 9 * cs, 27 * cs);
  launchGrad.addColorStop(0, '#8d6844');
  launchGrad.addColorStop(0.5, '#725133');
  launchGrad.addColorStop(1, '#583d25');
  ctx.fillStyle = launchGrad;
  ctx.fill();

  ctx.strokeStyle = '#d2b48c';
  ctx.lineWidth = cs * 0.08;
  ctx.stroke();

  // 連絡艇の木甲板ライン＆キャビン窓
  ctx.strokeStyle = 'rgba(42, 26, 14, 0.45)';
  ctx.lineWidth = Math.max(1, cs * 0.02);
  for (let i = 0; i < 6; i++) {
    const ly = 24.4 * cs + i * cs * 0.42;
    ctx.beginPath();
    ctx.moveTo(3.8 * cs, ly);
    ctx.lineTo(8.7 * cs, ly);
    ctx.stroke();
  }

  // 小さな真鍮ランタンの暖かい灯り（探索者の出発拠点アクセント！）
  const lx = 8.4 * cs;
  const ly = 25.5 * cs;
  const lantern = ctx.createRadialGradient(lx, ly, cs * 0.05, lx, ly, cs * 1.45);
  lantern.addColorStop(0, 'rgba(255, 224, 132, 0.85)');
  lantern.addColorStop(0.35, 'rgba(255, 178, 72, 0.32)');
  lantern.addColorStop(1, 'rgba(255, 150, 40, 0)');
  ctx.fillStyle = lantern;
  ctx.beginPath();
  ctx.arc(lx, ly, cs * 1.45, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff0b3';
  ctx.beginPath();
  ctx.arc(lx, ly, cs * 0.11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 倒壊マスト本体（斜めに倒れた巨木丸太）
  ctx.save();
  ctx.strokeStyle = '#6f4b2b';
  ctx.lineWidth = cs * 0.36;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(12.2 * cs, 11.1 * cs);
  ctx.lineTo(16.7 * cs, 8.4 * cs);
  ctx.stroke();

  ctx.strokeStyle = '#9c7146';
  ctx.lineWidth = cs * 0.16;
  ctx.beginPath();
  ctx.moveTo(12.2 * cs, 11.05 * cs);
  ctx.lineTo(16.7 * cs, 8.35 * cs);
  ctx.stroke();

  // 破れた帆布の残片
  ctx.fillStyle = 'rgba(222, 214, 192, 0.34)';
  ctx.beginPath();
  ctx.moveTo(13.0 * cs, 10.6 * cs);
  ctx.quadraticCurveTo(13.9 * cs, 9.2 * cs, 15.8 * cs, 8.9 * cs);
  ctx.quadraticCurveTo(15.2 * cs, 10.6 * cs, 13.8 * cs, 11.1 * cs);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  void rng;
  ctx.restore();
}

/* ============================================================================
 * 7A. 星海帆船『アルカディア号』
 * ========================================================================== */
function traceGalleonPath(ctx, cs) {
  ctx.beginPath();
  ctx.moveTo(3.2 * cs, 12.1 * cs);
  ctx.quadraticCurveTo(3.0 * cs, 13.5 * cs, 3.2 * cs, 14.9 * cs);
  ctx.lineTo(4.0 * cs, 15.92 * cs);
  ctx.lineTo(13.3 * cs, 15.92 * cs);
  ctx.quadraticCurveTo(15.4 * cs, 15.5 * cs, 16.0 * cs, 13.5 * cs);
  ctx.quadraticCurveTo(15.4 * cs, 11.5 * cs, 13.3 * cs, 11.08 * cs);
  ctx.lineTo(4.0 * cs, 11.08 * cs);
  ctx.closePath();
}

function drawGalleonArcadia(ctx, grid, cs, rng) {
  ctx.save();

  // 船体の優美な曲線輪郭（x=3..16, y=11..16）
  traceGalleonPath(ctx, cs);

  // ベース木甲板グラデーション
  const deckGrad = ctx.createLinearGradient(3 * cs, 11 * cs, 16 * cs, 16 * cs);
  deckGrad.addColorStop(0, '#5a3d24');
  deckGrad.addColorStop(0.45, '#775334');
  deckGrad.addColorStop(0.8, '#66452a');
  deckGrad.addColorStop(1, '#4c321d');
  ctx.fillStyle = deckGrad;
  ctx.fill();

  // クリップして木甲板の板目を描画
  ctx.save();
  ctx.clip();
  const plankH = cs * 0.22;
  for (let y = 11 * cs; y <= 16 * cs; y += plankH) {
    ctx.strokeStyle = 'rgba(30, 18, 9, 0.45)';
    ctx.lineWidth = Math.max(1, cs * 0.018);
    ctx.beginPath();
    ctx.moveTo(3 * cs, y);
    ctx.lineTo(16.2 * cs, y);
    ctx.stroke();

    // ランダムな縦の板継ぎ目
    for (let j = 0; j < 4; j++) {
      const sx = (3.6 + rng() * 11.8) * cs;
      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.lineTo(sx, y + plankH);
      ctx.stroke();
    }
  }

  // 船尾楼 (Quarterdeck Elev +2: x=3..6)
  ctx.fillStyle = 'rgba(138, 102, 64, 0.36)';
  ctx.fillRect(3 * cs, 11 * cs, 3.0 * cs, 5 * cs);
  ctx.strokeStyle = '#cba878';
  ctx.lineWidth = cs * 0.06;
  ctx.beginPath();
  ctx.moveTo(6.0 * cs, 11.1 * cs);
  ctx.lineTo(6.0 * cs, 15.9 * cs);
  ctx.stroke();

  // 昇降階段（船尾楼→主甲板）
  drawWoodenStairs(ctx, 6.0 * cs, 11.8 * cs, cs * 0.55, cs * 0.85);
  drawWoodenStairs(ctx, 6.0 * cs, 14.35 * cs, cs * 0.55, cs * 0.85);

  // 船首楼 (Forecastle Elev +2: x=13..16)
  ctx.fillStyle = 'rgba(132, 96, 58, 0.36)';
  ctx.fillRect(13 * cs, 11 * cs, 3.2 * cs, 5 * cs);
  ctx.strokeStyle = '#cba878';
  ctx.lineWidth = cs * 0.06;
  ctx.beginPath();
  ctx.moveTo(13.0 * cs, 11.1 * cs);
  ctx.lineTo(13.0 * cs, 15.9 * cs);
  ctx.stroke();
  drawWoodenStairs(ctx, 12.45 * cs, 13.05 * cs, cs * 0.55, cs * 0.9);

  // 船体中央の貨物格子の開口（装飾）
  ctx.fillStyle = '#25170c';
  ctx.fillRect(10.15 * cs, 12.6 * cs, cs * 1.4, cs * 1.8);
  ctx.strokeStyle = '#8b6540';
  ctx.lineWidth = cs * 0.05;
  ctx.strokeRect(10.15 * cs, 12.6 * cs, cs * 1.4, cs * 1.8);
  for (let gx = 10.4; gx < 11.5; gx += 0.28) {
    ctx.beginPath();
    ctx.moveTo(gx * cs, 12.6 * cs);
    ctx.lineTo(gx * cs, 14.4 * cs);
    ctx.stroke();
  }
  ctx.restore();

  // 船体厚壁（ブルワーク外郭）
  traceGalleonPath(ctx, cs);
  ctx.strokeStyle = '#3b2413';
  ctx.lineWidth = cs * 0.16;
  ctx.stroke();
  ctx.strokeStyle = '#a88054';
  ctx.lineWidth = cs * 0.05;
  ctx.stroke();

  // 船首斜檣（バウスプリット：x=15.5..18.1, y=13.5）
  ctx.strokeStyle = '#5e3f23';
  ctx.lineWidth = cs * 0.24;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(15.2 * cs, 13.5 * cs);
  ctx.lineTo(18.05 * cs, 13.5 * cs);
  ctx.stroke();
  ctx.strokeStyle = '#9c7348';
  ctx.lineWidth = cs * 0.1;
  ctx.stroke();

  // 船尾ランタンの幽玄な青緑の光
  const gLantern = ctx.createRadialGradient(3.5 * cs, 13.5 * cs, cs * 0.05, 3.5 * cs, 13.5 * cs, cs * 1.3);
  gLantern.addColorStop(0, 'rgba(130, 245, 224, 0.72)');
  gLantern.addColorStop(0.5, 'rgba(80, 195, 200, 0.20)');
  gLantern.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gLantern;
  ctx.beginPath();
  ctx.arc(3.5 * cs, 13.5 * cs, cs * 1.3, 0, Math.PI * 2);
  ctx.fill();

  void grid;
  ctx.restore();
}

function drawWoodenStairs(ctx, x, y, w, h) {
  ctx.fillStyle = '#4a311b';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#b48d60';
  ctx.lineWidth = Math.max(1, w * 0.06);
  for (let i = 1; i <= 4; i++) {
    const sx = x + (w * i) / 5;
    ctx.beginPath();
    ctx.moveTo(sx, y + 2);
    ctx.lineTo(sx, y + h - 2);
    ctx.stroke();
  }
}

/* ============================================================================
 * 7B. 墜落飛行船『L-74号』残骸（1920年代ツェッペリン）
 * ========================================================================== */
function traceZeppelinPath(ctx, cs) {
  ctx.beginPath();
  ctx.moveTo(28.05 * cs, 8.5 * cs);
  ctx.bezierCurveTo(28.8 * cs, 6.2 * cs, 34.5 * cs, 5.9 * cs, 37.85 * cs, 7.2 * cs);
  ctx.lineTo(37.85 * cs, 9.8 * cs);
  ctx.bezierCurveTo(34.5 * cs, 11.1 * cs, 28.8 * cs, 10.8 * cs, 28.05 * cs, 8.5 * cs);
  ctx.closePath();
}

function drawCrashedZeppelin(ctx, grid, cs, rng) {
  ctx.save();

  // 巨大な硬式飛行船の葉巻型シルエット（x=28..38, y=6..11）
  traceZeppelinPath(ctx, cs);

  const hullGrad = ctx.createLinearGradient(28 * cs, 6 * cs, 38 * cs, 11 * cs);
  hullGrad.addColorStop(0, '#46505e');
  hullGrad.addColorStop(0.45, '#5a6675');
  hullGrad.addColorStop(0.85, '#434d5b');
  hullGrad.addColorStop(1, '#313945');
  ctx.fillStyle = hullGrad;
  ctx.fill();

  ctx.save();
  ctx.clip();

  // ジュラルミン縦通材と環状フレーム（ツェッペリン特有の格子骨格！）
  ctx.strokeStyle = 'rgba(182, 198, 218, 0.48)';
  ctx.lineWidth = Math.max(1.5, cs * 0.045);
  for (let rx = 29; rx <= 37; rx++) {
    ctx.beginPath();
    ctx.moveTo(rx * cs, 5.8 * cs);
    ctx.lineTo(rx * cs, 11.2 * cs);
    ctx.stroke();
  }
  for (let ry = 6.6; ry <= 10.4; ry += 0.75) {
    ctx.beginPath();
    ctx.moveTo(28 * cs, ry * cs);
    ctx.lineTo(38 * cs, ry * cs);
    ctx.stroke();
  }

  // 引き裂かれた銀灰色の外皮布（一部骨格が露出したダメージ表現）
  ctx.fillStyle = 'rgba(198, 206, 214, 0.24)';
  ctx.beginPath();
  ctx.moveTo(28.2 * cs, 8.4 * cs);
  ctx.lineTo(30.6 * cs, 6.5 * cs);
  ctx.lineTo(32.1 * cs, 7.6 * cs);
  ctx.lineTo(30.8 * cs, 9.8 * cs);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(210, 218, 224, 0.28)';
  ctx.beginPath();
  ctx.moveTo(34.6 * cs, 6.4 * cs);
  ctx.lineTo(37.7 * cs, 6.9 * cs);
  ctx.lineTo(37.7 * cs, 10.1 * cs);
  ctx.lineTo(35.3 * cs, 9.9 * cs);
  ctx.lineTo(36.0 * cs, 8.3 * cs);
  ctx.closePath();
  ctx.fill();

  // 尾翼高所デッキ（Elev +2）のマーキング
  ctx.fillStyle = 'rgba(120, 146, 178, 0.26)';
  ctx.fillRect(35 * cs, 7 * cs, 3 * cs, 3 * cs);
  ctx.strokeStyle = '#a8bdd4';
  ctx.lineWidth = cs * 0.06;
  ctx.beginPath();
  ctx.moveTo(35 * cs, 7 * cs);
  ctx.lineTo(35 * cs, 10 * cs);
  ctx.stroke();

  // 1920年代風の機体番号ペイント "L-74"
  ctx.fillStyle = 'rgba(218, 198, 152, 0.42)';
  ctx.font = `bold ${Math.round(cs * 0.58)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('L-74', 36.4 * cs, 8.5 * cs);
  ctx.restore();

  // 外枠の金属フレーム
  traceZeppelinPath(ctx, cs);
  ctx.strokeStyle = '#9aaec4';
  ctx.lineWidth = cs * 0.08;
  ctx.stroke();

  // ゴンドラ司令室（x=31..35, y=9.2..11.8）
  ctx.fillStyle = '#36404d';
  ctx.beginPath();
  ctx.roundRect(31.05 * cs, 9.15 * cs, 3.9 * cs, 2.75 * cs, cs * 0.22);
  ctx.fill();
  ctx.strokeStyle = '#8fa4ba';
  ctx.lineWidth = cs * 0.07;
  ctx.stroke();

  // 破損無線機からの不気味な緑琥珀の光
  const radGlow = ctx.createRadialGradient(32.5 * cs, 9.7 * cs, cs * 0.05, 32.5 * cs, 9.7 * cs, cs * 1.2);
  radGlow.addColorStop(0, 'rgba(136, 255, 180, 0.65)');
  radGlow.addColorStop(0.5, 'rgba(84, 210, 154, 0.20)');
  radGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = radGlow;
  ctx.beginPath();
  ctx.arc(32.5 * cs, 9.7 * cs, cs * 1.2, 0, Math.PI * 2);
  ctx.fill();

  void grid;
  void rng;
  ctx.restore();
}

/* ============================================================================
 * 7C. 半沈蒸気鉄船『インスマス・スター号』
 * ========================================================================== */
function traceSteamerPath(ctx, cs) {
  ctx.beginPath();
  ctx.moveTo(27.15 * cs, 20.1 * cs);
  ctx.lineTo(27.9 * cs, 19.08 * cs);
  ctx.lineTo(35.3 * cs, 19.08 * cs);
  ctx.quadraticCurveTo(37.2 * cs, 19.6 * cs, 37.95 * cs, 21.5 * cs);
  ctx.quadraticCurveTo(37.2 * cs, 23.4 * cs, 35.3 * cs, 23.92 * cs);
  ctx.lineTo(27.9 * cs, 23.92 * cs);
  ctx.lineTo(27.15 * cs, 22.9 * cs);
  ctx.closePath();
}

function drawSunkenSteamer(ctx, grid, cs, rng) {
  ctx.save();

  // 鋼鉄貨物船シルエット（x=27..38, y=19..24）
  traceSteamerPath(ctx, cs);

  const ironGrad = ctx.createLinearGradient(27 * cs, 19 * cs, 38 * cs, 24 * cs);
  ironGrad.addColorStop(0, '#3e4652');
  ironGrad.addColorStop(0.5, '#525b68');
  ironGrad.addColorStop(0.85, '#464a50');
  ironGrad.addColorStop(1, '#363b42');
  ctx.fillStyle = ironGrad;
  ctx.fill();

  ctx.save();
  ctx.clip();

  // 鉄板パネル継ぎ目＆リベット風ディテール
  ctx.strokeStyle = 'rgba(22, 26, 34, 0.55)';
  ctx.lineWidth = Math.max(1, cs * 0.024);
  for (let x = 28; x <= 37; x++) {
    ctx.beginPath();
    ctx.moveTo(x * cs, 19 * cs);
    ctx.lineTo(x * cs, 24 * cs);
    ctx.stroke();
  }
  for (let y = 20; y <= 23; y++) {
    ctx.beginPath();
    ctx.moveTo(27 * cs, y * cs);
    ctx.lineTo(38 * cs, y * cs);
    ctx.stroke();
  }

  // 赤錆の染み（老朽化した蒸気船らしさ）
  for (let i = 0; i < 18; i++) {
    const rx = (27.8 + rng() * 9.2) * cs;
    const ry = (19.4 + rng() * 4.2) * cs;
    const rr = cs * (0.25 + rng() * 0.55);
    const rust = ctx.createRadialGradient(rx, ry, 0, rx, ry, rr);
    rust.addColorStop(0, 'rgba(138, 66, 36, 0.42)');
    rust.addColorStop(1, 'rgba(138, 66, 36, 0)');
    ctx.fillStyle = rust;
    ctx.beginPath();
    ctx.arc(rx, ry, rr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 艦橋ハウス上部（Elev +2: x=28..31, y=20..23）
  ctx.fillStyle = '#5f6978';
  ctx.fillRect(28.05 * cs, 20.05 * cs, 2.9 * cs, 2.9 * cs);
  ctx.strokeStyle = '#9aa6b8';
  ctx.lineWidth = cs * 0.065;
  ctx.strokeRect(28.05 * cs, 20.05 * cs, 2.9 * cs, 2.9 * cs);

  // 貨物ハッチ（x=33.2..35.4, y=20.6..22.4）
  ctx.fillStyle = '#2d333c';
  ctx.fillRect(33.2 * cs, 20.6 * cs, 2.2 * cs, 1.8 * cs);
  ctx.strokeStyle = '#8b6a4e';
  ctx.lineWidth = cs * 0.06;
  ctx.strokeRect(33.2 * cs, 20.6 * cs, 2.2 * cs, 1.8 * cs);

  ctx.restore();

  // 鉄船外郭
  traceSteamerPath(ctx, cs);
  ctx.strokeStyle = '#262c34';
  ctx.lineWidth = cs * 0.16;
  ctx.stroke();
  ctx.strokeStyle = '#8e735b';
  ctx.lineWidth = cs * 0.045;
  ctx.stroke();

  void grid;
  ctx.restore();
}

/* ============================================================================
 * 8. 船縁（ブルワーク・半遮蔽ライン）
 * ========================================================================== */
function drawRailings(ctx, grid, cs) {
  const rows = grid.length;
  const cols = grid[0].length;
  ctx.save();
  ctx.strokeStyle = 'rgba(235, 198, 134, 0.72)';
  ctx.lineWidth = Math.max(2, cs * 0.08);
  ctx.lineCap = 'round';

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const r = grid[y][x].railing;
      const px = x * cs;
      const py = y * cs;
      if (r.n) {
        ctx.beginPath();
        ctx.moveTo(px + cs * 0.08, py + cs * 0.06);
        ctx.lineTo(px + cs * 0.92, py + cs * 0.06);
        ctx.stroke();
      }
      if (r.s) {
        ctx.beginPath();
        ctx.moveTo(px + cs * 0.08, py + cs * 0.94);
        ctx.lineTo(px + cs * 0.92, py + cs * 0.94);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}

/* ============================================================================
 * 9. 戦術プロップ・遮蔽物
 * ========================================================================== */
function drawMapProps(ctx, cs, rng) {
  ctx.save();
  for (const p of MAP_PROPS) {
    const cx = (p.x + 0.5) * cs;
    const cy = (p.y + 0.5) * cs;

    switch (p.kind) {
      case 'monolith': {
        // 中央の星石モノリス（2マス占有：異界のオーラ＋黒曜石柱）
        const mx = (p.x + 0.5) * cs;
        const my = (p.y + 0.5) * cs;
        const aura = ctx.createRadialGradient(mx, my, cs * 0.2, mx, my, cs * 2.2);
        aura.addColorStop(0, 'rgba(132, 252, 240, 0.65)');
        aura.addColorStop(0.45, 'rgba(164, 98, 255, 0.30)');
        aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(mx, my, cs * 2.2, 0, Math.PI * 2);
        ctx.fill();

        // 長い影
        ctx.fillStyle = 'rgba(2, 4, 14, 0.72)';
        ctx.beginPath();
        ctx.ellipse(mx + cs * 0.35, my + cs * 0.32, cs * 0.65, cs * 1.05, 0.22, 0, Math.PI * 2);
        ctx.fill();

        // 黒曜石オベリスク本体（六角形カット）
        ctx.fillStyle = '#151828';
        ctx.beginPath();
        ctx.moveTo(mx, my - cs * 0.92);
        ctx.lineTo(mx + cs * 0.44, my - cs * 0.42);
        ctx.lineTo(mx + cs * 0.44, my + cs * 0.42);
        ctx.lineTo(mx, my + cs * 0.92);
        ctx.lineTo(mx - cs * 0.44, my + cs * 0.42);
        ctx.lineTo(mx - cs * 0.44, my - cs * 0.42);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = '#7bf5ea';
        ctx.lineWidth = Math.max(1.5, cs * 0.045);
        ctx.stroke();

        // モノリス頂上の発光ルーン核
        ctx.fillStyle = '#b4fff7';
        ctx.beginPath();
        ctx.arc(mx, my, cs * 0.16, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'menhir': {
        // 環状列石のメンヒル
        ctx.fillStyle = 'rgba(4, 6, 16, 0.65)';
        ctx.beginPath();
        ctx.ellipse(cx + cs * 0.18, cy + cs * 0.18, cs * 0.38, cs * 0.32, 0.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = p.cover === 2 ? '#23283c' : '#3a4158';
        ctx.beginPath();
        ctx.moveTo(cx - cs * 0.3, cy - cs * 0.24);
        ctx.lineTo(cx + cs * 0.15, cy - cs * 0.34);
        ctx.lineTo(cx + cs * 0.34, cy + cs * 0.1);
        ctx.lineTo(cx + cs * 0.06, cy + cs * 0.35);
        ctx.lineTo(cx - cs * 0.32, cy + cs * 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = p.cover === 2 ? '#7adce6' : '#8590ad';
        ctx.lineWidth = Math.max(1, cs * 0.032);
        ctx.stroke();
        break;
      }

      case 'mast_stump': {
        // 折れた主マスト切り株
        ctx.fillStyle = 'rgba(10, 6, 2, 0.6)';
        ctx.beginPath();
        ctx.arc(cx + cs * 0.1, cy + cs * 0.1, cs * 0.36, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#7a5230';
        ctx.beginPath();
        ctx.arc(cx, cy, cs * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#3a2210';
        ctx.lineWidth = cs * 0.06;
        ctx.stroke();

        // 年輪
        ctx.strokeStyle = '#a4794f';
        ctx.lineWidth = Math.max(1, cs * 0.025);
        ctx.beginPath();
        ctx.arc(cx, cy, cs * 0.19, 0, Math.PI * 2);
        ctx.stroke();
        break;
      }

      case 'helm': {
        // 帆船の舵輪
        ctx.strokeStyle = '#d4a668';
        ctx.lineWidth = Math.max(1.5, cs * 0.05);
        ctx.beginPath();
        ctx.arc(cx, cy, cs * 0.26, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx + Math.cos(a) * cs * 0.36, cy + Math.sin(a) * cs * 0.36);
          ctx.stroke();
        }
        break;
      }

      case 'cannon': {
        // 古砲台
        ctx.fillStyle = '#5c3c20';
        ctx.fillRect(cx - cs * 0.24, cy - cs * 0.22, cs * 0.48, cs * 0.44);
        ctx.fillStyle = '#252932';
        ctx.beginPath();
        ctx.roundRect(cx - cs * 0.12, cy - cs * 0.36, cs * 0.24, cs * 0.72, cs * 0.08);
        ctx.fill();
        ctx.strokeStyle = '#6f788a';
        ctx.lineWidth = Math.max(1, cs * 0.022);
        ctx.stroke();
        break;
      }

      case 'crates': {
        // 木箱・ドラム缶群
        ctx.fillStyle = '#7e5a36';
        ctx.fillRect(cx - cs * 0.34, cy - cs * 0.30, cs * 0.42, cs * 0.42);
        ctx.strokeStyle = '#3d2814';
        ctx.lineWidth = Math.max(1, cs * 0.03);
        ctx.strokeRect(cx - cs * 0.34, cy - cs * 0.30, cs * 0.42, cs * 0.42);

        ctx.fillStyle = '#926c42';
        ctx.fillRect(cx - cs * 0.04, cy - cs * 0.06, cs * 0.38, cs * 0.38);
        ctx.strokeRect(cx - cs * 0.04, cy - cs * 0.06, cs * 0.38, cs * 0.38);
        // 対角補強板
        ctx.beginPath();
        ctx.moveTo(cx - cs * 0.34, cy - cs * 0.30);
        ctx.lineTo(cx + cs * 0.08, cy + cs * 0.12);
        ctx.stroke();
        break;
      }

      case 'funnel': {
        // 蒸気鉄船の大煙突（完全遮蔽）
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.beginPath();
        ctx.arc(cx + cs * 0.14, cy + cs * 0.14, cs * 0.42, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#7e3b28';
        ctx.beginPath();
        ctx.arc(cx, cy, cs * 0.40, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#24262b';
        ctx.lineWidth = cs * 0.08;
        ctx.stroke();

        ctx.fillStyle = '#12141a';
        ctx.beginPath();
        ctx.arc(cx, cy, cs * 0.24, 0, Math.PI * 2);
        ctx.fill();
        break;
      }

      case 'engine':
      case 'bulkhead':
      case 'bridge_wall': {
        // 金属製完全遮蔽構造物
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.fillRect(cx - cs * 0.34 + cs * 0.1, cy - cs * 0.34 + cs * 0.1, cs * 0.68, cs * 0.68);
        ctx.fillStyle = '#313946';
        ctx.fillRect(cx - cs * 0.36, cy - cs * 0.36, cs * 0.72, cs * 0.72);
        ctx.strokeStyle = '#9db0c8';
        ctx.lineWidth = Math.max(1.5, cs * 0.045);
        ctx.strokeRect(cx - cs * 0.36, cy - cs * 0.36, cs * 0.72, cs * 0.72);
        break;
      }

      case 'radio_desk': {
        ctx.fillStyle = '#3d4c5a';
        ctx.fillRect(cx - cs * 0.32, cy - cs * 0.22, cs * 0.64, cs * 0.44);
        ctx.fillStyle = '#7af5b8';
        ctx.fillRect(cx - cs * 0.2, cy - cs * 0.1, cs * 0.18, cs * 0.12);
        ctx.fillStyle = '#f5c26b';
        ctx.fillRect(cx + cs * 0.06, cy - cs * 0.08, cs * 0.12, cs * 0.12);
        break;
      }

      case 'cargo_hatch': {
        ctx.strokeStyle = '#b48a5c';
        ctx.lineWidth = Math.max(1.5, cs * 0.05);
        ctx.strokeRect(cx - cs * 0.36, cy - cs * 0.36, cs * 0.72, cs * 0.72);
        break;
      }

      case 'boulder': {
        ctx.fillStyle = 'rgba(4, 6, 16, 0.55)';
        ctx.beginPath();
        ctx.arc(cx + cs * 0.12, cy + cs * 0.12, cs * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#3f485e';
        ctx.beginPath();
        ctx.arc(cx, cy, cs * 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#7e8eb0';
        ctx.lineWidth = Math.max(1, cs * 0.03);
        ctx.stroke();
        break;
      }
    }
  }
  void rng;
  ctx.restore();
}

/* ============================================================================
 * 10. 標高オーバーレイ（任意切替）
 * ========================================================================== */
function drawElevationOverlay(ctx, grid, cs) {
  const rows = grid.length;
  const cols = grid[0].length;
  ctx.save();
  ctx.font = `bold ${Math.round(cs * 0.26)}px system-ui, sans-serif`;
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const elev = grid[y][x].elevation;
      if (elev <= 0) continue;
      const tint = elev >= 3 ? 'rgba(244, 63, 94, 0.18)' : elev === 2 ? 'rgba(250, 204, 21, 0.16)' : 'rgba(56, 189, 248, 0.11)';
      ctx.fillStyle = tint;
      ctx.fillRect(x * cs, y * cs, cs, cs);

      ctx.fillStyle = elev >= 2 ? 'rgba(254, 240, 138, 0.85)' : 'rgba(186, 230, 253, 0.75)';
      ctx.fillText(`+${elev}`, (x + 0.92) * cs, (y + 0.94) * cs);
    }
  }
  ctx.restore();
}

/* ============================================================================
 * 11. 星雲の濃霧バンク（視界遮蔽エリア）
 * ========================================================================== */
function drawNebulaFog(ctx, cs, rng) {
  ctx.save();
  for (const fog of FOG_ZONES) {
    const cx = (fog.cx + 0.5) * cs;
    const cy = (fog.cy + 0.5) * cs;
    const rx = fog.rx * cs;
    const ry = fog.ry * cs;

    // 柔らかい多層ミストパフ（下の地形が読める透過度）
    const puffs = 14;
    for (let i = 0; i < puffs; i++) {
      const ang = (i / puffs) * Math.PI * 2 + rng() * 0.5;
      const dist = rng() * 0.65;
      const px = cx + Math.cos(ang) * rx * dist;
      const py = cy + Math.sin(ang) * ry * dist;
      const pr = cs * (1.2 + rng() * 1.45);

      const g = ctx.createRadialGradient(px, py, pr * 0.08, px, py, pr);
      g.addColorStop(0, i % 2 === 0 ? 'rgba(186, 224, 248, 0.24)' : 'rgba(204, 188, 248, 0.21)');
      g.addColorStop(0.6, 'rgba(154, 198, 232, 0.11)');
      g.addColorStop(1, 'rgba(154, 198, 232, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }

    // 視界遮蔽エリア境界の微かな破線（戦術的視認性）
    ctx.strokeStyle = 'rgba(202, 232, 255, 0.34)';
    ctx.lineWidth = Math.max(1.2, cs * 0.032);
    ctx.setLineDash([cs * 0.18, cs * 0.14]);
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.96, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
}

/* ============================================================================
 * 12. MOV 8 到達可能範囲オーバーレイ
 * ========================================================================== */
function drawReachableOverlay(ctx, reachable, hoveredCell, cs) {
  const { dist, parent, mov } = reachable;
  const rows = dist.length;
  const cols = dist[0].length;
  ctx.save();

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const d = dist[y][x];
      if (!Number.isFinite(d) || d === 0) continue;
      const halfMov = mov * 0.5;
      if (d <= halfMov) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.55)';
      } else {
        ctx.fillStyle = 'rgba(52, 211, 153, 0.22)';
        ctx.strokeStyle = 'rgba(110, 231, 183, 0.50)';
      }
      ctx.fillRect(x * cs + 2, y * cs + 2, cs - 4, cs - 4);
      ctx.lineWidth = Math.max(1, cs * 0.025);
      ctx.strokeRect(x * cs + 2, y * cs + 2, cs - 4, cs - 4);
    }
  }

  // ホバー先が到達可能なら最短経路ラインを描画
  if (hoveredCell && Number.isFinite(dist[hoveredCell.y]?.[hoveredCell.x])) {
    const path = [];
    let cur = { x: hoveredCell.x, y: hoveredCell.y };
    while (cur) {
      path.push(cur);
      cur = parent[cur.y][cur.x];
    }
    if (path.length >= 2) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = Math.max(2.5, cs * 0.08);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([cs * 0.2, cs * 0.12]);
      ctx.beginPath();
      for (let i = 0; i < path.length; i++) {
        const px = (path[i].x + 0.5) * cs;
        const py = (path[i].y + 0.5) * cs;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}

/* ============================================================================
 * 13. 正方形グリッド＆座標
 * ========================================================================== */
function drawSquareGrid(ctx, cols, rows, cs, showCoords) {
  const width = cols * cs;
  const height = rows * cs;
  ctx.save();

  // 通常グリッド線
  ctx.strokeStyle = 'rgba(180, 224, 245, 0.22)';
  ctx.lineWidth = Math.max(1, cs * 0.018);
  ctx.beginPath();
  for (let x = 0; x <= cols; x++) {
    const px = Math.round(x * cs) + 0.5;
    ctx.moveTo(px, 0);
    ctx.lineTo(px, height);
  }
  for (let y = 0; y <= rows; y++) {
    const py = Math.round(y * cs) + 0.5;
    ctx.moveTo(0, py);
    ctx.lineTo(width, py);
  }
  ctx.stroke();

  // 5マスごとの強調線（MOV 8 の距離感を一瞬で把握しやすく！）
  ctx.strokeStyle = 'rgba(186, 236, 255, 0.42)';
  ctx.lineWidth = Math.max(1.5, cs * 0.028);
  ctx.beginPath();
  for (let x = 5; x < cols; x += 5) {
    const px = Math.round(x * cs) + 0.5;
    ctx.moveTo(px, 0);
    ctx.lineTo(px, height);
  }
  for (let y = 5; y < rows; y += 5) {
    const py = Math.round(y * cs) + 0.5;
    ctx.moveTo(0, py);
    ctx.lineTo(width, py);
  }
  ctx.stroke();

  if (showCoords) {
    drawCoordinatesOnly(ctx, cols, rows, cs);
  }

  ctx.restore();
}

function drawCoordinatesOnly(ctx, cols, rows, cs) {
  ctx.save();
  const fontSize = Math.max(10, Math.round(cs * 0.25));
  ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  for (let x = 0; x < cols; x++) {
    const label = colToLabel(x);
    const cx = (x + 0.5) * cs;
    ctx.fillStyle = 'rgba(6, 12, 26, 0.65)';
    ctx.fillRect(cx - fontSize * 0.78, cs * 0.06, fontSize * 1.56, fontSize * 1.12);
    ctx.fillStyle = 'rgba(210, 238, 255, 0.88)';
    ctx.fillText(label, cx, cs * 0.11);
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  for (let y = 0; y < rows; y++) {
    const label = String(y + 1);
    const cy = (y + 0.5) * cs;
    ctx.fillStyle = 'rgba(6, 12, 26, 0.65)';
    ctx.fillRect(cs * 0.06, cy - fontSize * 0.58, fontSize * 1.45, fontSize * 1.16);
    ctx.fillStyle = 'rgba(210, 238, 255, 0.88)';
    ctx.fillText(label, cs * 0.16, cy);
  }
  ctx.restore();
}

/* ============================================================================
 * 14. GM/KP向けタクティカルオーバーレイ（エリア名・主要ルート距離・凡例）
 * ========================================================================== */
function drawGmTacticalOverlay(ctx, cs, showLegendBanner) {
  ctx.save();

  // MOV 8 基準の主要機動動線アロー（KP用戦術ガイド）
  const routes = [
    { from: [6.5, 24.0], to: [6.5, 16.0], label: '西ルート 8マス' },
    { from: [12.5, 11.0], to: [17.5, 8.0], label: '倒壊マスト 6マス' },
    { from: [24.8, 7.5], to: [28.5, 7.5], label: '鉄骨橋 4マス' },
    { from: [32.5, 12.0], to: [32.5, 19.0], label: '東連絡路 7マス' },
    { from: [26.8, 22.5], to: [20.5, 23.0], label: '南星礁 6マス' },
    { from: [15.5, 23.8], to: [9.5, 25.0], label: '南西筏 6マス' },
  ];

  ctx.strokeStyle = 'rgba(253, 224, 71, 0.68)';
  ctx.lineWidth = Math.max(2, cs * 0.055);
  ctx.setLineDash([cs * 0.22, cs * 0.14]);
  for (const r of routes) {
    ctx.beginPath();
    ctx.moveTo(r.from[0] * cs, r.from[1] * cs);
    ctx.lineTo(r.to[0] * cs, r.to[1] * cs);
    ctx.stroke();

    const mx = ((r.from[0] + r.to[0]) * 0.5) * cs;
    const my = ((r.from[1] + r.to[1]) * 0.5) * cs;
    drawPillBadge(ctx, mx, my, r.label, cs * 0.24, 'rgba(24, 18, 8, 0.85)', '#fde047');
  }
  ctx.setLineDash([]);

  // 各戦術エリアのラベルバッジ（モノリスや星渦中心を隠さないよう微調整）
  const labelOffsetY = {
    altar_island: -2.0,
    maelstrom: 2.1,
    entry_rafts: 1.5,
  };
  for (const z of ZONES) {
    const zx = (z.x + 0.5) * cs;
    const zy = (z.y + 0.5 + (labelOffsetY[z.id] ?? -0.35)) * cs;
    const text = `[${z.code}] ${z.name} (${z.elevLabel})`;
    drawPillBadge(ctx, zx, zy, text, cs * 0.28, 'rgba(9, 17, 36, 0.88)', '#e0f2fe', '#38bdf8');
  }

  // GM PNG出力用 下部タイトル＆凡例バー
  if (showLegendBanner) {
    const w = MAP_CONFIG.cols * cs;
    const h = MAP_CONFIG.rows * cs;
    const barH = cs * 1.45;
    ctx.fillStyle = 'rgba(5, 11, 24, 0.88)';
    ctx.fillRect(0, h - barH, w, barH);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
    ctx.lineWidth = Math.max(2, cs * 0.04);
    ctx.beginPath();
    ctx.moveTo(0, h - barH);
    ctx.lineTo(w, h - barH);
    ctx.stroke();

    ctx.fillStyle = '#f8fafc';
    ctx.font = `bold ${Math.round(cs * 0.42)}px "Noto Sans JP", system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      '天上サルガッソー海（40×30マス / 1マス=1.5m / 基準MOV 8）— 新クトゥルフ神話TRPG KP戦術マップ',
      cs * 0.6,
      h - barH * 0.65
    );

    ctx.fillStyle = '#94a3b8';
    ctx.font = `${Math.round(cs * 0.28)}px "Noto Sans JP", system-ui, sans-serif`;
    ctx.fillText(
      '■ 通常地形(コスト1): 甲板/岩礁/渡り板   ■ 困難地形(コスト2): 星藻密生帯/引き潮帯   ■ 通行不可(飛行可): 星海/星渦深淵   ■ 破線円: 星雲の濃霧(視界遮蔽)   ■ 黄色破線: MOV 8基準の主要動線',
      cs * 0.6,
      h - barH * 0.25
    );
  }

  ctx.restore();
}

function drawPillBadge(ctx, cx, cy, text, fontSize, bgColor, textColor, borderColor = null) {
  ctx.save();
  ctx.font = `700 ${Math.round(fontSize)}px "Noto Sans JP", system-ui, sans-serif`;
  const metrics = ctx.measureText(text);
  const padX = fontSize * 0.6;
  const padY = fontSize * 0.36;
  const bw = metrics.width + padX * 2;
  const bh = fontSize + padY * 2;

  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh, bh * 0.35);
  ctx.fill();

  if (borderColor) {
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = Math.max(1.2, fontSize * 0.08);
    ctx.stroke();
  }

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
}

/* ============================================================================
 * 15. キャラクター＆神話生物トークン
 * ========================================================================== */
function drawTokens(ctx, tokens, selectedTokenId, cs) {
  ctx.save();
  for (const t of tokens) {
    const cx = (t.x + 0.5) * cs;
    const cy = (t.y + 0.5) * cs;
    const r = cs * 0.40;
    const isSel = t.id === selectedTokenId;

    // 選択リング
    if (isSel) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = Math.max(2.5, cs * 0.08);
      ctx.beginPath();
      ctx.arc(cx, cy, r + cs * 0.1, 0, Math.PI * 2);
      ctx.stroke();
    }

    // ドロップシャドウ
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.arc(cx + cs * 0.06, cy + cs * 0.08, r, 0, Math.PI * 2);
    ctx.fill();

    // 本体円
    ctx.fillStyle = t.team === 'pc' ? '#0f172a' : '#2a0a18';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = t.color;
    ctx.lineWidth = Math.max(2.5, cs * 0.09);
    ctx.stroke();

    // 飛行マーク
    if (t.flying) {
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.7)';
      ctx.lineWidth = Math.max(1.2, cs * 0.035);
      ctx.setLineDash([cs * 0.1, cs * 0.08]);
      ctx.beginPath();
      ctx.arc(cx, cy, r + cs * 0.16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 短縮名ラベル
    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 ${Math.round(cs * 0.28)}px "Noto Sans JP", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.short, cx, cy);
  }
  ctx.restore();
}

/* ============================================================================
 * 16. 射線・距離計測ルーラー
 * ========================================================================== */
function drawRulerOverlay(ctx, ruler, cs) {
  const { x0, y0, x1, y1, los } = ruler;
  const sx = (x0 + 0.5) * cs;
  const sy = (y0 + 0.5) * cs;
  const ex = (x1 + 0.5) * cs;
  const ey = (y1 + 0.5) * cs;

  ctx.save();
  ctx.strokeStyle = los.blocked ? '#f43f5e' : los.obscured ? '#fbbf24' : '#38bdf8';
  ctx.lineWidth = Math.max(2.5, cs * 0.08);
  ctx.setLineDash([cs * 0.2, cs * 0.1]);
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.setLineDash([]);

  // 端点マーカー
  for (const [px, py] of [[sx, sy], [ex, ey]]) {
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(px, py, cs * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = Math.max(1.5, cs * 0.04);
    ctx.stroke();
  }

  // 中点ラベル
  const mx = (sx + ex) * 0.5;
  const my = (sy + ey) * 0.5 - cs * 0.45;
  const status = los.blocked ? '射線遮断' : los.obscured ? '霧越し(不利)' : '射線良好';
  const label = `${los.distCells.toFixed(1)}マス (${los.distMeters.toFixed(1)}m / ${Math.round(los.distYards)}yd) ・ ${status}`;
  drawPillBadge(ctx, mx, my, label, cs * 0.28, 'rgba(8, 15, 32, 0.92)', '#f8fafc', los.blocked ? '#f43f5e' : '#38bdf8');
  ctx.restore();
}

/* ============================================================================
 * 17. ホバーセルのハイライト
 * ========================================================================== */
function drawHoveredCell(ctx, cell, cs) {
  ctx.save();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
  ctx.lineWidth = Math.max(2, cs * 0.055);
  ctx.strokeRect(cell.x * cs + 1, cell.y * cs + 1, cs - 2, cs - 2);
  ctx.restore();
}

/* ============================================================================
 * 18. 星海コンパスローズ＆MOV 8 スケールバー（グリッド版／GM版）
 * ========================================================================== */
function drawCompassAndScale(ctx, cols, rows, cs) {
  ctx.save();

  // 右上（空いた星海領域 AN2〜AM4 付近）に上品な星海コンパスローズ
  const cx = (cols - 2.2) * cs;
  const cy = 2.6 * cs;
  const r = cs * 1.05;

  ctx.fillStyle = 'rgba(6, 13, 28, 0.56)';
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
  ctx.lineWidth = Math.max(1.2, cs * 0.025);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  // 四方位の星針
  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 - Math.PI / 2;
    const tipX = cx + Math.cos(ang) * r * 0.92;
    const tipY = cy + Math.sin(ang) * r * 0.92;
    const leftX = cx + Math.cos(ang + Math.PI / 2) * r * 0.16;
    const leftY = cy + Math.sin(ang + Math.PI / 2) * r * 0.16;
    const rightX = cx + Math.cos(ang - Math.PI / 2) * r * 0.16;
    const rightY = cy + Math.sin(ang - Math.PI / 2) * r * 0.16;

    ctx.fillStyle = i === 0 ? '#fde047' : 'rgba(186, 230, 253, 0.72)';
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(leftX, leftY);
    ctx.lineTo(cx, cy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = i === 0 ? '#ca8a04' : 'rgba(96, 165, 250, 0.45)';
    ctx.beginPath();
    ctx.moveTo(tipX, tipY);
    ctx.lineTo(rightX, rightY);
    ctx.lineTo(cx, cy);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = '#fde047';
  ctx.font = `700 ${Math.round(cs * 0.34)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', cx, cy - r * 1.05);

  // 左上（C2〜K3 空き星海）に MOV 8 ＝ 8マス（12m）スケールバー
  const sx = 2.0 * cs;
  const sy = 1.65 * cs;
  const barW = 8 * cs;
  const barH = cs * 0.24;

  ctx.fillStyle = 'rgba(6, 13, 28, 0.68)';
  ctx.beginPath();
  ctx.roundRect(sx - cs * 0.22, sy - cs * 0.46, barW + cs * 0.44, cs * 0.92, cs * 0.14);
  ctx.fill();

  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(226, 232, 240, 0.85)';
    ctx.fillRect(sx + i * cs, sy, cs, barH);
  }
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.lineWidth = Math.max(1, cs * 0.02);
  ctx.strokeRect(sx, sy, barW, barH);

  ctx.fillStyle = '#e0f2fe';
  ctx.font = `600 ${Math.round(cs * 0.24)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText('SCALE: 1 SQ = 1.5m (5ft)  |  MOV 8 = 8 SQ (12m / 13yd)', sx, sy - cs * 0.08);

  void rows;
  ctx.restore();
}

