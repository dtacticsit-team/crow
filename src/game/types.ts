/** Gameplay phases — the single authoritative animation state machine. */
export type Phase =
  | 'idle'
  | 'anticipation'
  | 'flyingToStone'
  | 'pickingUp'
  | 'carryingRock'
  | 'flyingToPot'
  | 'releasingRock'
  | 'rockEnteringPot'
  | 'splash'
  | 'waterRising'
  | 'returning'
  | 'celebrating'
  | 'drinking'
  | 'completed';

/** Visual pose of the crow (drives CSS pose classes only — not game logic). */
export type CrowPose =
  | 'idle'
  | 'anticipate'
  | 'fly'
  | 'pickup'
  | 'drop'
  | 'land'
  | 'drink'
  | 'celebrate';

export interface Vec2 {
  x: number;
  y: number;
}

export interface StoneDef {
  id: string;
  x: number;
  y: number;
  /** which of the stone artwork variants to draw */
  variant: 0 | 1 | 2 | 3;
  scale: number;
  rotation: number;
}

export interface PotGeom {
  cx: number;
  /** y of the rim top (the opening) */
  topY: number;
  /** y where the pot touches the ground */
  baseY: number;
  rimRx: number;
  neckInnerRx: number;
  /** water level 0% sits here */
  waterBottomY: number;
  /** water level 100% sits here */
  waterTopY: number;
}

export interface Layout {
  mode: 'wide' | 'tall';
  viewW: number;
  viewH: number;
  playBounds: { x: number; y: number; width: number; height: number };
  /** horizon line — where grass meets sky */
  groundY: number;
  pot: PotGeom;
  crowRest: Vec2;
  stones: StoneDef[];
  hitRadius: number;
}

export interface SceneViewport {
  width: number;
  height: number;
  topInset: number;
  bottomInset: number;
  leftInset: number;
  rightInset: number;
}

export interface SceneFrame {
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
}
