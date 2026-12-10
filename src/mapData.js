/**
 * 天上サルガッソー海（Celestial Sargasso Sea）
 * 新クトゥルフ神話TRPG（第7版）マス目戦闘マップ データ定義
 *
 * サイズ: 40 × 30 マス（正方形グリッド）
 * 縮尺: 1マス = 1.5m（約1.6ヤード / 5フィート） → 戦場全体 60m × 45m
 * 基準移動力: MOV 8（1ラウンドあたり通常8マス、困難地形は1マス=2移動コスト）
 */

export const MAP_CONFIG = {
  cols: 40,
  rows: 30,
  cellMeters: 1.5,
  defaultMov: 8,
  title: '天上サルガッソー海',
  subtitle: 'Celestial Sargasso Sea — 40×30 Tactical Battle Map (CoC 7e)',
};

export const TERRAIN = {
  VOID_SEA: {
    id: 'VOID_SEA',
    name: '星海（開けた虚空海）',
    shortName: '星海',
    moveCost: Infinity,
    walkable: false,
    flyable: true,
    cover: 0,
    hazard: '落下／漂流危険',
    color: '#0c1b33',
    rules: '徒歩通行不可。飛行生物・浮遊移動は通過可。跳躍(1〜2マス)または〈水泳〉で渡る場合は星の潮流に流される危険（失敗で1D4マス漂流、または正気度チェック0/1）。',
  },
  MAELSTROM_CORE: {
    id: 'MAELSTROM_CORE',
    name: 'アストラル星渦（中心深淵）',
    shortName: '星渦・深淵',
    moveCost: Infinity,
    walkable: false,
    flyable: true,
    cover: 0,
    hazard: '致命的落下・空間歪曲',
    color: '#1b0d36',
    rules: '通行不可の虚空渦。落下した者は異界の裂け目へ飲まれ毎ラウンド1D6ダメージ＋SAN(1/1D4)。飛行生物も上空通過時に〈操縦〉またはDEXロールが必要。',
  },
  MAELSTROM_RIM: {
    id: 'MAELSTROM_RIM',
    name: '星渦の引き潮帯',
    shortName: '引き潮帯',
    moveCost: 2,
    walkable: true,
    flyable: true,
    cover: 0,
    hazard: '吸引流（毎R引き寄せ）',
    color: '#22214a',
    rules: '困難地形（移動コスト2）。このマスでターンを終了した歩行キャラはSTR対抗（レギュラー）に失敗すると星渦の中心方向へ1マス引き寄せられる。',
  },
  KELP_MAT: {
    id: 'KELP_MAT',
    name: '天上ホンダワラ密生帯（星藻）',
    shortName: '星藻（困難）',
    moveCost: 2,
    walkable: true,
    flyable: true,
    cover: 0,
    hazard: '絡みつき危険',
    color: '#1e4d42',
    rules: '困難地形（1マス＝移動コスト2、MOV 8で4マス移動）。発光する星藻と流木が絡み合い足場となるが足を取られやすい。全力移動やファンブル時にDEXロール失敗で足が絡まり移動終了。伏せ姿勢なら隠密にボーナスダイス1。',
  },
  DECK: {
    id: 'DECK',
    name: '難破船・木造甲板',
    shortName: '木造甲板',
    moveCost: 1,
    walkable: true,
    flyable: true,
    cover: 0,
    hazard: null,
    color: '#6b4c33',
    rules: '通常地形（移動コスト1）。安定した木製足場。船縁（ブルワーク）隣接マスは外側からの射撃に対して半遮蔽（ペナルティダイス1）を得られる。',
  },
  METAL_DECK: {
    id: 'METAL_DECK',
    name: '鉄船・飛行船残骸甲板',
    shortName: '金属甲板',
    moveCost: 1,
    walkable: true,
    flyable: true,
    cover: 0,
    hazard: null,
    color: '#525b66',
    rules: '通常地形（移動コスト1）。傾いた鉄板やジュラルミン骨格。足音が響くため〈隠密〉にペナルティダイス1（KP任意）。遮蔽物となる構造物が多い。',
  },
  BRIDGE: {
    id: 'BRIDGE',
    name: '渡り板・倒壊マスト・鉄骨橋',
    shortName: '狭橋',
    moveCost: 1,
    walkable: true,
    flyable: true,
    cover: 0,
    hazard: '狭所（被弾時転落注意）',
    color: '#8a6642',
    rules: '通常地形（移動コスト1）だが足場が狭い。このマスでノックバックや重傷を受けた場合、DEXロール失敗で隣接する星海／星藻へ落下する危険あり。',
  },
  BASALT: {
    id: 'BASALT',
    name: '星石の浮遊岩礁・祭壇石床',
    shortName: '星石岩礁',
    moveCost: 1,
    walkable: true,
    flyable: true,
    cover: 0,
    hazard: null,
    color: '#3f4556',
    rules: '通常地形（移動コスト1）。非ユークリッド幾何学の紋様が刻まれた古代玄武岩。中央祭壇付近では神話的共鳴により呪文詠唱のMP消費軽減やSANチェック発生などのKPギミックを配置可能。',
  },
  RAFT: {
    id: 'RAFT',
    name: '漂流筏・連絡艇・浮遊桟橋',
    shortName: '浮遊桟橋',
    moveCost: 1,
    walkable: true,
    flyable: true,
    cover: 0,
    hazard: null,
    color: '#7a5a3a',
    rules: '通常地形（移動コスト1）。探索者の初期展開エリアや連絡ルートとなる浮遊木造構造。',
  },
  OBSTACLE_FULL: {
    id: 'OBSTACLE_FULL',
    name: '完全遮蔽物（モノリス・煙突・巨岩）',
    shortName: '完全遮蔽',
    moveCost: Infinity,
    walkable: false,
    flyable: true,
    cover: 2,
    hazard: null,
    color: '#252936',
    rules: '通行不可・射線完全遮断（LoSブロック）。隣接して身を隠すことで遠距離攻撃を完全に防げる（完全遮蔽）。',
  },
};

