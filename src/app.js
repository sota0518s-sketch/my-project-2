import {
  MAP_CONFIG,
  TERRAIN,
  ZONES,
  DEFAULT_TOKENS,
  buildBattleMapGrid,
  computeReachableCells,
  evaluateLineOfSight,
  cellToCoord,
} from './mapData.js';
import { renderBattleMap } from './renderer.js';

const grid = buildBattleMapGrid();

// アプリ状態
const state = {
  cellSize: 48, // インタラクティブ描画サイズ (1920x1440)
  mode: 'token', // 'token' | 'mov' | 'ruler'
  testMov: 8,
  testFly: false,
  showGrid: true,
  showCoords: true,
  showFog: true,
  showElevation: false,
  showGmOverlay: false,
  showTokens: true,
  tokens: DEFAULT_TOKENS.map((t) => ({ ...t })),
  selectedTokenId: 'pc1',
  movAnchor: null,
  reachable: null,
  hoveredCell: null,
  rulerStart: null,
  ruler: null,
  // ビューポート変換
  zoom: 0.72,
  panX: 20,
  panY: 20,
  isPanning: false,
  panStartX: 0,
  panStartY: 0,
};

const canvas = document.getElementById('mapCanvas');
const stage = document.getElementById('canvasStage');
const inspectorBox = document.getElementById('inspectorBox');
const losFloating = document.getElementById('losFloating');
const zoomLabel = document.getElementById('zoomLabel');
const modeHint = document.getElementById('modeHint');

// 初期選択トークンのMOV範囲を計算
function refreshReachable() {
  if (state.mode === 'token' && state.showTokens && state.selectedTokenId) {
    const tok = state.tokens.find((t) => t.id === state.selectedTokenId);
    if (tok) {
      const res = computeReachableCells(grid, tok.x, tok.y, tok.mov, Boolean(tok.flying));
      state.reachable = { ...res, startX: tok.x, startY: tok.y, mov: tok.mov };
      return;
    }
  } else if (state.mode === 'mov' && state.movAnchor) {
    const res = computeReachableCells(grid, state.movAnchor.x, state.movAnchor.y, state.testMov, state.testFly);
    state.reachable = { ...res, startX: state.movAnchor.x, startY: state.movAnchor.y, mov: state.testMov };
    return;
  }
  state.reachable = null;
}

function redraw() {
  renderBattleMap(canvas, grid, {
    cellSize: state.cellSize,
    showGrid: state.showGrid,
    showCoords: state.showCoords,
    showFog: state.showFog,
    showElevation: state.showElevation,
    showGmOverlay: state.showGmOverlay,
    showTokens: state.showTokens,
    tokens: state.tokens,
    selectedTokenId: state.selectedTokenId,
    reachable: state.reachable,
    hoveredCell: state.hoveredCell,
    ruler: state.ruler,
  });
}

function applyTransform() {
  canvas.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
  zoomLabel.textContent = `${Math.round(state.zoom * 100)}%`;
}

function fitToViewport() {
  const rect = stage.getBoundingClientRect();
  const mapW = MAP_CONFIG.cols * state.cellSize;
  const mapH = MAP_CONFIG.rows * state.cellSize;
  const pad = 28;
  const z = Math.min((rect.width - pad) / mapW, (rect.height - pad) / mapH);
  state.zoom = Math.max(0.25, Math.min(1.5, z));
  state.panX = (rect.width - mapW * state.zoom) * 0.5;
  state.panY = (rect.height - mapH * state.zoom) * 0.5;
  applyTransform();
}

function screenToCell(clientX, clientY) {
  const rect = stage.getBoundingClientRect();
  const mapX = (clientX - rect.left - state.panX) / state.zoom;
  const mapY = (clientY - rect.top - state.panY) / state.zoom;
  const cx = Math.floor(mapX / state.cellSize);
  const cy = Math.floor(mapY / state.cellSize);
  if (cx < 0 || cx >= MAP_CONFIG.cols || cy < 0 || cy >= MAP_CONFIG.rows) return null;
  return { x: cx, y: cy };
}

