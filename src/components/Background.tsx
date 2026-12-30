import { useMemo } from 'react';
import type { Layout, SceneFrame } from '../game/types';

function Cloud({ x, y, s, cls }: { x: number; y: number; s: number; cls: string }) {
  return (
    <g className={`cloud ${cls}`} transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="cloud-inner">
        <ellipse cx={0} cy={0} rx={34} ry={18} fill="#ffffff" />
        <ellipse cx={26} cy={6} rx={26} ry={14} fill="#ffffff" />
        <ellipse cx={-28} cy={7} rx={24} ry={13} fill="#ffffff" />
        <ellipse cx={4} cy={10} rx={40} ry={13} fill="#f2f8ff" />
      <ellipse cx={2} cy={18} rx={31} ry={3.5} fill="#a9d5f2" opacity={0.22} />
      <ellipse cx={-9} cy={-8} rx={16} ry={4} fill="#ffffff" opacity={0.7} />
      </g>
    </g>
  );
}

function Tree({ x, y, s }: { x: number; y: number; s: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M -5 0 C -4 -18 -4 -32 -2 -44 L 4 -44 C 5 -30 5 -16 6 0 Z"
        fill="#8a5a33"
        stroke="#6d4425"
        strokeWidth={1.5}
      />
      <g className="canopy">
        <circle cx={-16} cy={-52} r={20} fill="url(#foliageBack)" />
        <circle cx={18} cy={-54} r={18} fill="url(#foliageFront)" />
        <circle cx={0} cy={-70} r={23} fill="url(#foliageFront)" />
        <circle cx={-6} cy={-76} r={9} fill="#a0d778" opacity={0.72} />
        <circle cx={13} cy={-67} r={6} fill="#8bd06c" opacity={0.55} />
        <path d="M -27 -52 Q -18 -64 -7 -58 M -9 -78 Q -1 -85 7 -77" fill="none" stroke="#b5e28b" strokeWidth={2} strokeLinecap="round" opacity={0.55} />
      </g>
    </g>
  );
}

function Flower({ x, y, c }: { x: number; y: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="flower-stem" d="M 0 0 L 0 -9" stroke="#3f8a35" strokeWidth={1.6} />
      <g transform="translate(0 -12)">
        {[0, 72, 144, 216, 288].map((a) => (
          <circle
            key={a}
            cx={3.4 * Math.cos((a * Math.PI) / 180)}
            cy={3.4 * Math.sin((a * Math.PI) / 180)}
            r={2.6}
            fill={c}
          />
        ))}
        <circle r={2.2} fill="#ffd34d" />
      </g>
    </g>
  );
}