/**
 * ランドマーク・戦術エリア定義
 */
export const ZONES = [
  {
    id: 'entry_rafts',
    code: 'A',
    name: '漂着桟橋・連絡艇シリウス号',
    enName: 'Sirius Launch & Drift Pier',
    x: 6.5,
    y: 25.5,
    elevLabel: '標高 0〜+1',
    role: '探索者 初期展開エリア（南西）',
    summary: '探索者たちが天上サルガッソー海へ漂着する起点。北へ渡り板（8マス以内）で帆船アルカディア号へ、東へ漂流岩礁伝いに南ルートへ展開可能。',
  },
  {
    id: 'galleon',
    code: 'B',
    name: '星海帆船アルカディア号',
    enName: 'Galleon Wreck "Arcadia"',
    x: 9.5,
    y: 13.5,
    elevLabel: '標高 +1〜+2',
    role: '西側要塞・狙撃＆遮蔽拠点',
    summary: '17世紀型の大型木造帆船。船尾楼(+2)から戦場西半分の大部分を見渡せる。北東の倒壊マストと東の船首斜檣から祭壇島へ1ターンで強襲可能。',
  },
  {
    id: 'altar_island',
    code: 'C',
    name: '星石の祭壇島（環状列石）',
    enName: 'Non-Euclidean Monolith Island',
    x: 21.0,
    y: 6.5,
    elevLabel: '標高 +1〜+2',
    role: '北部決戦場・儀式の中枢',
    summary: '発光する星石モノリスと6本のメンヒル（完全遮蔽柱）が並ぶ古代岩礁。西・東・南の3方向から進入でき、ボス戦や儀式阻止のクライマックスに最適。',
  },
  {
    id: 'airship',
    code: 'D',
    name: '墜落飛行船 L-74号残骸',
    enName: 'Crashed Zeppelin L-74',
    x: 32.5,
    y: 8.5,
    elevLabel: '標高 +1〜+2',
    role: '北東高所・奇襲＆無線残骸',
    summary: '1920年代の硬式飛行船の残骸。露出したジュラルミン骨格と裂けた外皮が複雑な遮蔽と死角を作る。西の鉄骨橋で祭壇島へ直結。',
  },
  {
    id: 'steamer',
    code: 'E',
    name: '半沈蒸気鉄船インスマス・スター号',
    enName: 'Sunken Tramp Steamer',
    x: 31.0,
    y: 21.5,
    elevLabel: '標高 +1〜+2',
    role: '南東近接戦区・側面展開拠点',
    summary: '傾いた蒸気貨物船。艦橋(+2)、錆びた煙突(完全遮蔽)、貨物ハッチが密集し、ショットガンや拳銃の近〜中距離銃撃戦に最適な地形。',
  },
  {
    id: 'maelstrom',
    code: 'F',
    name: '虚空の星渦（アストラル・メイルストロム）',
    enName: 'Astral Maelstrom',
    x: 20.5,
    y: 16.5,
    elevLabel: '標高 -∞（深淵）',
    role: '中央危険地帯・戦場分断ギミック',
    summary: '戦場中央に口を開く星雲の渦。外縁は引き潮の困難地形。南北を囲む浮遊岩礁と星藻帯を巡るスリリングな攻防が生まれる。',
  },
  {
    id: 'southern_shoals',
    code: 'G',
    name: '南星礁と漂流貨物群',
    enName: 'Southern Drift Shoals',
    x: 19.0,
    y: 23.5,
    elevLabel: '標高 0〜+1',
    role: '南部迂回ルート・遮蔽ステップ',
    summary: '南西の連絡艇と南東の蒸気船を結ぶ浮遊岩礁と木箱群。各足場が5〜7マス間隔で並び、MOV 8での機動戦と遮蔽移動が機能する。',
  },
  {
    id: 'mist_banks',
    code: 'H',
    name: '星雲の濃霧バンク（3箇所）',
    enName: 'Nebula Fog Banks',
    x: 25.5,
    y: 14.0,
    elevLabel: '視界遮蔽エリア',
    role: '射線遮断・神話生物の潜伏帯',
    summary: '発光する星霧が滞留する領域（北西・中東・南西の3箇所）。霧越し3マス以上の射撃は不可またはペナルティダイス。神話生物の奇襲ルートとなる。',
  },
];

