import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Sequencer, ease, quadBezier, lerp, clamp } from './animation';
import {
  GAME,
  CROW,
  beakTipAtTilt,
  pickLayout,
  waterYFor,
  waterLevelFor,
} from './config';
import { createCrowPuppet, type CrowPuppet } from './puppet';
import type { CrowPose, Layout, Phase, SceneViewport, StoneDef, Vec2 } from './types';

export interface FallingStone {
  stone: StoneDef;
  x: number;
  y: number;
}

/**
 * The single authoritative game state + the one animation sequence that
 * is allowed to run at a time. All continuous motion is applied
 * imperatively to SVG refs; discrete game facts live in React state.
 */
export function useThirstyCrow(viewport: SceneViewport) {
  const [layout, setLayout] = useState<Layout>(() =>
    pickLayout(viewport),
  );
  const [phase, setPhase] = useState<Phase>('idle');
  const [pose, setPose] = useState<CrowPose>('idle');
  const [removedIds, setRemovedIds] = useState<ReadonlySet<string>>(new Set());
  const [collectedIds, setCollectedIds] = useState<string[]>([]);
  const [carriedId, setCarriedId] = useState<string | null>(null);
  const [falling, setFalling] = useState<FallingStone | null>(null);
  const [waterLevel, setWaterLevel] = useState(GAME.initialWaterLevel);
  const [completed, setCompleted] = useState(false);
  const [locked, setLocked] = useState(false);
  const [resetKey, setResetKey] = useState(0);

  /* ---------------- refs (imperative animation targets) ------------ */
  const crowRef = useRef<SVGGElement | null>(null);
  const crowArtRef = useRef<SVGGElement | null>(null);
  const headRef = useRef<SVGGElement | null>(null);
  const headReachRef = useRef<SVGGElement | null>(null);
  const crowShadowRef = useRef<SVGEllipseElement | null>(null);
  const stoneRefs = useRef(new Map<string, SVGGElement>());
  const waterRectRef = useRef<SVGRectElement | null>(null);
  const waterSurfaceRef = useRef<SVGEllipseElement | null>(null);
  const waterGlintRef = useRef<SVGGElement | null>(null);
  const fallingRockRef = useRef<SVGGElement | null>(null);
  const splashRef = useRef<SVGGElement | null>(null);
  const puppetRef = useRef<CrowPuppet>(createCrowPuppet());

  /* ---------------- bookkeeping refs -------------------------------- */
  const seqRef = useRef<Sequencer | null>(null);
  const busyRef = useRef(false);
  const completedRef = useRef(false);
  const removedRef = useRef<Set<string>>(new Set());
  const depositedRef = useRef(0);
  const crowPosRef = useRef<Vec2>({ ...layout.crowRest });
  const facingRef = useRef<1 | -1>(1);
  const headAngleRef = useRef(0);
  const headReachYRef = useRef(0);
  const pendingResizeRef = useRef<Layout | null>(null);
  const viewportRef = useRef(viewport);
  viewportRef.current = viewport;
  const layoutRef = useRef(layout);
  layoutRef.current = layout;
  const waterLevelRef = useRef(waterLevel);

  const reducedRef = useRef(
    typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const d = useCallback(
    (ms: number) => (reducedRef.current ? ms * 0.55 : ms),
    [],
  );

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => { reducedRef.current = media.matches; };
    media.addEventListener('change', sync);
    return () => {
      media.removeEventListener('change', sync);
      seqRef.current?.cancel();
    };
  }, []);

  /* ---------------- imperative helpers ------------------------------ */
  const applyPuppetPose = useCallback((nextPose: CrowPose) => {
    const p = puppetRef.current;
    switch (nextPose) {
      case 'idle':
        p.scaleX = 1;
        p.scaleY = 1;
        p.wingBase = 0;
        p.wingFlap = 0;
        p.wingSpeed = 1.2;
        p.legs = 1;
        p.headTilt = 0;
        p.headTurn = 0;
        p.beakOpen = 0;
        p.mood = 0;
        p.eyeX = 0;
        p.eyeY = 0;
        p.tailWag = 0;
        break;
      case 'anticipate':
        p.scaleY = 0.9;
        p.scaleX = 1.07;
        p.headTilt = 6;
        p.wingBase = 26;
        p.wingFlap = 0.2;
        p.wingSpeed = 2.5;
        p.legs = 0.75;
        p.tailWag = 0.4;
        p.eyeX = 0.8;
        p.eyeY = 0.3;
        break;
      case 'fly':
        p.scaleX = 1;
        p.scaleY = 1;
        p.wingBase = 8;
        p.wingFlap = 1;
        p.wingSpeed = 5.2;
        p.legs = 0.2;
        p.headTilt = 4;
        p.tailWag = 0.55;
        p.beakOpen = 0;
        break;
      case 'land':
        p.scaleY = 0.86;
        p.scaleX = 1.1;
        p.wingBase = 30;
        p.wingFlap = 0.3;
        p.wingSpeed = 2.8;
        p.legs = 1;
        p.headTilt = 10;
        p.tailWag = 0.3;
        break;
      case 'pickup':
        p.scaleY = 0.92;
        p.scaleX = 1.04;
        p.headTilt = CROW.pickupTiltDeg;
        p.headTurn = 6;
        p.beakOpen = 0.85;
        p.wingBase = 20;
        p.wingFlap = 0.1;
        p.legs = 1;
        p.eyeX = 0.4;
        p.eyeY = 0.8;
        break;
      case 'drop':
        p.headTilt = CROW.dropTiltDeg;
        p.beakOpen = 1.0;
        p.wingBase = 16;
        p.wingFlap = 0.75;
        p.wingSpeed = 5.2;
        p.legs = 0.55;
        p.mood = 0.4;
        break;
      case 'celebrate':
        p.mood = 1;
        p.wingBase = 34;
        p.wingFlap = 1;
        p.wingSpeed = 6.2;
        p.headTilt = -12;
        p.tailWag = 1;
        p.beakOpen = 0.55;
        p.legs = 0.35;
        break;
      case 'drink':
        p.headTilt = 34;
        p.headTurn = 5;
        p.beakOpen = 0.45;
        p.wingFlap = 0.1;
        p.wingSpeed = 1.4;
        p.legs = 1;
        p.mood = 1;
        p.eyeX = 0.2;
        p.eyeY = 0.6;
        break;
    }
  }, []);

  const changePose = useCallback(
    (nextPose: CrowPose) => {
      setPose(nextPose);
      applyPuppetPose(nextPose);
    },
    [applyPuppetPose],
  );

  const applyHeadPose = useCallback((angle: number, reachY: number) => {
    headAngleRef.current = angle;
    headReachYRef.current = reachY;
    puppetRef.current.headTilt = angle;
    headRef.current?.setAttribute('transform', `rotate(${angle.toFixed(2)} 112 80)`);
    headReachRef.current?.setAttribute('transform', `translate(0 ${reachY.toFixed(2)})`);
  }, []);

  const applyHeadAngle = useCallback((angle: number) => {
    applyHeadPose(angle, headReachYRef.current);
  }, [applyHeadPose]);

  const animateHead = useCallback(async (
    seq: Sequencer,
    targetAngle: number,
    targetReachY: number,
    duration: number,
  ) => {
    const initial = headAngleRef.current;
    const initialReach = headReachYRef.current;
    return seq.tween(
      d(duration),
      (p) => applyHeadPose(
        lerp(initial, targetAngle, p),
        lerp(initialReach, targetReachY, p),
      ),
      ease.inOutSine,
    );
  }, [applyHeadPose, d]);

  const applyCrow = useCallback((p: Vec2, lean = 0) => {
    crowPosRef.current = p;
    puppetRef.current.x = p.x;
    puppetRef.current.y = p.y;
    puppetRef.current.rot = lean;
    puppetRef.current.face = facingRef.current;
    crowRef.current?.setAttribute(
      'transform',
      `translate(${p.x} ${p.y}) scale(${facingRef.current} 1)`,
    );
    crowArtRef.current?.setAttribute('transform', `rotate(${lean.toFixed(2)})`);
    const homeY = layoutRef.current.crowRest.y;
    const height = clamp(homeY - p.y, 0, 190);
    crowShadowRef.current?.setAttribute('cx', p.x.toFixed(2));
    crowShadowRef.current?.setAttribute('cy', (homeY + 4).toFixed(2));
    crowShadowRef.current?.setAttribute('rx', (32 - height * 0.055).toFixed(2));
    crowShadowRef.current?.setAttribute('ry', (7 - height * 0.014).toFixed(2));
    crowShadowRef.current?.setAttribute('opacity', (0.28 - height * 0.001).toFixed(3));
  }, []);

  const setFacing = useCallback(
    (f: 1 | -1) => {
      facingRef.current = f;
      puppetRef.current.face = f;
      applyCrow(crowPosRef.current);
    },
    [applyCrow],
  );

  const setWaterVisual = useCallback((level: number) => {
    const pot = layoutRef.current.pot;
    const y = waterYFor(pot, level);
    waterRectRef.current?.setAttribute('y', y.toFixed(2));
    waterRectRef.current?.setAttribute(
      'height',
      (pot.baseY - y + 10).toFixed(2),
    );
    waterSurfaceRef.current?.setAttribute('cy', y.toFixed(2));
    waterGlintRef.current?.setAttribute('transform', `translate(0 ${y.toFixed(2)})`);
  }, []);

  const triggerSplash = useCallback((x: number, y: number) => {
    const el = splashRef.current;
    if (!el) return;
    el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    el.classList.remove('splash-on');
    // force a style flush so the CSS animation restarts
    void (el as unknown as HTMLElement).getBoundingClientRect();
    el.classList.add('splash-on');
  }, []);

  /** Curved flight with acceleration/deceleration and flapping wings. */
  const fly = useCallback(
    async (seq: Sequencer, to: Vec2, opts?: { minCtrlY?: number }) => {
      puppetRef.current.wingFlap = 1;
      puppetRef.current.wingSpeed = 5.2;
      puppetRef.current.legs = 0.2;
      puppetRef.current.tailWag = 0.55;
      const from = { ...crowPosRef.current };
      const dist = Math.hypot(to.x - from.x, to.y - from.y);
      const dur = d(clamp(430 + dist * 0.95, 560, 1500));
      let ctrlY = Math.min(from.y, to.y) - clamp(dist * 0.42, 70, 230);
      if (opts?.minCtrlY !== undefined) ctrlY = Math.min(ctrlY, opts.minCtrlY);
      const ctrl = {
        x: (from.x + to.x) / 2,
        y: Math.max(layoutRef.current.playBounds.y + 140, ctrlY),
      };
      await seq.tween(
        dur,
        (p) => {
          const position = quadBezier(from, ctrl, to, p);
          const dx = 2 * (1 - p) * (ctrl.x - from.x) + 2 * p * (to.x - ctrl.x);
          const dy = 2 * (1 - p) * (ctrl.y - from.y) + 2 * p * (to.y - ctrl.y);
          const flapLift = Math.sin(Math.PI * p);
          const bob = flapLift * (3 + Math.sin(p * Math.PI * 6) * 2.2);
          const bank = flapLift * clamp(5 + Math.atan2(dy, Math.max(10, Math.abs(dx))) * 180 / Math.PI * 0.12, -9, 12);
          applyCrow({ x: position.x, y: position.y - bob }, bank);
        },
        ease.inOutSine,
      );
    },
    [applyCrow, d],
  );

  /* ---------------- responsive layout ------------------------------- */
  useLayoutEffect(() => {
    const next = pickLayout(viewport);
    // Keep the active rock, crow and pot in one unchanged coordinate system.
    // The camera fits it immediately; rearrange objects only between turns.
    if (busyRef.current) pendingResizeRef.current = next;
    else setLayout(next);
  }, [viewport]);

  /** Snap crow + water visuals whenever layout changes or game resets. */
  useLayoutEffect(() => {
    if (!busyRef.current) {
      const restingPosition = completedRef.current
        ? {
            x: layout.pot.cx - facingRef.current * layout.pot.rimRx,
            y: layout.pot.topY + 2,
          }
        : { ...layout.crowRest };
      applyCrow(restingPosition);
      setWaterVisual(waterLevelRef.current);
    }
  }, [layout, resetKey, applyCrow, setWaterVisual]);

  /* ---------------- the one gameplay sequence ----------------------- */
  const runSequence = useCallback(
    async (stone: StoneDef) => {
      const seq = new Sequencer();
      seqRef.current = seq;
      setLocked(true);

      const pot = layoutRef.current.pot;

      try {
        /* A+B — anticipation, then fly to the selected stone */
        setPhase('anticipation');
        changePose('anticipate');
        if (!(await seq.delay(d(380)))) return;

        const tipPick = beakTipAtTilt(CROW.pickupTiltDeg, CROW.crouchDy);
        const f1: 1 | -1 = stone.x >= crowPosRef.current.x ? 1 : -1;
        setFacing(f1);
        changePose('fly');
        setPhase('flyingToStone');
        const land = { x: stone.x - f1 * tipPick.x, y: stone.y + 6 };
        await fly(seq, land);
        if (seq.isCancelled) return;
        changePose('land');
        if (!(await seq.delay(d(330)))) return;
        changePose('idle');
        if (!(await seq.delay(d(120)))) return;

        /* C — physically pick the rock up with the beak */
        setPhase('pickingUp');
        changePose('pickup');
        puppetRef.current.beakOpen = 0.85;
        if (!(await animateHead(seq, CROW.pickupTiltDeg, CROW.pickupReachY, 340))) return;
        const stoneEl = stoneRefs.current.get(stone.id);
        const tipW = {
          x: land.x + f1 * tipPick.x,
          y: land.y + tipPick.y + CROW.pickupReachY,
        };
        const sc0 = stone.scale;
        const sc1 = stone.scale * 0.82;
        await seq.tween(
          d(300),
          (p) => {
            const lift = Math.sin(Math.PI * p) * 9;
            const x = lerp(stone.x, tipW.x, p);
            const y = lerp(stone.y, tipW.y, p) - lift;
            stoneEl?.setAttribute(
              'transform',
              `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${(stone.rotation + Math.sin(Math.PI * p) * 12).toFixed(2)}) scale(${lerp(sc0, sc1, p).toFixed(3)})`,
            );
          },
          ease.outQuad,
        );
        if (seq.isCancelled) return;
        // swap: ground representation → carried representation
        puppetRef.current.beakOpen = 0.15;
        removedRef.current.add(stone.id);
        setRemovedIds(new Set(removedRef.current));
        setCarriedId(stone.id);
        if (!(await animateHead(seq, 0, 0, 300))) return; // the beak lifts with the stone
        puppetRef.current.beakOpen = 0;
        changePose('land');
        if (!(await seq.delay(d(260)))) return;
        changePose('idle');
        if (!(await seq.delay(d(150)))) return;

        /* D — carry the rock to the pot rim */
        setPhase('carryingRock');
        const f2: 1 | -1 = pot.cx >= crowPosRef.current.x ? 1 : -1;
        setFacing(f2);
        changePose('fly');
        setPhase('flyingToPot');
        const perch = {
          x: pot.cx - f2 * (pot.rimRx + 8),
          y: pot.topY + 2,
        };
        await fly(seq, perch, { minCtrlY: pot.topY - 170 });
        if (seq.isCancelled) return;
        changePose('land');
        if (!(await seq.delay(d(330)))) return;
        changePose('idle');
        if (!(await seq.delay(d(140)))) return;

        /* E — pause, release, rock falls through the opening */
        setPhase('releasingRock');
        changePose('drop');
        puppetRef.current.beakOpen = 1.0;
        if (!(await animateHead(seq, CROW.dropTiltDeg, 0, 260))) return;
        if (!(await seq.delay(d(220)))) return;
        const tipDrop = beakTipAtTilt(headAngleRef.current);
        const dropX = perch.x + f2 * tipDrop.x;
        const dropY = perch.y + tipDrop.y;
        const levelBefore = waterLevelRef.current;
        const splashY = waterYFor(pot, levelBefore);
        setCarriedId(null);
        puppetRef.current.beakOpen = 0.2;
        setFalling({ stone, x: dropX, y: dropY });
        setPhase('rockEnteringPot');
        const fallDur = d(clamp(300 + (splashY - dropY) * 1.15, 360, 720));
        await seq.tween(
          fallDur,
          (p) => {
            fallingRockRef.current?.setAttribute(
              'transform',
              `translate(${(dropX + Math.sin(Math.PI * p) * 3).toFixed(2)} ${lerp(dropY, splashY - 3, p).toFixed(2)}) rotate(${(p * 96).toFixed(1)})`,
            );
          },
          ease.inQuad,
        );
        if (seq.isCancelled) return;
        if (!(await animateHead(seq, 0, 0, 260))) return;
        puppetRef.current.beakOpen = 0;

        /* F — splash at the point of entry, THEN the water rises */
        setPhase('splash');
        triggerSplash(dropX, splashY);
        setFalling(null);
        setCollectedIds((prev) => [...prev, stone.id]); // exactly once
        depositedRef.current += 1;
        const newLevel = waterLevelFor(depositedRef.current);
        if (!(await seq.delay(d(330)))) return;
        setPhase('waterRising');
        puppetRef.current.headTilt = -6;
        puppetRef.current.wingFlap = 0.18;
        puppetRef.current.tailWag = 0.7;
        puppetRef.current.mood = 0.7;
        await seq.tween(
          d(820),
          (p) => setWaterVisual(lerp(levelBefore, newLevel, p)),
          ease.outCubic,
        );
        if (seq.isCancelled) return;
        waterLevelRef.current = newLevel;
        setWaterLevel(newLevel);
        changePose('idle');

        /* track: stone_drop — stone dropped into the pot */
        if (typeof window !== 'undefined' && typeof (window as any).DTCampaign !== 'undefined') {
          (window as any).DTCampaign.track('stone_drop', {
            stone_id: stone.id,
            stones_collected: depositedRef.current,
            total_stones: GAME.totalStones,
            water_level: Math.round(newLevel)
          });
        }

        /* completion? — the crow may only drink once every stone is in the pot */
        if (depositedRef.current >= GAME.totalStones) {
          completedRef.current = true; // runs once — no more interactions
          setPhase('celebrating');
          const sipTilt = 60;
          const sipLean = 40; // forward body lean while drinking
          // Sit on the pot rim and bend the body forward to dip the beak to the water.
          const sipPerch = {
            x: pot.cx - facingRef.current * pot.rimRx,
            y: pot.topY + 2,
          };
          // Head reach needed so the tilted beak tip meets the water after leaning.
          const tipQ = beakTipAtTilt(sipTilt);
          const leanRad = (sipLean * Math.PI) / 180;
          const sipReach =
            (waterYFor(pot, newLevel) - sipPerch.y) / Math.cos(leanRad) -
            tipQ.x * Math.tan(leanRad) -
            tipQ.y;
          changePose('fly');
          await fly(seq, sipPerch, { minCtrlY: pot.topY - 100 });
          if (seq.isCancelled) return;
          changePose('land');
          if (!(await seq.delay(d(260)))) return;
          changePose('celebrate');
          if (!(await seq.delay(d(600)))) return;
          setPhase('drinking');
          changePose('drink');
          await seq.tween(
            d(460),
            (p) => {
              crowArtRef.current?.setAttribute(
                'transform',
                `rotate(${lerp(0, sipLean, p).toFixed(2)})`,
              );
              applyHeadPose(lerp(0, sipTilt, p), lerp(0, sipReach, p));
            },
            ease.inOutSine,
          );
          if (seq.isCancelled) return;
          const sip = Math.max(newLevel - 4, GAME.initialWaterLevel);
          await seq.tween(
            d(1150),
            (p) => {
              setWaterVisual(lerp(newLevel, sip, p));
              const swallow = Math.sin(p * Math.PI * 4) * Math.sin(p * Math.PI);
              applyHeadAngle(sipTilt - swallow * 5);
              puppetRef.current.beakOpen = 0.3 + Math.sin(p * Math.PI * 8) * 0.2;
            },
            ease.inOutSine,
          );
          if (seq.isCancelled) return;
          puppetRef.current.beakOpen = 0;
          waterLevelRef.current = sip;
          setWaterLevel(sip);
          await seq.tween(
            d(330),
            (p) => {
              crowArtRef.current?.setAttribute(
                'transform',
                `rotate(${lerp(sipLean, 0, p).toFixed(2)})`,
              );
              applyHeadPose(lerp(sipTilt, 0, p), lerp(sipReach, 0, p));
            },
            ease.inOutSine,
          );
          if (seq.isCancelled) return;
          if (!(await seq.delay(d(350)))) return;
          changePose('celebrate');
          if (!(await seq.delay(d(750)))) return;
          changePose('idle');
          setPhase('completed');
          setCompleted(true);

          /* track: story_completed — story completed successfully */
          if (typeof window !== 'undefined' && typeof (window as any).DTCampaign !== 'undefined') {
            (window as any).DTCampaign.track('story_completed', {
              stones_collected: depositedRef.current,
              water_level: Math.round(waterLevelRef.current)
            });
          }
          return;
        }

        /* G — return home and unlock */
        setPhase('returning');
        const rest = layoutRef.current.crowRest;
        setFacing(rest.x >= crowPosRef.current.x ? 1 : -1);
        changePose('fly');
        await fly(seq, { ...rest }, { minCtrlY: pot.topY - 150 });
        if (seq.isCancelled) return;
        setFacing(1);
        changePose('land');
        if (!(await seq.delay(d(180)))) return;
        changePose('idle');
        setPhase('idle');
      } finally {
        if (!seq.isCancelled) {
          busyRef.current = false;
          setLocked(false);
          if (pendingResizeRef.current) {
            setLayout(pendingResizeRef.current);
            pendingResizeRef.current = null;
          }
        }
      }
    },
    [animateHead, applyHeadAngle, applyHeadPose, changePose, d, fly, setFacing, setWaterVisual, triggerSplash],
  );

  /* ---------------- public actions ---------------------------------- */
  const selectStone = useCallback(
    (id: string) => {
      if (busyRef.current || completedRef.current) return;
      if (removedRef.current.has(id)) return;
      const stone = layoutRef.current.stones.find((s) => s.id === id);
      if (!stone) return;
      busyRef.current = true; // interaction lock — rapid taps are ignored
      void runSequence(stone);
    },
    [runSequence],
  );

  const replay = useCallback(() => {
    seqRef.current?.cancel(); // invalidate every pending callback
    seqRef.current = null;
    busyRef.current = false;
    completedRef.current = false;
    pendingResizeRef.current = null;
    depositedRef.current = 0;
    removedRef.current = new Set();
    facingRef.current = 1;
    headAngleRef.current = 0;
    headReachYRef.current = 0;
    waterLevelRef.current = GAME.initialWaterLevel;

    setPhase('idle');
    changePose('idle');
    applyPuppetPose('idle');
    applyHeadPose(0, 0);
    crowArtRef.current?.setAttribute('transform', 'rotate(0)');
    setRemovedIds(new Set());
    setCollectedIds([]);
    setCarriedId(null);
    setFalling(null);
    setWaterLevel(GAME.initialWaterLevel);
    setCompleted(false);
    setLocked(false);
    splashRef.current?.classList.remove('splash-on');

    const next = pickLayout(viewportRef.current);
    layoutRef.current = next;
    crowPosRef.current = { ...next.crowRest };
    Object.assign(puppetRef.current, {
      x: next.crowRest.x,
      y: next.crowRest.y,
      face: 1,
      rot: 0,
    });
    setLayout(next);
    setResetKey((k) => k + 1); // remounts stones → clears imperative transforms
  }, [applyHeadPose, applyPuppetPose, changePose]);

  const carriedStone =
    carriedId != null
      ? (layout.stones.find((s) => s.id === carriedId) ?? null)
      : null;
  const collectedStones = collectedIds
    .map((id) => layout.stones.find((s) => s.id === id))
    .filter((s): s is StoneDef => Boolean(s));

  return {
    layout,
    viewport,
    phase,
    pose,
    removedIds,
    collectedStones,
    depositedCount: collectedIds.length,
    carriedStone,
    falling,
    waterLevel,
    completed,
    locked,
    resetKey,
    selectStone,
    replay,
    refs: {
      crowRef,
      crowArtRef,
      crowShadowRef,
      headRef,
      headReachRef,
      puppetRef,
      stoneRefs,
      waterRectRef,
      waterSurfaceRef,
      waterGlintRef,
      fallingRockRef,
      splashRef,
    },
  };
}