function updateInspector(cellPos) {
  if (!cellPos) return;
  const c = grid[cellPos.y][cellPos.x];
  const t = TERRAIN[c.terrain];
  const coord = cellToCoord(c.x, c.y);
  const tok = state.showTokens ? state.tokens.find((tk) => tk.x === c.x && tk.y === c.y) : null;

  const costBadge = Number.isFinite(t.moveCost)
    ? `<span class="meta-badge ${t.moveCost > 1 ? 'warn' : 'good'}">移動コスト: ${t.moveCost}</span>`
    : `<span class="meta-badge warn">歩行不可（飛行可）</span>`;

  const elevBadge = `<span class="meta-badge">標高: ${c.elevation >= 0 ? '+' + c.elevation : c.elevation}</span>`;
  const coverBadge =
    c.cover === 2
      ? `<span class="meta-badge good">完全遮蔽（射線遮断）</span>`
      : c.cover === 1
        ? `<span class="meta-badge good">半遮蔽（ペナルティ1）</span>`
        : '';
  const fogBadge = c.fog ? `<span class="meta-badge warn">星雲の濃霧（視界遮蔽）</span>` : '';
  const reachCost =
    state.reachable && Number.isFinite(state.reachable.dist[c.y]?.[c.x])
      ? `<span class="meta-badge good">移動必要コスト: ${state.reachable.dist[c.y][c.x].toFixed(1)}</span>`
      : '';

  inspectorBox.innerHTML = `
    <div>
      <span class="inspector-coord">${coord}</span>
      <strong>${t.name}</strong>
    </div>
    <div class="inspector-meta">
      ${costBadge}${elevBadge}${coverBadge}${fogBadge}${reachCost}
    </div>
    ${tok ? `<div style="color:#fde047;margin-bottom:4px;">● 配置中: ${tok.name} (MOV ${tok.mov}${tok.flying ? '・飛行' : ''})</div>` : ''}
    ${c.notes ? `<div style="color:#bae6fd;margin-bottom:4px;">📍 ${c.notes}</div>` : ''}
    <div class="inspector-rules">${t.rules}</div>
  `;
}

function updateLosPanel(ruler) {
  if (!ruler) {
    losFloating.classList.remove('visible');
    return;
  }
  const { x0, y0, x1, y1, los } = ruler;
  const from = cellToCoord(x0, y0);
  const to = cellToCoord(x1, y1);
  const statusHtml = los.blocked
    ? `<span style="color:#fda4af;">✖ 射線遮断：${los.blockedReason}</span>`
    : los.obscured
      ? `<span style="color:#fde047;">▲ 星霧による視界不良（霧通過 ${los.fogCells}マス：ペナルティダイス1目安）</span>`
      : `<span style="color:#6ee7b7;">✔ 射線クリア（障害なし）</span>`;

  losFloating.innerHTML = `
    <div><strong>射線計測：${from} → ${to}</strong></div>
    <div>距離：<strong>${los.distCells.toFixed(1)} マス</strong>（${los.distMeters.toFixed(1)} m / 約 ${Math.round(los.distYards)} ヤード）</div>
    <div style="margin-top:4px;">${statusHtml}</div>
    ${los.halfCovers > 0 ? `<div style="color:#cbd5e1;">途中の半遮蔽物：${los.halfCovers} 箇所</div>` : ''}
    <div style="margin-top:5px;color:#93c5fd;">
      CoC7版 射程帯目安：${los.bands.join(' ／ ') || '超長距離'}
    </div>
  `;
  losFloating.classList.add('visible');
}