/**
 * 濃霧（星雲ミスト）領域定義（グリッド座標系の楕円クラスタ）
 */
export const FOG_ZONES = [
  { id: 'fog_nw', name: '北西の星霧', cx: 6.0, cy: 5.5, rx: 4.5, ry: 3.0 },
  { id: 'fog_ce', name: '中東の星霧', cx: 25.5, cy: 14.0, rx: 3.4, ry: 2.6 },
  { id: 'fog_sw', name: '南の星霧', cx: 14.2, cy: 26.8, rx: 3.6, ry: 2.2 },
];

/**
 * 構造物・カバー（遮蔽物・装飾プロップ）定義
 * type: 'cover_half' (半遮蔽, 通行可/隣接遮蔽) | 'cover_full' (完全遮蔽, 通行不可) | 'prop' (演出)
 */
export const MAP_PROPS = [
  // 祭壇島のモノリス＆環状列石（メンヒル）
  { id: 'monolith', kind: 'monolith', x: 21, y: 6.5, w: 1.4, h: 1.8, cover: 2, label: '星石モノリス（完全遮蔽／SAN源）' },
  { id: 'menhir_1', kind: 'menhir', x: 18, y: 5, cover: 2, label: '古代メンヒル（完全遮蔽）' },
  { id: 'menhir_2', kind: 'menhir', x: 24, y: 5, cover: 2, label: '古代メンヒル（完全遮蔽）' },
  { id: 'menhir_3', kind: 'menhir', x: 18, y: 8, cover: 2, label: '古代メンヒル（完全遮蔽）' },
  { id: 'menhir_4', kind: 'menhir', x: 24, y: 8, cover: 2, label: '古代メンヒル（完全遮蔽）' },
  { id: 'menhir_5', kind: 'menhir', x: 21, y: 3, cover: 2, label: '北のメンヒル（完全遮蔽）' },
  { id: 'menhir_6', kind: 'menhir', x: 21, y: 10, cover: 1, label: '倒壊メンヒル（半遮蔽）' },

  // 帆船アルカディア号の遮蔽・設備
  { id: 'galleon_mast_main', kind: 'mast_stump', x: 9, y: 13, cover: 2, label: '折れた主マスト（完全遮蔽）' },
  { id: 'galleon_helm', kind: 'helm', x: 5, y: 13, cover: 1, label: '舵輪と羅針盤（半遮蔽）' },
  { id: 'galleon_cannon_n1', kind: 'cannon', x: 8, y: 11, cover: 1, label: '古砲台（半遮蔽）' },
  { id: 'galleon_cannon_n2', kind: 'cannon', x: 11, y: 11, cover: 1, label: '古砲台（半遮蔽）' },
  { id: 'galleon_cannon_s1', kind: 'cannon', x: 8, y: 15, cover: 1, label: '古砲台（半遮蔽）' },
  { id: 'galleon_cannon_s2', kind: 'cannon', x: 11, y: 15, cover: 1, label: '古砲台（半遮蔽）' },
  { id: 'galleon_crates', kind: 'crates', x: 13, y: 14, cover: 1, label: '積荷木箱（半遮蔽）' },

  // 墜落飛行船 L-74号
  { id: 'zepp_engine_1', kind: 'engine', x: 31, y: 7, cover: 2, label: '墜落エンジンナセル（完全遮蔽）' },
  { id: 'zepp_radio', kind: 'radio_desk', x: 32, y: 9, cover: 1, label: '破損した無線室コンソール（半遮蔽）' },
  { id: 'zepp_bulkhead', kind: 'bulkhead', x: 35, y: 8, cover: 2, label: 'ジュラルミン隔壁（完全遮蔽）' },

  // 蒸気鉄船インスマス・スター号
  { id: 'steamer_funnel', kind: 'funnel', x: 31, y: 20, cover: 2, label: '錆びた大煙突（完全遮蔽）' },
  { id: 'steamer_bridge', kind: 'bridge_wall', x: 28, y: 20, cover: 2, label: '操舵室鋼壁（完全遮蔽）' },
  { id: 'steamer_hatch', kind: 'cargo_hatch', x: 34, y: 21, cover: 1, label: '貨物ハッチ縁（半遮蔽）' },
  { id: 'steamer_crates', kind: 'crates', x: 33, y: 23, cover: 1, label: '鉄製ドラム缶群（半遮蔽）' },

  // 南部星礁＆初期展開エリアの遮蔽物
  { id: 'south_crates_1', kind: 'crates', x: 17, y: 23, cover: 1, label: '漂着木箱（半遮蔽）' },
  { id: 'south_rock_1', kind: 'boulder', x: 21, y: 23, cover: 2, label: '星石の岩柱（完全遮蔽）' },
  { id: 'entry_crates', kind: 'crates', x: 8, y: 24, cover: 1, label: '補給箱と係留柱（半遮蔽）' },
  { id: 'north_shoal_rock', kind: 'boulder', x: 16, y: 12, cover: 1, label: '浮遊星岩（半遮蔽）' },
  { id: 'east_shoal_rock', kind: 'boulder', x: 26, y: 17, cover: 1, label: '漂流船殻片（半遮蔽）' },
];

