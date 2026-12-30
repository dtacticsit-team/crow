import { useEffect, useRef, type RefObject } from 'react';
import type { CrowPose as PoseName, StoneDef } from '../game/types';
import type { CrowPuppet } from '../game/puppet';
import StoneShape from './StoneShape';

/**
 * The Crow — authentic cartoon character rig from thirsty-crow.
 *
 * Independent transformable groups:
 *   body · head · upper/lower beak · eyes + lids + brows + pupils
 *   near wing · far wing · tail · legs & feet · carried stone
 *
 * The rig runs a smooth requestAnimationFrame loop that drives 60fps
 * wing beats, natural blinking, breathing, swaying and head bobs directly
 * to the DOM without triggering React re-renders.
 */

/* Rig pivot points, in the 170×150 art box from thirsty-crow */
export const PIVOT = {
  body: { x: 82, y: 94 },
  head: { x: 112, y: 80 },
  wingNear: { x: 96, y: 88 },
  wingFar: { x: 88, y: 82 },
  tail: { x: 52, y: 92 },
  beak: { x: 139, y: 76 },
} as const;

export const CROW_SVG = {
  w: 170,
  h: 150,
  beakX: 152,
  beakY: 74,
  footX: 82,
  footY: 143,
} as const;

interface Props {
  pose: PoseName;
  carriedStone: StoneDef | null;
  artRef?: RefObject<SVGGElement | null>;
  headRef?: RefObject<SVGGElement | null>;
  headReachRef?: RefObject<SVGGElement | null>;
  puppetRef?: React.MutableRefObject<CrowPuppet>;
}