// ゾーン一覧を構築
const zoneList = document.getElementById('zoneList');
for (const z of ZONES) {
  const div = document.createElement('div');
  div.className = 'zone-row';
  div.innerHTML = `
    <div class="z-head">[${z.code}] ${z.name} <span style="color:#38bdf8;font-weight:500;">(${z.elevLabel})</span></div>
    <div class="z-sub">${z.role}</div>
  `;
  div.addEventListener('click', () => {
    const rect = stage.getBoundingClientRect();
    state.zoom = Math.max(state.zoom, 0.95);
    state.panX = rect.width * 0.5 - (z.x + 0.5) * state.cellSize * state.zoom;
    state.panY = rect.height * 0.5 - (z.y + 0.5) * state.cellSize * state.zoom;
    applyTransform();
  });
  zoneList.appendChild(div);
}

// モード切替
const modeHints = {
  token: 'トークンをクリックするとMOV範囲を表示し、到達可能マスをクリックで移動できます。右ドラッグでパン、ホイールでズーム。',
  mov: '任意のマスをクリックすると、その地点から設定したMOV値で到達可能なマスを計算します（困難地形・標高差を考慮）。',
  ruler: '始点マスと終点マスをクリック（またはドラッグ）して、距離・CoC7版銃器射程・遮蔽／霧による射線判定を行います。',
};

document.querySelectorAll('[data-mode]').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('[data-mode]').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.mode = btn.dataset.mode;
    modeHint.textContent = modeHints[state.mode];
    if (state.mode !== 'ruler') {
      state.ruler = null;
      state.rulerStart = null;
      updateLosPanel(null);
    }
    refreshReachable();
    redraw();
  });
});

// MOVテストスライダー＆飛行チェック
const movRange = document.getElementById('movRange');
const movVal = document.getElementById('movVal');
movRange.addEventListener('input', () => {
  state.testMov = Number(movRange.value);
  movVal.textContent = String(state.testMov);
  refreshReachable();
  redraw();
});
document.getElementById('chkFly').addEventListener('change', (e) => {
  state.testFly = e.target.checked;
  refreshReachable();
  redraw();
});

// レイヤー切替
function bindToggle(id, prop) {
  document.getElementById(id).addEventListener('change', (e) => {
    state[prop] = e.target.checked;
    refreshReachable();
    redraw();
  });
}
bindToggle('chkGrid', 'showGrid');
bindToggle('chkCoords', 'showCoords');
bindToggle('chkFog', 'showFog');
bindToggle('chkElev', 'showElevation');
bindToggle('chkGm', 'showGmOverlay');
bindToggle('chkTokens', 'showTokens');

// マウス操作（パン・ズーム・クリック）
let spaceDown = false;
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') spaceDown = true;
});
window.addEventListener('keyup', (e) => {
  if (e.code === 'Space') spaceDown = false;
});

stage.addEventListener('contextmenu', (e) => e.preventDefault());

stage.addEventListener('mousedown', (e) => {
  if (e.button === 2 || e.button === 1 || spaceDown) {
    state.isPanning = true;
    state.panStartX = e.clientX - state.panX;
    state.panStartY = e.clientY - state.panY;
    stage.classList.add('panning');
    return;
  }

  const cell = screenToCell(e.clientX, e.clientY);
  if (!cell) return;

  if (state.mode === 'token') {
    const clickedToken = state.showTokens ? state.tokens.find((t) => t.x === cell.x && t.y === cell.y) : null;
    if (clickedToken) {
      state.selectedTokenId = clickedToken.id;
      refreshReachable();
      updateInspector(cell);
      redraw();
      return;
    }
    if (state.selectedTokenId && state.reachable && Number.isFinite(state.reachable.dist[cell.y][cell.x])) {
      const tok = state.tokens.find((t) => t.id === state.selectedTokenId);
      if (tok) {
        tok.x = cell.x;
        tok.y = cell.y;
        refreshReachable();
        updateInspector(cell);
        redraw();
      }
    }
  } else if (state.mode === 'mov') {
    state.movAnchor = cell;
    refreshReachable();
    updateInspector(cell);
    redraw();
  } else if (state.mode === 'ruler') {
    if (!state.rulerStart) {
      state.rulerStart = cell;
      state.ruler = {
        x0: cell.x,
        y0: cell.y,
        x1: cell.x,
        y1: cell.y,
        los: evaluateLineOfSight(grid, cell.x, cell.y, cell.x, cell.y),
      };
      updateLosPanel(state.ruler);
      redraw();
    } else {
      const los = evaluateLineOfSight(grid, state.rulerStart.x, state.rulerStart.y, cell.x, cell.y);
      state.ruler = { x0: state.rulerStart.x, y0: state.rulerStart.y, x1: cell.x, y1: cell.y, los };
      state.rulerStart = null;
      updateLosPanel(state.ruler);
      redraw();
    }
  }
});