/**
 * 初期配置サンプル用トークン（オン／オフ切替可）
 */
export const DEFAULT_TOKENS = [
  { id: 'pc1', name: '探索者A（探偵）', short: 'PC1', x: 5, y: 25, mov: 8, team: 'pc', hp: 12, color: '#38bdf8' },
  { id: 'pc2', name: '探索者B（医師）', short: 'PC2', x: 6, y: 26, mov: 8, team: 'pc', hp: 11, color: '#22d3ee' },
  { id: 'pc3', name: '探索者C（教授）', short: 'PC3', x: 7, y: 25, mov: 7, team: 'pc', hp: 10, color: '#60a5fa' },
  { id: 'pc4', name: '探索者D（軍人）', short: 'PC4', x: 8, y: 25, mov: 9, team: 'pc', hp: 14, color: '#818cf8' },
  { id: 'npc1', name: '星海カルト司祭', short: '司祭', x: 21, y: 5, mov: 8, team: 'enemy', hp: 13, color: '#f43f5e' },
  { id: 'npc2', name: 'ビヤーキー（飛行）', short: 'ビヤ', x: 31, y: 8, mov: 10, team: 'enemy', hp: 18, flying: true, color: '#e879f9' },
  { id: 'npc3', name: '深きもの混血', short: '深1', x: 11, y: 13, mov: 8, team: 'enemy', hp: 14, color: '#fb923c' },
  { id: 'npc4', name: '深きもの混血', short: '深2', x: 30, y: 21, mov: 8, team: 'enemy', hp: 14, color: '#fb923c' },
];

/**
 * 列インデックス (0..39) を A..Z, AA..AN に変換
 */
export function colToLabel(col) {
  if (col < 26) return String.fromCharCode(65 + col);
  return 'A' + String.fromCharCode(65 + (col - 26));
}

export function cellToCoord(x, y) {
  return `${colToLabel(x)}${y + 1}`;
}

/**
 * 決定論的PRNG（描画とマップ生成の完全な再現性確保）
 */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 40×30 グリッドのセル配列を構築する
 * 各セル: { x, y, terrain, elevation, cover, fog, structure, label, notes }
 */