export default function Background({ layout, frame }: { layout: Layout; frame: SceneFrame }) {
  const { groundY } = layout;
  const { x: left, y: top, width: viewW, height: viewH } = frame;
  const right = left + viewW;
  const bottom = top + viewH;

  const decor = useMemo(() => {
    const colors = ['#ff8fb6', '#c592f1', '#ff9d6b', '#f26d9a', '#9fb7ff'];
    const flowers: Array<{ x: number; y: number; c: string }> = [];
    const tufts: Array<{ x: number; y: number }> = [];
    for (let i = 0; i < 11; i++) {
      flowers.push({
        x: left + 24 + ((i * 193 + 61) % (viewW - 48)),
        y: groundY + 26 + ((i * 97) % Math.max(40, bottom - groundY - 56)),
        c: colors[i % colors.length],
      });
    }
    for (let i = 0; i < 14; i++) {
      tufts.push({
        x: left + 12 + ((i * 149 + 37) % (viewW - 24)),
        y: groundY + 14 + ((i * 71 + 23) % Math.max(40, bottom - groundY - 40)),
      });
    }
    return { flowers, tufts };
  }, [left, viewW, bottom, groundY]);

  const sunX = left + viewW * 0.84;
  const skyHeight = groundY - top;

  return (
    <g>
      {/* sky */}
      <rect className="scene-sky" x={left} y={top} width={viewW} height={skyHeight + 24} fill="url(#skyGrad)" />
      <rect x={left} y={top} width={viewW} height={skyHeight + 24} fill="url(#skyHaze)" />

      {/* sun */}
      <g className="sun" transform={`translate(${sunX} ${top + skyHeight * 0.34})`}>
        <circle className="sun-glow" r={72} fill="#ffe89a" opacity={0.22} />
        <circle r={43} fill="#ffd977" />
        <circle r={38} fill="url(#sunGrad)" />
        <path d="M -17 -7 Q -7 -19 4 -15 M 8 14 Q 18 7 22 -5" fill="none" stroke="#fff7d6" strokeWidth={2.2} strokeLinecap="round" opacity={0.52} />
      </g>

      {/* clouds */}
      <Cloud x={left + viewW * 0.16} y={top + skyHeight * 0.3} s={1} cls="c1" />
      <Cloud x={left + viewW * 0.52} y={top + skyHeight * 0.42} s={0.72} cls="c2" />
      <Cloud x={left + viewW * 0.82} y={top + skyHeight * 0.6} s={0.55} cls="c3" />

      {/* A few distant birds add depth without competing with the crow. */}
      <g className="distant-birds" fill="none" stroke="#5387a6" strokeWidth={2} strokeLinecap="round" opacity={0.34}>
        <path d={`M ${left + viewW * 0.68} ${top + skyHeight * 0.26} q 6 -6 12 0 q 6 -6 12 0`} />
        <path d={`M ${left + viewW * 0.73} ${top + skyHeight * 0.3} q 4 -4 8 0 q 4 -4 8 0`} />
      </g>

      {/* distant hills */}
      <path
        d={`M ${left} ${groundY + 4} Q ${left + viewW * 0.22} ${groundY - 74} ${left + viewW * 0.48} ${groundY + 2} Q ${left + viewW * 0.7} ${groundY - 56} ${right} ${groundY + 4} L ${right} ${groundY + 24} L ${left} ${groundY + 24} Z`}
        fill="url(#distantHillGrad)"
      />
      <path
        d={`M ${left} ${groundY + 10} Q ${left + viewW * 0.3} ${groundY - 30} ${left + viewW * 0.62} ${groundY + 8} Q ${left + viewW * 0.82} ${groundY - 18} ${right} ${groundY + 10} L ${right} ${groundY + 30} L ${left} ${groundY + 30} Z`}
        fill="url(#nearHillGrad)"
      />

      {/* trees on the horizon */}
      {layout.mode === 'wide' ? (
        <>
          <Tree x={left + viewW * 0.07} y={groundY + 14} s={1.15} />
          <Tree x={left + viewW * 0.9} y={groundY + 12} s={1.3} />
          <Tree x={left + viewW * 0.79} y={groundY + 6} s={0.8} />
        </>
      ) : (
        <>
          <Tree x={left + viewW * 0.08} y={groundY + 14} s={1.1} />
          <Tree x={left + viewW * 0.92} y={groundY + 10} s={1.25} />
        </>
      )}

      {/* ground */}
      <rect
        className="scene-grass"
        x={left}
        y={groundY + 8}
        width={viewW}
        height={bottom - groundY}
        fill="url(#grassGrad)"
      />
      <path
        d={`M ${left} ${groundY + 10} Q ${left + viewW / 2} ${groundY - 2} ${right} ${groundY + 10} L ${right} ${groundY + 26} L ${left} ${groundY + 26} Z`}
        fill="#7cc155"
      />

      {/* grass tufts */}
      <g stroke="#4c9a3c" strokeWidth={1.8} strokeLinecap="round" fill="none">
        {decor.tufts.map((t, i) => (
          <path
            key={i}
            className={`grass-blade blade-${i % 4}`}
            d={`M ${t.x} ${t.y} q -2 -7 -5 -9 M ${t.x} ${t.y} q 0 -8 1 -11 M ${t.x} ${t.y} q 3 -6 6 -8`}
          />
        ))}
      </g>

      {/* flowers */}
      {decor.flowers.map((f, i) => (
        <g key={i} transform={`translate(${f.x} ${f.y})`}>
          <g className={`flower-flutter flower-${i % 3}`}>
            <Flower x={0} y={0} c={f.c} />
          </g>
        </g>
      ))}
    </g>
  );
}
