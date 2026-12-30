/**
 * Cartoon stone artwork, centered on (0,0), radius ≈ 14 units.
 * The same component renders the stone on the ground, carried in the
 * beak, falling into the pot and resting in the pile — so a rock never
 * changes identity mid-sequence.
 */

const BODIES = [
  'M-14 2 C-15 -7 -9 -13 0 -13.5 C 9 -14 15 -7 14 1 C 13 8 7 12 -1 12 C -8 12 -13 9 -14 2 Z',
  'M-13 4 L-11.5 -6 L-3 -12 L 7 -11 L 13 -2 L 11 7 L 2 11 L -8 10 Z',
  'M-16 5 C-16 -3 -9 -9.5 0 -10 C 10 -10.5 16 -4 15 3 C 14 9 6 11.5 -2 11.5 C -9 11.5 -15.5 10 -16 5 Z',
  'M-10 8 C-14 0 -12 -9 -4 -13 C 4 -16 11 -11 12 -3 C 13 5 9 12 1 13 C -4 13.5 -8 12 -10 8 Z',
];

const CRACKS = [
  'M-4 -4 L 2 0 L 0 6',
  'M 4 -6 L 1 -1 L 5 3',
  'M-6 -2 L-1 2 M 5 -3 L 8 2',
  'M-2 -6 L 1 0 L -2 5',
];

interface Props {
  variant: 0 | 1 | 2 | 3;
}

export default function StoneShape({ variant }: Props) {
  return (
    <g>
      <path
        d={BODIES[variant]}
        fill="url(#stoneGrad)"
        stroke="#565b66"
        strokeWidth={1.4}
        strokeLinejoin="round"
      />
      <ellipse
        cx={-4}
        cy={-5.5}
        rx={5.5}
        ry={3}
        fill="#e7eaf0"
        opacity={0.65}
        transform="rotate(-18)"
      />
      <path
        d={CRACKS[variant]}
        fill="none"
        stroke="#6a6f7a"
        strokeWidth={1}
        strokeLinecap="round"
        opacity={0.7}
      />
    </g>
  );
}