export function buildBattleMapGrid() {
  const { cols, rows } = MAP_CONFIG;
  const grid = [];

  for (let y = 0; y < rows; y++) {
    const row = [];
    for (let x = 0; x < cols; x++) {
      row.push({
        x,
        y,
        terrain: 'VOID_SEA',
        elevation: 0,
        cover: 0, // 0=なし, 1=半遮蔽(ペナルティダイス1), 2=完全遮蔽
        fog: false,
        structure: null, // 'galleon' | 'altar' | 'airship' | 'steamer' | 'launch' | 'pier' | 'bridge' | 'shoal'
        railing: { n: false, s: false, e: false, w: false },
        notes: '',
      });
    }
    grid.push(row);
  }

  const inBounds = (x, y) => x >= 0 && x < cols && y >= 0 && y < rows;
  const setCell = (x, y, patch) => {
    if (!inBounds(x, y)) return;
    Object.assign(grid[y][x], patch);
  };

  const fillRect = (x0, y0, x1, y1, patch) => {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        setCell(x, y, patch);
      }
    }
  };

  const fillEllipse = (cx, cy, rx, ry, patch, predicate = null) => {
    for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry + 1); y++) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x++) {
        if (!inBounds(x, y)) continue;
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) {
          if (!predicate || predicate(grid[y][x], x, y)) {
            setCell(x, y, patch);
          }
        }
      }
    }
  };

  // =========================================================================
  // 1. 天上ホンダワラ（星藻）の密生帯 — 困難地形として戦場全体を緩やかに接続
  // =========================================================================
  const kelpClusters = [
    // 西〜北西の藻原
    { cx: 10.5, cy: 19.5, rx: 5.5, ry: 3.5 },
    { cx: 6.5, cy: 8.5, rx: 4.2, ry: 3.0 },
    { cx: 14.5, cy: 8.0, rx: 4.5, ry: 3.0 },
    // 中央北〜北東の藻原
    { cx: 26.5, cy: 9.5, rx: 4.8, ry: 3.5 },
    { cx: 29.0, cy: 14.8, rx: 5.2, ry: 3.6 },
    // 南〜南東の藻原
    { cx: 14.0, cy: 23.8, rx: 5.8, ry: 3.2 },
    { cx: 24.5, cy: 23.0, rx: 5.5, ry: 3.4 },
    { cx: 35.5, cy: 15.5, rx: 3.2, ry: 4.2 },
    // 星渦周囲の星藻リング（後で星渦本体を上書き）
    { cx: 20.5, cy: 16.5, rx: 7.2, ry: 5.4 },
    // 端の装飾的な浮遊藻
    { cx: 3.5, cy: 21.5, rx: 3.2, ry: 3.0 },
    { cx: 21.0, cy: 27.5, rx: 4.5, ry: 2.0 },
    { cx: 36.5, cy: 26.5, rx: 3.0, ry: 2.2 },
  ];

  const rand = mulberry32(19280707);
  for (const k of kelpClusters) {
    for (let y = Math.floor(k.cy - k.ry - 1); y <= Math.ceil(k.cy + k.ry + 1); y++) {
      for (let x = Math.floor(k.cx - k.rx - 1); x <= Math.ceil(k.cx + k.rx + 1); x++) {
        if (!inBounds(x, y)) continue;
        const dx = (x - k.cx) / k.rx;
        const dy = (y - k.cy) / k.ry;
        const dist = dx * dx + dy * dy;
        const jitter = (Math.sin(x * 1.7 + y * 2.3) * 0.14) + (Math.cos(x * 0.9 - y * 1.4) * 0.1);
        if (dist + jitter <= 1.0) {
          setCell(x, y, { terrain: 'KELP_MAT', elevation: 0, structure: 'kelp' });
        }
      }
    }
  }

  // 星海（開けた虚空）の抜け感を作るため一部を明示的にクリア（戦術的ギャップ・飛行ルート確保）
  fillEllipse(15.0, 17.5, 2.2, 2.0, { terrain: 'VOID_SEA', structure: null });
  fillEllipse(26.5, 19.2, 1.8, 1.8, { terrain: 'VOID_SEA', structure: null });
  fillEllipse(13.0, 4.0, 3.0, 2.2, { terrain: 'VOID_SEA', structure: null });

  // =========================================================================
  // 2. 中央：虚空の星渦『アストラル・メイルストロム』
  // =========================================================================
  fillEllipse(20.5, 16.5, 4.2, 3.4, {
    terrain: 'MAELSTROM_RIM',
    elevation: 0,
    structure: 'maelstrom_rim',
    notes: '星渦の引き潮帯：ターン終了時STRロール失敗で中心へ1マス吸引',
  });
  fillEllipse(20.5, 16.5, 2.2, 1.8, {
    terrain: 'MAELSTROM_CORE',
    elevation: -2,
    structure: 'maelstrom_core',
    notes: '星渦の深淵：落下危険（毎R 1D6ダメージ＋SAN 1/1D4）',
  });

  // =========================================================================
  // 3. 南西：漂着桟橋・連絡艇シリウス号（探索者初期展開エリア）
  // =========================================================================
  // 浮遊桟橋プラットフォーム
  fillRect(3, 24, 9, 27, { terrain: 'RAFT', elevation: 0, structure: 'pier', notes: '漂着桟橋（初期展開エリア）' });
  // 連絡艇シリウス号の船体（やや張り出した小艇）
  fillRect(4, 24, 8, 26, { terrain: 'DECK', elevation: 1, structure: 'launch', notes: '連絡艇シリウス号（標高+1）' });
  setCell(3, 25, { terrain: 'DECK', elevation: 1, structure: 'launch', notes: '連絡艇シリウス号 船首' });
  setCell(9, 25, { terrain: 'DECK', elevation: 0, structure: 'pier', notes: '桟橋タラップ（昇降点）' });
  // 桟橋から北（帆船アルカディア号方面）への浮遊渡り板ルート
  for (let y = 17; y <= 23; y++) {
    setCell(6, y, { terrain: 'BRIDGE', elevation: 0, structure: 'bridge', notes: '浮遊渡り板（西ルート）' });
    if (y >= 20) {
      setCell(7, y, { terrain: 'RAFT', elevation: 0, structure: 'pier', notes: '流木筏' });
    }
  }
  // 桟橋から東（南部星礁ルート）への飛び石筏
  fillRect(10, 24, 12, 25, { terrain: 'RAFT', elevation: 0, structure: 'pier', notes: '漂流筏群' });
  setCell(13, 24, { terrain: 'BRIDGE', elevation: 0, structure: 'bridge', notes: '渡り板' });
  setCell(14, 24, { terrain: 'BRIDGE', elevation: 0, structure: 'bridge', notes: '渡り板' });

  // =========================================================================
  // 4. 西〜中央西：星海帆船アルカディア号（大型木造帆船 12×6 + 船首斜檣）
  // =========================================================================
  // 主甲板 (x=6..13, y=11..15)
  fillRect(6, 11, 13, 15, { terrain: 'DECK', elevation: 1, structure: 'galleon', notes: 'アルカディア号 主甲板（標高+1）' });
  // 船尾楼 (Quarterdeck, x=3..5, y=11..15, Elev +2)
  fillRect(3, 11, 5, 15, { terrain: 'DECK', elevation: 2, structure: 'galleon', notes: 'アルカディア号 船尾楼（標高+2・高所優位）' });
  // 船尾の丸み
  setCell(3, 11, { terrain: 'VOID_SEA', elevation: 0, structure: null });
  setCell(3, 15, { terrain: 'VOID_SEA', elevation: 0, structure: null });
  // 船首楼 (Forecastle, x=13..15, y=12..14, Elev +2)
  fillRect(13, 12, 15, 14, { terrain: 'DECK', elevation: 2, structure: 'galleon', notes: 'アルカディア号 船首楼（標高+2）' });
  setCell(15, 13, { terrain: 'DECK', elevation: 2, structure: 'galleon', notes: 'アルカディア号 船首尖端' });
  setCell(15, 12, { terrain: 'KELP_MAT', elevation: 0, structure: 'kelp', notes: '' });
  setCell(15, 14, { terrain: 'KELP_MAT', elevation: 0, structure: 'kelp', notes: '' });

  // 船縁（ブルワーク：半遮蔽）のマーキング
  for (let x = 4; x <= 13; x++) {
    grid[11][x].railing.n = true;
    grid[11][x].cover = Math.max(grid[11][x].cover, 1);
    grid[15][x].railing.s = true;
    grid[15][x].cover = Math.max(grid[15][x].cover, 1);
  }
  // 乗り降りタラップ箇所は船縁を開ける
  grid[15][6].railing.s = false;
  grid[15][7].railing.s = false;
  grid[11][12].railing.n = false;

  // 船首斜檣（バウスプリット）→ 中央北の浮遊星礁へ
  setCell(16, 13, { terrain: 'BRIDGE', elevation: 1, structure: 'bridge', notes: '船首斜檣（狭橋・中央星礁へ）' });
  setCell(17, 13, { terrain: 'BRIDGE', elevation: 1, structure: 'bridge', notes: '船首斜檣先端' });

  // 倒壊マスト橋（帆船北縁 x=12,y=11 → 祭壇島南西 x=17,y=8）
  const fallenMastCells = [
    [12, 10], [13, 10], [14, 9], [15, 9], [16, 8],
  ];
  for (const [mx, my] of fallenMastCells) {
    setCell(mx, my, { terrain: 'BRIDGE', elevation: 1, structure: 'bridge', notes: '倒壊マスト橋（帆船⇔祭壇島）' });
  }

  // 南側タラップ（帆船→南西桟橋渡り板）
  setCell(6, 16, { terrain: 'BRIDGE', elevation: 1, structure: 'bridge', notes: '帆船タラップ' });

  // =========================================================================
  // 5. 北中央：星石の祭壇島（非ユークリッド環状列石）
  // =========================================================================
  // 外周玄武岩棚 (Elev +1)
  fillEllipse(21, 6.5, 4.4, 3.8, {
    terrain: 'BASALT',
    elevation: 1,
    structure: 'altar',
    notes: '星石の祭壇島 外周岩棚（標高+1）',
  });
  // 内周儀式壇 (Elev +2)
  fillEllipse(21, 6.5, 2.4, 2.0, {
    terrain: 'BASALT',
    elevation: 2,
    structure: 'altar',
    notes: '星石の儀式壇（標高+2・神話的共鳴帯）',
  });
  // 祭壇南への階段岩礁（星渦の北側を回廊のように囲む中央岩礁帯）
  fillRect(18, 11, 23, 12, { terrain: 'BASALT', elevation: 1, structure: 'shoal', notes: '中央北の浮遊星礁（星渦北回廊）' });
  setCell(17, 12, { terrain: 'BASALT', elevation: 1, structure: 'shoal', notes: '浮遊星礁（西接続）' });
  setCell(24, 12, { terrain: 'BASALT', elevation: 1, structure: 'shoal', notes: '浮遊星礁（東接続）' });
  setCell(20, 10, { terrain: 'BASALT', elevation: 1, structure: 'altar', notes: '祭壇南石段' });
  setCell(21, 10, { terrain: 'BASALT', elevation: 1, structure: 'altar', notes: '祭壇南石段' });
  setCell(22, 10, { terrain: 'BASALT', elevation: 1, structure: 'altar', notes: '祭壇南石段' });

  // =========================================================================
  // 6. 北東：墜落飛行船 L-74号残骸（1920年代硬式ツェッペリン）
  // =========================================================================
  // 主船殻骨格エリア (x=29..37, y=6..11)
  fillRect(29, 6, 36, 10, {
    terrain: 'METAL_DECK',
    elevation: 1,
    structure: 'airship',
    notes: '飛行船L-74号 骨格キャットウォーク（標高+1）',
  });
  // 船首＆尾翼のテーパー
  setCell(28, 7, { terrain: 'METAL_DECK', elevation: 1, structure: 'airship', notes: '飛行船船首フレーム' });
  setCell(28, 8, { terrain: 'METAL_DECK', elevation: 1, structure: 'airship', notes: '飛行船船首フレーム' });
  setCell(28, 9, { terrain: 'METAL_DECK', elevation: 1, structure: 'airship', notes: '飛行船船首フレーム' });
  setCell(29, 6, { terrain: 'KELP_MAT', elevation: 0, structure: 'kelp', notes: '' });
  setCell(29, 10, { terrain: 'KELP_MAT', elevation: 0, structure: 'kelp', notes: '' });
  // 尾部高所デッキ (Elev +2)
  fillRect(35, 7, 37, 9, {
    terrain: 'METAL_DECK',
    elevation: 2,
    structure: 'airship',
    notes: '飛行船L-74号 尾翼高所（標高+2・見張り狙撃点）',
  });
  // ゴンドラ司令室 (x=31..34, y=9..11, Elev +1)
  fillRect(31, 9, 34, 11, {
    terrain: 'METAL_DECK',
    elevation: 1,
    structure: 'airship',
    notes: '飛行船ゴンドラ（破損無線機・窓枠半遮蔽）',
  });
  grid[11][31].railing.s = true;
  grid[11][32].railing.s = true;
  grid[11][33].railing.s = true;
  grid[11][34].railing.s = true;

  // 飛行船⇔祭壇島を結ぶ鉄骨ガーダー橋 (x=25..27, y=7..8)
  for (let x = 25; x <= 27; x++) {
    setCell(x, 7, { terrain: 'BRIDGE', elevation: 1, structure: 'bridge', notes: '折れたジュラルミン鉄骨橋（祭壇島⇔飛行船）' });
  }
  setCell(26, 8, { terrain: 'BRIDGE', elevation: 1, structure: 'bridge', notes: '鉄骨足場' });

  // 飛行船⇔蒸気鉄船を結ぶ東側金属ギャングウェイ＆漂流パネル (x=32, y=12..17)
  for (let y = 12; y <= 17; y++) {
    setCell(32, y, { terrain: 'BRIDGE', elevation: 0, structure: 'bridge', notes: '外板パネル渡り道（飛行船⇔蒸気船）' });
    if (y === 14 || y === 15) {
      setCell(33, y, { terrain: 'RAFT', elevation: 0, structure: 'shoal', notes: '漂流した飛行船外皮筏' });
    }
  }

  // =========================================================================
  // 7. 南東：半沈蒸気鉄船インスマス・スター号
  // =========================================================================
  // 主鉄甲板 (x=27..36, y=19..24)
  fillRect(27, 19, 36, 23, {
    terrain: 'METAL_DECK',
    elevation: 1,
    structure: 'steamer',
    notes: '蒸気鉄船インスマス・スター号 甲板（標高+1）',
  });
  // 船首形状（東向き）
  setCell(37, 21, { terrain: 'METAL_DECK', elevation: 1, structure: 'steamer', notes: '蒸気船 船首' });
  setCell(36, 19, { terrain: 'KELP_MAT', elevation: 0, structure: 'kelp', notes: '' });
  setCell(36, 23, { terrain: 'KELP_MAT', elevation: 0, structure: 'kelp', notes: '' });
  setCell(27, 19, { terrain: 'KELP_MAT', elevation: 0, structure: 'kelp', notes: '' });
  setCell(27, 23, { terrain: 'KELP_MAT', elevation: 0, structure: 'kelp', notes: '' });
  // 艦橋（ブリッジハウス, Elev +2）
  fillRect(28, 20, 30, 22, {
    terrain: 'METAL_DECK',
    elevation: 2,
    structure: 'steamer',
    notes: '蒸気鉄船 艦橋上部（標高+2・遮蔽多数）',
  });
  // 船縁カバー
  for (let x = 28; x <= 35; x++) {
    grid[19][x].railing.n = true;
    grid[19][x].cover = Math.max(grid[19][x].cover, 1);
    grid[23][x].railing.s = true;
    grid[23][x].cover = Math.max(grid[23][x].cover, 1);
  }
  grid[19][32].railing.n = false; // 北連絡通路
  grid[22][27].railing.w = false; // 西タラップ

  // 蒸気船西側からの渡り板
  setCell(25, 22, { terrain: 'BRIDGE', elevation: 0, structure: 'bridge', notes: '鉄板渡り橋（南星礁⇔蒸気船）' });
  setCell(26, 22, { terrain: 'BRIDGE', elevation: 1, structure: 'bridge', notes: '鉄板渡り橋' });

  // =========================================================================
  // 8. 南部星礁＆星渦南回廊（MOV 8 機動ルート）
  // =========================================================================
  // 西側浮遊星礁
  fillRect(15, 22, 18, 24, { terrain: 'BASALT', elevation: 0, structure: 'shoal', notes: '南西の浮遊星礁（遮蔽ステップ）' });
  // 中央南の星礁（星渦の南側を迂回）
  fillRect(20, 22, 24, 24, { terrain: 'BASALT', elevation: 1, structure: 'shoal', notes: '南中央の浮遊星礁（標高+1）' });
  setCell(19, 23, { terrain: 'BRIDGE', elevation: 0, structure: 'bridge', notes: '流木橋' });
  // 中東の小岩礁（中東の星霧脇、奇襲足場）
  fillRect(25, 16, 27, 17, { terrain: 'BASALT', elevation: 0, structure: 'shoal', notes: '中東の浮遊岩礁（霧脇の奇襲点）' });

  // =========================================================================
  // 9. 遮蔽物・障害物プロップの反映
  // =========================================================================
  for (const prop of MAP_PROPS) {
    const px = Math.round(prop.x);
    const py = Math.round(prop.y);
    if (!inBounds(px, py)) continue;
    if (prop.kind === 'monolith') {
      // モノリスは2マス占有 (21,6) と (21,7)
      for (const my of [6, 7]) {
        setCell(21, my, {
          terrain: 'OBSTACLE_FULL',
          elevation: 3,
          cover: 2,
          notes: prop.label,
        });
      }
    } else if (prop.cover === 2) {
      setCell(px, py, {
        terrain: 'OBSTACLE_FULL',
        elevation: grid[py][px].elevation + 1,
        cover: 2,
        notes: prop.label,
      });
    } else {
      grid[py][px].cover = Math.max(grid[py][px].cover, prop.cover);
      grid[py][px].notes = prop.label;
    }
  }

  // =========================================================================
  // 10. 星雲の濃霧バンク（視界遮蔽エリア）
  // =========================================================================
  for (const fog of FOG_ZONES) {
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const dx = (x - fog.cx) / fog.rx;
        const dy = (y - fog.cy) / fog.ry;
        if (dx * dx + dy * dy <= 1.0) {
          grid[y][x].fog = true;
        }
      }
    }
  }

  // 小さな星塵のランダムノイズをセルに付与（描画時の微細バリエーション用）
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      grid[y][x].seed = rand();
    }
  }

  return grid;
}

