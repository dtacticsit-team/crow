import type { Vec2 } from './types';

/** Controllable degrees of freedom of the crow rig. */
export interface CrowPose {
  /** Local rotation / banking in degrees. */
  rot: number;
  /** 1 = rest. <1 squashed (landing), >1 stretched (take off). */
  scaleY: number;
  scaleX: number;
  /** Head pitch in degrees (positive = looks down). */
  headTilt: number;
  /** Head lateral offset in svg units (looks left / right). */
  headTurn: number;
  /** Resting wing angle in degrees (positive = raised). */
  wingBase: number;
  /** Wing flap amplitude 0–1. */
  wingFlap: number;
  /** Flaps per second. */
  wingSpeed: number;
  /** Tail wag amplitude 0–1. */
  tailWag: number;
  /** 0 = legs tucked, 1 = legs extended for landing. */
  legs: number;
  /** 0 = closed beak, 1 = fully open. */
  beakOpen: number;
  /** 0 = neutral, 1 = delighted (brows up, eyes sparkle/squint). */
  mood: number;
  /** Pupil aim, −1 … 1 on each axis. */
  eyeX: number;
  eyeY: number;
}

/** Live rig state = pose + internal animation clocks. */
export interface CrowPuppet extends CrowPose {
  x: number;
  y: number;
  /** Seconds since the renderer started (drives breathing / swaying). */
  t: number;
  /** Wing phase in radians. */
  flapPhase: number;
  /** Remaining seconds until the next blink. */
  blinkIn: number;
  /** 0 = open eye, 1 = closed. */
  blink: number;
  /** Facing direction: 1 = right, -1 = left. */
  face: 1 | -1;
}

export function createCrowPuppet(x = 0, y = 0): CrowPuppet {
  return {
    x,
    y,
    rot: 0,
    scaleX: 1,
    scaleY: 1,
    headTilt: 0,
    headTurn: 0,
    wingBase: 0,
    wingFlap: 0,
    wingSpeed: 1.2,
    tailWag: 0,
    legs: 1,
    beakOpen: 0,
    mood: 0,
    eyeX: 0,
    eyeY: 0,
    t: 0,
    flapPhase: 0,
    blinkIn: 2.4,
    blink: 0,
    face: 1,
  };
}

/** Neutral standing pose — also the reset target for replay. */
export const REST_POSE: CrowPose = {
  rot: 0,
  scaleX: 1,
  scaleY: 1,
  headTilt: 0,
  headTurn: 0,
  wingBase: 0,
  wingFlap: 0,
  wingSpeed: 1.2,
  tailWag: 0,
  legs: 1,
  beakOpen: 0,
  mood: 0,
  eyeX: 0,
  eyeY: 0,
};
