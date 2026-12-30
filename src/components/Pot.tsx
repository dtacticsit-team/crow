import type { RefObject } from 'react';
import type { PotGeom, StoneDef } from '../game/types';
import { PILE_SLOTS, potPaths, waterYFor } from '../game/config';
import StoneShape from './StoneShape';

interface Props {
  pot: PotGeom;
  /** committed water level in % (imperative tween overrides mid-rise) */
  waterLevel: number;
  /** stones already deposited, in order */
  pileStones: StoneDef[];
  /** the stone currently falling into the pot (rendered inside the clip) */
  fallingStone: { stone: StoneDef; x: number; y: number } | null;
  waterRectRef: RefObject<SVGRectElement | null>;
  waterSurfaceRef: RefObject<SVGEllipseElement | null>;
  waterGlintRef: RefObject<SVGGElement | null>;
  fallingRockRef: RefObject<SVGGElement | null>;
  splashRef: RefObject<SVGGElement | null>;
}

export default function Pot({
  pot,
  waterLevel,
  pileStones,
  fallingStone,
  waterRectRef,
  waterSurfaceRef,
  waterGlintRef,
  fallingRockRef,
  splashRef,
}: Props) {
  const { cx, topY } = pot;
  const paths = potPaths(pot);
  const waterY = waterYFor(pot, waterLevel);

  return (
    <g className="water-pot">
      <defs>
        {/* interior + a column above the opening, so the rock stays
            visible from the beak all the way down to the water */}
        <clipPath id="potClip">
          <path d={paths.inner} />
          <rect x={cx - 40} y={0} width={80} height={topY + 24} />
        </clipPath>
        <clipPath id="potBodyClip">
          <path d={paths.outer} />
        </clipPath>
        <linearGradient id="potInner" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#49200e" />
          <stop offset="0.54" stopColor="#652e13" />
          <stop offset="1" stopColor="#36190e" />
        </linearGradient>
        <linearGradient id="waterGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#83dcf1" />
          <stop offset="0.18" stopColor="#46b8df" />
          <stop offset="1" stopColor="#2877ad" />
        </linearGradient>
        <linearGradient id="potGlaze" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe0a6" stopOpacity="0.7" />
          <stop offset="1" stopColor="#ffe0a6" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* ground contact shadow */}
      <ellipse
        cx={cx}
        cy={pot.baseY + 6}
        rx={104}
        ry={14}
        fill="#143612"
        opacity={0.3}
      />

      {/* pot body */}
      <path
        d={paths.outer}
        fill="url(#potBody)"
        stroke="#7c3c1c"
        strokeWidth={2.5}
        strokeLinejoin="round"
      />
      <g clipPath="url(#potBodyClip)" aria-hidden="true">
        <path
          d={`M ${cx - 74} ${topY + 26} Q ${cx - 84} ${topY + 86} ${cx - 60} ${topY + 150}`}
          fill="none"
          stroke="url(#potGlaze)"
          strokeWidth={24}
          opacity={0.56}
        />
        {[
          [-56, 42, 2.3], [-72, 68, 1.4], [59, 52, 1.9], [71, 88, 1.4],
          [-62, 126, 1.6], [53, 143, 2], [-37, 174, 1.6], [30, 35, 1.2],
          [82, 112, 1.2], [-81, 103, 1],
        ].map(([dx, dy, radius], i) => (
          <circle key={i} cx={cx + dx} cy={topY + dy} r={radius} fill="#743d28" opacity={i % 2 ? 0.18 : 0.24} />
        ))}
        <path d={`M ${cx - 24} ${topY + 60} q 12 -6 25 0 M ${cx - 19} ${topY + 68} q 13 -5 29 0 M ${cx + 22} ${topY + 128} q 8 -4 17 0`} fill="none" stroke="#f3ba82" strokeWidth={1.2} opacity={0.3} />
      </g>
      {/* painted band */}
      <path
        d={`M ${cx - 93} ${topY + 88} Q ${cx} ${topY + 104} ${cx + 93} ${topY + 88}`}
        fill="none"
        stroke="#8a4520"
        strokeWidth={7}
        opacity={0.5}
      />
      <path
        d={`M ${cx - 90} ${topY + 76} Q ${cx} ${topY + 91} ${cx + 90} ${topY + 76}`}
        fill="none"
        stroke="#f2b07e"
        strokeWidth={3}
        opacity={0.55}
      />

      {/* rim (back) + dark opening */}
      <ellipse
        cx={cx}
        cy={topY}
        rx={62}
        ry={13}
        fill="#c4703d"
        stroke="#7c3c1c"
        strokeWidth={2.2}
      />
      <ellipse cx={cx} cy={topY + 1} rx={49} ry={8.5} fill="#2f150a" />
      <ellipse cx={cx} cy={topY - 1.5} rx={57} ry={9.3} fill="none" stroke="#f2bd88" strokeWidth={1.5} opacity={0.62} />

      {/* interior cutaway */}
      <path d={paths.inner} fill="url(#potInner)" />

      {/* everything inside the pot is clipped to the interior */}
      <g clipPath="url(#potClip)">
        {/* deposited stone pile */}
        {pileStones.map((s, i) => {
          const slot = PILE_SLOTS[Math.min(i, PILE_SLOTS.length - 1)];
          return (
            <g
              key={s.id}
              transform={`translate(${cx + slot.x} ${topY + slot.y}) rotate(${s.rotation}) scale(${(s.scale * 0.72).toFixed(3)})`}
              opacity={0.92}
            >
              <StoneShape variant={s.variant} />
            </g>
          );
        })}

        {/* water body */}
        <rect
          ref={waterRectRef}
          className="water-fill"
          x={cx - 96}
          y={waterY}
          width={192}
          height={pot.baseY - waterY + 10}
          fill="url(#waterGrad)"
          opacity={0.82}
        />
        {/* water surface */}
        <ellipse
          ref={waterSurfaceRef}
          className="water-surface"
          cx={cx}
          cy={waterY}
          rx={92}
          ry={8.5}
          fill="#b9edf7"
          opacity={0.95}
        />
        <g ref={waterGlintRef} className="water-glints" transform={`translate(0 ${waterY})`}>
          <path d={`M ${cx - 40} 25 q 13 -4 26 0 M ${cx + 17} 36 q 9 -3 20 0`} />
          <circle className="water-bubble bubble-a" cx={cx - 20} cy={56} r={2.2} />
          <circle className="water-bubble bubble-b" cx={cx + 27} cy={82} r={1.5} />
        </g>

        {/* the falling rock — same artwork, same identity */}
        {fallingStone && (
          <g
            ref={fallingRockRef}
            className="falling-stone"
            data-stone-id={fallingStone.stone.id}
            transform={`translate(${fallingStone.x} ${fallingStone.y})`}
          >
            <g
              transform={`rotate(${fallingStone.stone.rotation}) scale(${(fallingStone.stone.scale * 0.82).toFixed(3)})`}
            >
              <StoneShape variant={fallingStone.stone.variant} />
            </g>
          </g>
        )}

        {/* splash + ripples (positioned imperatively, CSS-animated) */}
        <g ref={splashRef} className="splash">
          <ellipse className="ripple r1" cx={0} cy={0} rx={12} ry={3} />
          <ellipse className="ripple r2" cx={0} cy={0} rx={8} ry={2.2} />
          <ellipse className="ripple r3" cx={0} cy={0} rx={5} ry={1.6} />
          <circle className="drop d1" cx={0} cy={0} r={3.4} />
          <circle className="drop d2" cx={0} cy={0} r={2.6} />
          <circle className="drop d3" cx={0} cy={0} r={3} />
          <circle className="drop d4" cx={0} cy={0} r={2.2} />
          <circle className="drop d5" cx={0} cy={0} r={2.8} />
        </g>
      </g>

      {/* front rim band — the rock passes behind this */}
      <path
        d={paths.rimFront}
        fill="#b96436"
        stroke="#7c3c1c"
        strokeWidth={1.6}
        strokeLinejoin="round"
      />

      {/* wall sheen */}
      <path
        d={`M ${cx - 78} ${topY + 52} C ${cx - 88} ${topY + 80} ${cx - 86} ${topY + 120} ${cx - 72} ${topY + 155}`}
        fill="none"
        stroke="#f6c396"
        strokeWidth={7}
        strokeLinecap="round"
        opacity={0.4}
      />
    </g>
  );
}