window.addEventListener('mousemove', (e) => {
  if (state.isPanning) {
    state.panX = e.clientX - state.panStartX;
    state.panY = e.clientY - state.panStartY;
    applyTransform();
    return;
  }

  const cell = screenToCell(e.clientX, e.clientY);
  if (!cell) return;
  if (!state.hoveredCell || state.hoveredCell.x !== cell.x || state.hoveredCell.y !== cell.y) {
    state.hoveredCell = cell;
    updateInspector(cell);
    if (state.mode === 'ruler' && state.rulerStart) {
      const los = evaluateLineOfSight(grid, state.rulerStart.x, state.rulerStart.y, cell.x, cell.y);
      state.ruler = { x0: state.rulerStart.x, y0: state.rulerStart.y, x1: cell.x, y1: cell.y, los };
      updateLosPanel(state.ruler);
    }
    redraw();
  }
});

window.addEventListener('mouseup', () => {
  if (state.isPanning) {
    state.isPanning = false;
    stage.classList.remove('panning');
  }
});

stage.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    const rect = stage.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const prevZoom = state.zoom;
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    state.zoom = Math.max(0.25, Math.min(2.2, state.zoom * factor));
    state.panX = mx - ((mx - state.panX) / prevZoom) * state.zoom;
    state.panY = my - ((my - state.panY) / prevZoom) * state.zoom;
    applyTransform();
  },
  { passive: false }
);

// ズームボタン
document.getElementById('btnZoomIn').addEventListener('click', () => {
  state.zoom = Math.min(2.2, state.zoom * 1.18);
  applyTransform();
});
document.getElementById('btnZoomOut').addEventListener('click', () => {
  state.zoom = Math.max(0.25, state.zoom * 0.85);
  applyTransform();
});
document.getElementById('btnZoomFit').addEventListener('click', fitToViewport);

// 高解像度 PNG 書き出し (2560×1920px, 1マス=64px)
function exportHighResPng(filename, opts) {
  const off = document.createElement('canvas');
  renderBattleMap(off, grid, {
    cellSize: 64,
    showFog: true,
    showTokens: false,
    ...opts,
  });
  const a = document.createElement('a');
  a.download = filename;
  a.href = off.toDataURL('image/png');
  a.click();
}

document.getElementById('btnExportGrid').addEventListener('click', () => {
  exportHighResPng('celestial_sargasso_40x30_grid.png', {
    showGrid: true,
    showCoords: true,
    showElevation: false,
    showGmOverlay: false,
  });
});

document.getElementById('btnExportGridless').addEventListener('click', () => {
  exportHighResPng('celestial_sargasso_40x30_gridless.png', {
    showGrid: false,
    showCoords: false,
    showElevation: false,
    showGmOverlay: false,
  });
});

document.getElementById('btnExportGm').addEventListener('click', () => {
  exportHighResPng('celestial_sargasso_40x30_gm.png', {
    showGrid: true,
    showCoords: true,
    showElevation: true,
    showGmOverlay: true,
    showLegendBanner: true,
  });
});

// 初期化
refreshReachable();
redraw();
fitToViewport();
window.addEventListener('resize', fitToViewport);
