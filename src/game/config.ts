import type { Layout, PotGeom, SceneFrame, SceneViewport, StoneDef, Vec2 } from './types';

/** All tunable gameplay values live here. */
export const GAME = {
  totalStones: 7,
  initialWaterLevel: 20, // %
  waterPerStone: 10, // % per deposited stone (20% + 7 * 10% = 90% reached)
  drinkThreshold: 75, // %
  maxWaterLevel: 100, // %
};

export function waterLevelFor(depositedCount: number): number {
  return Math.min(
    GAME.initialWaterLevel + depositedCount * GAME.waterPerStone,
    GAME.maxWaterLevel,
  );
}

/**
 * Crow local geometry (crow artwork faces RIGHT, origin at its feet).
 * These numbers MUST stay in sync with the pose transforms in index.css:
 *   .pose-pickup  → head rotate(48deg), body translateY(10px)
 *   .pose-drop    → head rotate(26deg)
 */
export const CROW = {
  headPivot: { x: 30, y: -63 },
  beakTip: { x: 70, y: -69 }, // shared by artwork, pickup and release
  pickupTiltDeg: 34,
  pickupReachY: 28, // extends the beak to reach the ground stone
  dropTiltDeg: 24,
  crouchDy: 10,
};

export function rotateAround(p: Vec2, pivot: Vec2, deg: number): Vec2 {
  const r = (deg * Math.PI) / 180;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  const dx = p.x - pivot.x;
  const dy = p.y - pivot.y;
  return {
    x: pivot.x + dx * cos - dy * sin,
    y: pivot.y + dx * sin + dy * cos,
  };
}

/** Beak tip in crow-local coords when the head is tilted by `deg`. */
export function beakTipAtTilt(deg: number, crouch = 0): Vec2 {
  const p = rotateAround(CROW.beakTip, CROW.headPivot, deg);
  return { x: p.x, y: p.y + crouch };
}

/* ------------------------------------------------------------------ */
/* Pot geometry                                                        */
/* ------------------------------------------------------------------ */

export const POT_HEIGHT = 200;

export function makePot(cx: number, baseY: number): PotGeom {
  const topY = baseY - POT_HEIGHT;
  return {
    cx,
    topY,
    baseY,
    rimRx: 62,
    neckInnerRx: 44,
    waterBottomY: topY + 190,
    waterTopY: topY + 28,
  };
}

export function waterYFor(pot: PotGeom, level: number): number {
  const t = Math.max(0, Math.min(100, level)) / 100;
  return pot.waterBottomY - (pot.waterBottomY - pot.waterTopY) * t;
}

/** SVG path strings for the pot, derived from one geometry source. */
export function potPaths(pot: PotGeom) {
  const { cx } = pot;
  const y = pot.topY;
  const outer =
    `M ${cx - 62} ${y}` +
    ` C ${cx - 60} ${y + 8} ${cx - 55} ${y + 14} ${cx - 50} ${y + 18}` +
    ` C ${cx - 84} ${y + 38} ${cx - 95} ${y + 68} ${cx - 95} ${y + 95}` +
    ` C ${cx - 95} ${y + 142} ${cx - 74} ${y + 176} ${cx - 40} ${y + 196}` +
    ` C ${cx - 26} ${y + 201} ${cx + 26} ${y + 201} ${cx + 40} ${y + 196}` +
    ` C ${cx + 74} ${y + 176} ${cx + 95} ${y + 142} ${cx + 95} ${y + 95}` +
    ` C ${cx + 95} ${y + 68} ${cx + 84} ${y + 38} ${cx + 50} ${y + 18}` +
    ` C ${cx + 55} ${y + 14} ${cx + 60} ${y + 8} ${cx + 62} ${y} Z`;
  const inner =
    `M ${cx - 44} ${y + 10}` +
    ` C ${cx - 72} ${y + 36} ${cx - 85} ${y + 66} ${cx - 85} ${y + 95}` +
    ` C ${cx - 85} ${y + 136} ${cx - 66} ${y + 168} ${cx - 34} ${y + 188}` +
    ` C ${cx - 20} ${y + 193} ${cx + 20} ${y + 193} ${cx + 34} ${y + 188}` +
    ` C ${cx + 66} ${y + 168} ${cx + 85} ${y + 136} ${cx + 85} ${y + 95}` +
    ` C ${cx + 85} ${y + 66} ${cx + 72} ${y + 36} ${cx + 44} ${y + 10} Z`;
  // front rim band (lower half of the rim ellipse) — the falling rock
  // passes BEHIND this piece
  const rimFront =
    `M ${cx - 62} ${y}` +
    ` A 62 13 0 0 0 ${cx + 62} ${y}` +
    ` L ${cx + 54} ${y}` +
    ` A 54 8 0 0 1 ${cx - 54} ${y} Z`;
  return { outer, inner, rimFront };
}