/**
 * MOV（移動力）に基づく到達可能マス計算（ダイクストラ法・8方向対応）
 * CoC7版グリッド戦闘：斜め移動は 1.5倍（簡易ルール 1-2-1-2 相当）または通常1.414で正確に算出
 */
export function computeReachableCells(grid, startX, startY, mov = 8, isFlying = false) {
  const rows = grid.length;
  const cols = grid[0].length;
  const dist = Array.from({ length: rows }, () => Array(cols).fill(Infinity));
  const parent = Array.from({ length: rows }, () => Array(cols).fill(null));
  const visited = Array.from({ length: rows }, () => Array(cols).fill(false));

  dist[startY][startX] = 0;
  const pq = [{ x: startX, y: startY, cost: 0 }];

  const dirs = [
    [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
    [1, 1, 1.5], [1, -1, 1.5], [-1, 1, 1.5], [-1, -1, 1.5],
  ];

  while (pq.length > 0) {
    pq.sort((a, b) => a.cost - b.cost);
    const cur = pq.shift();
    if (visited[cur.y][cur.x]) continue;
    visited[cur.y][cur.x] = true;

    for (const [dx, dy, baseMult] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
      const cell = grid[ny][nx];
      const t = TERRAIN[cell.terrain];

      let stepCost;
      if (isFlying) {
        stepCost = baseMult;
      } else {
        if (!t.walkable) continue;
        // 標高差が2以上は登攀必要で通常歩行不可
        const elevDiff = Math.abs(cell.elevation - grid[cur.y][cur.x].elevation);
        if (elevDiff >= 2) continue;
        // 標高を1登る場合は+0.5、困難地形は2倍
        stepCost = t.moveCost * baseMult + (cell.elevation > grid[cur.y][cur.x].elevation ? 0.5 : 0);
      }

      const newCost = cur.cost + stepCost;
      if (newCost <= mov + 0.001 && newCost < dist[ny][nx]) {
        dist[ny][nx] = newCost;
        parent[ny][nx] = { x: cur.x, y: cur.y };
        pq.push({ x: nx, y: ny, cost: newCost });
      }
    }
  }

  return { dist, parent };
}

/**
 * 2点間の射線（Line of Sight）＆距離・CoC7版射程帯判定
 */
export function evaluateLineOfSight(grid, x0, y0, x1, y1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const distCells = Math.hypot(dx, dy);
  const distMeters = distCells * MAP_CONFIG.cellMeters;
  const distYards = distMeters * 1.09361;

  const steps = Math.max(Math.ceil(distCells * 6), 1);
  let blockedBy = null;
  let fogCells = 0;
  let halfCovers = 0;
  const seen = new Set();

  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const cx = Math.round(x0 + dx * t);
    const cy = Math.round(y0 + dy * t);
    const key = `${cx},${cy}`;
    if (seen.has(key) || (cx === x0 && cy === y0) || (cx === x1 && cy === y1)) continue;
    seen.add(key);

    const cell = grid[cy]?.[cx];
    if (!cell) continue;
    if (cell.terrain === 'OBSTACLE_FULL') {
      blockedBy = { x: cx, y: cy, note: cell.notes || '完全遮蔽物' };
      break;
    }
    if (cell.fog) fogCells++;
    if (cell.cover === 1) halfCovers++;
  }

  // CoC 7e 銃器射程目安（1マス=1.5m≒1.64ヤード）
  const bands = [];
  if (distCells <= 2) bands.push('至近距離（ボーナスダイス1）');
  if (distYards <= 10) bands.push('ショットガン基本射程(10yd)');
  else if (distYards <= 20) bands.push('ショットガン中距離(20yd)');
  else if (distYards <= 50) bands.push('ショットガン長距離(50yd)');

  if (distYards <= 15) bands.push('拳銃基本射程(15yd)');
  else if (distYards <= 30) bands.push('拳銃長射程(30yd/ハード)');
  else if (distYards <= 60) bands.push('拳銃極遠距離(60yd/イクストリーム)');

  if (distYards <= 110) bands.push('ライフル基本射程内(110yd)');

  return {
    distCells,
    distMeters,
    distYards,
    blocked: Boolean(blockedBy) || fogCells >= 3,
    blockedReason: blockedBy
      ? `完全遮蔽（${cellToCoord(blockedBy.x, blockedBy.y)}: ${blockedBy.note}）`
      : fogCells >= 3
        ? `星雲の濃霧により射線遮断（霧通過 ${fogCells}マス）`
        : null,
    obscured: fogCells > 0 && fogCells < 3,
    fogCells,
    halfCovers,
    bands,
  };
}