export default function Crow({
  pose,
  carriedStone,
  artRef,
  headRef,
  headReachRef,
  puppetRef,
}: Props) {
  const localArtRef = useRef<SVGGElement | null>(null);
  const effectiveArtRef = artRef || localArtRef;

  const gBody = useRef<SVGGElement | null>(null);
  const gHead = useRef<SVGGElement | null>(null);
  const gWingFar = useRef<SVGGElement | null>(null);
  const gWingNear = useRef<SVGGElement | null>(null);
  const gTail = useRef<SVGGElement | null>(null);
  const gLegs = useRef<SVGGElement | null>(null);
  const gBeakLow = useRef<SVGGElement | null>(null);
  const gLidL = useRef<SVGGElement | null>(null);
  const gLidR = useRef<SVGGElement | null>(null);
  const gPupil = useRef<SVGGElement | null>(null);
  const gBrow = useRef<SVGGElement | null>(null);

  // Expose internal head element to headRef if provided
  useEffect(() => {
    if (headRef) {
      headRef.current = gHead.current;
    }
  });

  // 60fps animation loop driving continuous wing beats, breathing, blinking, and pose channels
  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (puppetRef) {
        const p = puppetRef.current;
        p.t += dt;

        /* ── wing beat ────────────────────────────────────────────────── */
        p.flapPhase += p.wingSpeed * Math.PI * 2 * dt;
        const flap = Math.sin(p.flapPhase) * 42 * p.wingFlap;

        /* ── natural blink ────────────────────────────────────────────── */
        p.blinkIn -= dt;
        if (p.blinkIn <= 0) p.blinkIn = 2.2 + Math.random() * 3.4;
        const blinkTarget = p.blinkIn < 0.13 ? 1 : 0;
        p.blink += (blinkTarget - p.blink) * Math.min(1, dt * 26);

        /* ── derived idle life ────────────────────────────────────────── */
        const isIdle = p.wingFlap < 0.2 ? 1 : 0;
        const breathe = Math.sin(p.t * 2.1) * 0.022 * isIdle * (1 - p.wingFlap * 0.7);
        const sway = Math.sin(p.t * 1.15) * 1.6 * isIdle * (1 - p.wingFlap);
        const tailWag = Math.sin(p.t * 2.6) * 6 * p.tailWag * (isIdle ? 0.35 : 1);
        const headIdle = Math.sin(p.t * 0.9) * 1.8 * isIdle * (1 - p.wingFlap);

        /* ── body squash / breathing ──────────────────────────────────── */
        if (gBody.current) {
          const sy = p.scaleY * (1 + breathe);
          const sx = p.scaleX * (1 - breathe * 0.6);
          gBody.current.setAttribute(
            'transform',
            `translate(${PIVOT.body.x} ${PIVOT.body.y}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-PIVOT.body.x} ${-PIVOT.body.y})`,
          );
        }

        /* ── head: tilt, turn, secondary bob ──────────────────────────── */
        if (gHead.current) {
          gHead.current.setAttribute(
            'transform',
            `translate(${(p.headTurn + sway * 0.35).toFixed(2)} ${(headIdle * 0.4).toFixed(2)}) rotate(${(p.headTilt + headIdle * 0.5).toFixed(2)} ${PIVOT.head.x} ${PIVOT.head.y})`,
          );
        }

        /* ── wings ────────────────────────────────────────────────────── */
        if (gWingFar.current) {
          const a = p.wingBase * 0.7 + flap * 0.85 + 4;
          gWingFar.current.setAttribute(
            'transform',
            `rotate(${a.toFixed(2)} ${PIVOT.wingFar.x} ${PIVOT.wingFar.y})`,
          );
        }
        if (gWingNear.current) {
          const a = p.wingBase + flap;
          gWingNear.current.setAttribute(
            'transform',
            `rotate(${a.toFixed(2)} ${PIVOT.wingNear.x} ${PIVOT.wingNear.y})`,
          );
        }

        /* ── tail ─────────────────────────────────────────────────────── */
        if (gTail.current) {
          gTail.current.setAttribute(
            'transform',
            `rotate(${(tailWag + p.rot * -0.35).toFixed(2)} ${PIVOT.tail.x} ${PIVOT.tail.y})`,
          );
        }

        /* ── legs: tuck in flight, reach for landing ─────────────────── */
        if (gLegs.current) {
          gLegs.current.setAttribute('opacity', (0.25 + p.legs * 0.75).toFixed(2));
          gLegs.current.setAttribute(
            'transform',
            `translate(0 ${(p.legs * -7).toFixed(2)}) scale(1 ${(0.35 + p.legs * 0.65).toFixed(2)})`,
          );
        }

        /* ── beak ─────────────────────────────────────────────────────── */
        if (gBeakLow.current) {
          gBeakLow.current.setAttribute(
            'transform',
            `rotate(${(p.beakOpen * 22).toFixed(2)} ${PIVOT.beak.x} ${PIVOT.beak.y})`,
          );
        }

        /* ── eyes & brows ─────────────────────────────────────────────── */
        const lid = Math.max(p.blink, 1 - p.mood * 0.22);
        if (gLidL.current) {
          gLidL.current.setAttribute(
            'transform',
            `translate(0 ${(-14 + lid * 14).toFixed(2)})`,
          );
        }
        if (gLidR.current) {
          gLidR.current.setAttribute(
            'transform',
            `translate(0 ${(-14 + lid * 14).toFixed(2)})`,
          );
        }
        if (gPupil.current) {
          gPupil.current.setAttribute(
            'transform',
            `translate(${(p.eyeX * 2.6).toFixed(2)} ${(p.eyeY * 2.2).toFixed(2)})`,
          );
        }
        if (gBrow.current) {
          gBrow.current.setAttribute(
            'transform',
            `translate(0 ${(-p.mood * 2.4).toFixed(2)}) rotate(${(-p.mood * 7).toFixed(2)} 124 46)`,
          );
        }
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [puppetRef]);

  return (
    <g className={`crow pose-${pose}`} role="img" aria-label="A friendly black crow character">
      <defs>
        <radialGradient id="crowEyeShade" cx="0.4" cy="0.3" r="0.8">
          <stop offset="0%" stopColor="#000000" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.22" />
        </radialGradient>
      </defs>

      <g ref={effectiveArtRef} className="crow-artwork" transform="rotate(0)">
        {/*
          Anchor offset (-82, -143):
          Shifts the 170x150 art coordinates so that the crow's claws (at 82, 143)
          rest exactly at local (0, 0). The parent's translate(x, y) therefore
          plants the claws precisely on the branch or ground!
        */}
        <g className="crow-rig" transform="translate(-82 -143)">
          {/* ── far wing (behind everything) ─────────────────────────── */}
          <g ref={gWingFar} id="tc-wing-far">
            <path
              d="M 88 84 C 70 66 44 58 30 66 C 34 76 44 86 58 92 C 68 96 80 96 88 92 Z"
              fill="#1b2028"
            />
            <path
              d="M 84 88 C 68 76 50 70 38 74"
              stroke="#2f3742"
              strokeWidth={1.6}
              fill="none"
              opacity={0.8}
            />
          </g>

          {/* ── tail ─────────────────────────────────────────────────── */}
          <g ref={gTail} id="tc-tail">
            <path
              d="M 60 86 C 42 82 22 84 10 92 C 20 96 30 100 40 104 C 30 106 22 110 16 114 C 30 116 46 112 58 104 Z"
              fill="#191d24"
            />
            <path
              d="M 56 92 C 42 90 28 92 18 96"
              stroke="#333b46"
              strokeWidth={1.4}
              fill="none"
              opacity={0.7}
            />
            <path
              d="M 54 100 C 42 100 32 102 24 106"
              stroke="#333b46"
              strokeWidth={1.2}
              fill="none"
              opacity={0.6}
            />
          </g>

          {/* ── legs & feet ──────────────────────────────────────────── */}
          <g ref={gLegs} id="tc-legs">
            <path
              d="M 74 118 L 71 136 M 71 136 L 64 140 M 71 136 L 75 141 M 71 136 L 80 139"
              stroke="#e79a1f"
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M 92 120 L 90 138 M 90 138 L 83 142 M 90 138 L 94 143 M 90 138 L 99 141"
              stroke="#d98c14"
              strokeWidth={4}
              strokeLinecap="round"
              fill="none"
            />
          </g>

          {/* ── body + everything attached to it ─────────────────────── */}
          <g ref={gBody} id="tc-body">
            {/* belly shadow */}
            <ellipse cx="80" cy="112" rx="40" ry="18" fill="#101318" opacity={0.35} />

            {/* main body */}
            <path
              d="M 40 100 C 38 74 58 58 84 60 C 106 62 122 74 128 90 C 134 106 126 124 106 130 C 84 136 58 132 46 120 C 41 114 39 108 40 100 Z"
              fill="#2b313b"
            />
            {/* chest light */}
            <path
              d="M 52 96 C 52 78 68 66 88 68 C 104 70 116 80 120 92 C 112 84 98 78 84 80 C 68 82 56 88 52 96 Z"
              fill="#3d4553"
              opacity={0.95}
            />
            {/* blue-black sheen */}
            <ellipse cx="74" cy="84" rx="26" ry="13" fill="#4d586b" opacity={0.5} />
            {/* wing shoulder patch */}
            <ellipse cx="96" cy="92" rx="22" ry="16" fill="#232932" opacity={0.85} />

            {/* neck fluff */}
            <path
              d="M 104 76 C 112 74 120 76 124 82 C 118 84 110 84 104 82 Z"
              fill="#3d4553"
            />

            {/* ── near wing (in front of the body) ───────────────────── */}
            <g ref={gWingNear} id="tc-wing-near">
              <path
                d="M 96 90 C 80 70 54 58 36 62 C 34 74 44 88 60 98 C 74 106 90 106 100 100 Z"
                fill="#242a34"
              />
              {/* feather fingers */}
              <path
                d="M 92 96 C 74 90 56 78 44 66"
                stroke="#3b4451"
                strokeWidth={2}
                fill="none"
                opacity={0.9}
              />
              <path
                d="M 88 100 C 70 96 52 88 40 78"
                stroke="#3b4451"
                strokeWidth={1.6}
                fill="none"
                opacity={0.7}
              />
              <path
                d="M 84 103 C 68 101 54 96 44 90"
                stroke="#3b4451"
                strokeWidth={1.3}
                fill="none"
                opacity={0.55}
              />
              {/* leading-edge highlight */}
              <path
                d="M 96 90 C 80 70 56 60 38 63"
                stroke="#57627a"
                strokeWidth={2.4}
                fill="none"
                opacity={0.6}
              />
            </g>

            {/* ── head group ─────────────────────────────────────────── */}
            <g ref={headReachRef} className="head-reach">
              <g ref={gHead} id="tc-head">
                {/* head */}
                <circle cx="118" cy="62" r="27" fill="#2f3641" />
                {/* forehead light */}
                <path
                  d="M 100 52 C 106 42 122 38 134 46 C 128 44 114 44 106 52 Z"
                  fill="#4a5468"
                  opacity={0.85}
                />
                {/* cheek */}
                <ellipse cx="112" cy="70" rx="12" ry="8" fill="#414b5c" opacity={0.7} />
                {/* head tufts */}
                <path
                  d="M 112 36 C 110 28 114 22 120 20 C 118 26 118 32 120 37 Z"
                  fill="#2b313b"
                />
                <path
                  d="M 120 36 C 121 28 126 24 132 24 C 128 29 126 34 126 38 Z"
                  fill="#333b48"
                />

                {/* eye white */}
                <ellipse cx="124" cy="56" rx="12" ry="12.5" fill="#fffaf2" />
                <ellipse cx="124" cy="56" rx="12" ry="12.5" fill="url(#crowEyeShade)" />

                {/* pupil */}
                <g ref={gPupil} className="pupil-look">
                  <circle cx="126" cy="57" r="6.4" fill="#141821" />
                  <circle cx="128.4" cy="54.4" r="2.3" fill="#ffffff" />
                  <circle cx="123.6" cy="59.6" r="1.1" fill="#cfe6ff" opacity={0.8} />
                </g>

                {/* eyelids (blinking / smiling squint) */}
                <g ref={gLidL}>
                  <path
                    d="M 112 44 A 12 12.5 0 0 1 136 44 L 136 42 A 12 12.5 0 0 0 112 42 Z"
                    fill="#232a34"
                  />
                  <rect x="110" y="30" width="28" height="14" fill="#2f3641" />
                </g>
                <g ref={gLidR}>
                  <path
                    d="M 112 68 A 12 12.5 0 0 0 136 68 L 136 70 A 12 12.5 0 0 1 112 70 Z"
                    fill="#232a34"
                  />
                  <rect x="110" y="68" width="28" height="14" fill="#2f3641" />
                </g>

                {/* brow */}
                <g ref={gBrow}>
                  <path
                    d="M 113 43 C 118 40 130 40 135 43"
                    stroke="#1a1f27"
                    strokeWidth={3.2}
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>

                {/* beak — upper */}
                <path
                  id="tc-beak-upper"
                  d="M 138 68 C 146 70 152 74 154 77 C 150 79 143 79 138 78 Z"
                  fill="url(#beakGrad) #f5a623"
                  stroke="#bd701b"
                  strokeWidth={1.1}
                />
                <path
                  d="M 139 69 C 146 70 151 73 153 76"
                  stroke="#ffd27a"
                  strokeWidth={1.6}
                  fill="none"
                  opacity={0.85}
                />

                {/* beak — lower (rotates around PIVOT.beak to open/close) */}
                <g ref={gBeakLow}>
                  <path
                    d="M 138 78 C 145 79 151 79 153 78 C 151 82 145 84 138 83 Z"
                    fill="url(#beakLowerGrad) #d9860f"
                    stroke="#bd701b"
                    strokeWidth={1}
                  />
                </g>
                {/* nostril */}
                <ellipse cx="142" cy="72" rx="1.4" ry="1" fill="#a35f07" opacity={0.8} />

                {/* carried stone — gripped in the beak tip */}
                {carriedStone && (
                  <g
                    className="carried-stone"
                    data-stone-id={carriedStone.id}
                    transform={`translate(145 79) rotate(${carriedStone.rotation}) scale(${(carriedStone.scale * 0.85).toFixed(3)})`}
                  >
                    <StoneShape variant={carriedStone.variant} />
                  </g>
                )}
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}