/** Pile slot offsets (relative to pot cx / topY) for deposited stones. */
export const PILE_SLOTS: Vec2[] = [
  { x: -46, y: 184 },
  { x: -26, y: 187 },
  { x: -7, y: 185 },
  { x: 12, y: 187 },
  { x: 31, y: 185 },
  { x: 48, y: 182 },
  { x: -36, y: 169 },
  { x: -15, y: 171 },
  { x: 5, y: 169 },
  { x: 26, y: 171 },
  { x: -6, y: 155 },
  { x: 15, y: 155 },
];

/* ------------------------------------------------------------------ */
/* Responsive layouts                                                  */
/* ------------------------------------------------------------------ */

const V: Array<0 | 1 | 2 | 3> = [0, 1, 2, 3];

function stones(
  defs: Array<[number, number, number, number]>,
): StoneDef[] {
  return defs.map(([x, y, scale, rotation], i) => ({
    id: `stone-${i}`,
    x,
    y,
    variant: V[i % 4],
    scale,
    rotation,
  }));
}

const STONE_STYLES: Array<[number, number]> = [
  [1.15, 10], [0.9, -24], [1, 40], [1.3, 0],
  [0.85, 70], [1, -15], [1.1, 22], [0.9, -40],
  [1.25, 8], [1, 55], [0.95, -10], [1.1, 30],
];

export function pickLayout(viewport: SceneViewport): Layout {
  const { width, height, topInset, bottomInset, leftInset, rightInset } = viewport;
  const usableW = Math.max(1, width - leftInset - rightInset);
  const usableH = Math.max(1, height - topInset - bottomInset);
  const wide = usableW / usableH >= 1.25;
  const scale = wide
    ? Math.min(usableW / 1100, usableH / 470)
    : Math.min(usableW / 560, usableH / 660);
  const playBounds = {
    x: leftInset / scale,
    y: topInset / scale,
    width: usableW / scale,
    height: usableH / scale,
  };
  const bottom = playBounds.y + playBounds.height;
  const hitRadius = Math.max(30, 24 / scale);
  const edge = Math.max(64, hitRadius + 14);
  const baseY = wide
    ? bottom - Math.max(116, hitRadius * 2 + 24)
    : playBounds.y + playBounds.height * 0.54;
  const pot = makePot(playBounds.x + playBounds.width / 2, baseY);
  const stoneTop = wide ? baseY - 20 : baseY + Math.max(42, hitRadius + 16);
  const stoneBottom = bottom - hitRadius - 10;
  const positions = wide
    ? [[0.04, 0.2], [0.18, 0.85], [0.32, 0.15], [0.48, 0.9],
       [0.64, 0.2], [0.8, 0.85], [0.94, 0.3]]
    : Array.from({ length: 7 }, (_, i) => {
      // Spread 7 stones across the ground area with slight jitter
      const base = [
        [0.08, 0.08],
        [0.82, 0.12],
        [0.2, 0.48],
        [0.75, 0.52],
        [0.06, 0.88],
        [0.5, 0.78],
        [0.9, 0.92],
      ];
      const jitter = 0.05; // max offset fraction of play area
      const x = Math.max(0.04, Math.min(0.96, base[i][0] + (Math.random() - 0.5) * jitter));
      const y = Math.max(0.04, Math.min(0.96, base[i][1] + (Math.random() - 0.5) * jitter));
      return [x, y];
    });

  return {
    mode: wide ? 'wide' : 'tall',
    viewW: width / scale,
    viewH: height / scale,
    playBounds,
    groundY: baseY - (wide ? 90 : 80),
    pot,
    crowRest: {
      x: playBounds.x + (wide ? playBounds.width * 0.18 : 98),
      y: baseY - 6,
    },
    hitRadius,
    stones: stones(positions.map(([x, y], i) => [
      playBounds.x + edge + x * (playBounds.width - edge * 2),
      stoneTop + y * (stoneBottom - stoneTop),
      ...STONE_STYLES[i],
    ])),
  };
}

/** Fit the whole active play area, expanding the scenery rather than cropping it.
 * During a flight, this camera can resize without changing any game coordinates. */
export function frameFor(layout: Layout, viewport: SceneViewport): SceneFrame {
  const { width, height, topInset, bottomInset, leftInset, rightInset } = viewport;
  const bounds = layout.playBounds;
  const usableW = Math.max(1, width - leftInset - rightInset);
  const usableH = Math.max(1, height - topInset - bottomInset);
  const scale = Math.min(usableW / bounds.width, usableH / bounds.height);
  return {
    x: bounds.x - leftInset / scale - (usableW / scale - bounds.width) / 2,
    y: bounds.y - topInset / scale - (usableH / scale - bounds.height) / 2,
    width: width / scale,
    height: height / scale,
    scale,
  };
}
