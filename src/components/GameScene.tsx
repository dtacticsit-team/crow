import type { useThirstyCrow } from '../game/useThirstyCrow';
import { frameFor } from '../game/config';
import Background from './Background';
import Pot from './Pot';
import Crow from './Crow';
import StoneShape from './StoneShape';
import { t, type Language } from '../language';

type Game = ReturnType<typeof useThirstyCrow>;

export default function GameScene({ game, language = 'en' }: { game: Game; language?: Language }) {
  const { layout, refs } = game;
  const frame = frameFor(layout, game.viewport);
  const { pot } = layout;
  const celebrating =
    game.phase === 'celebrating' ||
    game.phase === 'drinking' ||
    game.phase === 'completed';

  return (
    <svg
      className="scene"
      viewBox={`${frame.x} ${frame.y} ${frame.width} ${frame.height}`}
      preserveAspectRatio="xMidYMid meet"
      pointerEvents="none"
      role="group"
      aria-label={t('gameSceneAria', language)}
      data-layout={layout.mode}
      data-phase={game.phase}
    >
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#59b7ec" />
          <stop offset="0.55" stopColor="#8fd3f4" />
          <stop offset="1" stopColor="#d8f1fb" />
        </linearGradient>
        <linearGradient id="grassGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9bd66c" />
          <stop offset="0.44" stopColor="#73bd50" />
          <stop offset="1" stopColor="#3f8f43" />
        </linearGradient>
        <linearGradient id="distantHillGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b9dba0" />
          <stop offset="1" stopColor="#91c47f" />
        </linearGradient>
        <linearGradient id="nearHillGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9bcf78" />
          <stop offset="1" stopColor="#70b85e" />
        </linearGradient>
        <linearGradient id="foliageBack" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#80c768" />
          <stop offset="1" stopColor="#428c45" />
        </linearGradient>
        <linearGradient id="foliageFront" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#9bd978" />
          <stop offset="1" stopColor="#4d9d4a" />
        </linearGradient>
        <radialGradient id="sunGrad" cx="34%" cy="29%" r="75%">
          <stop offset="0" stopColor="#fff7cc" />
          <stop offset="0.68" stopColor="#ffe18b" />
          <stop offset="1" stopColor="#ffc96a" />
        </radialGradient>
        <linearGradient id="potBody" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#984b2b" />
          <stop offset="0.2" stopColor="#c87845" />
          <stop offset="0.47" stopColor="#dc9560" />
          <stop offset="0.72" stopColor="#c57644" />
          <stop offset="1" stopColor="#974729" />
        </linearGradient>
        <linearGradient id="farWingGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#38405a" />
          <stop offset="1" stopColor="#10131d" />
        </linearGradient>
        <radialGradient id="skyHaze" cx="82%" cy="38%" r="70%">
          <stop offset="0" stopColor="#fff2c6" stopOpacity="0.4" />
          <stop offset="0.45" stopColor="#eefaff" stopOpacity="0.15" />
          <stop offset="1" stopColor="#eefaff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bodyGrad" cx="0.38" cy="0.3" r="0.95">
          <stop offset="0" stopColor="#505b79" />
          <stop offset="0.32" stopColor="#35405a" />
          <stop offset="0.74" stopColor="#242a3d" />
          <stop offset="1" stopColor="#141824" />
        </radialGradient>
        <radialGradient id="headGrad" cx="0.42" cy="0.28" r="0.95">
          <stop offset="0" stopColor="#626e8e" />
          <stop offset="0.32" stopColor="#404b6b" />
          <stop offset="0.72" stopColor="#282e43" />
          <stop offset="1" stopColor="#171b28" />
        </radialGradient>
        <linearGradient id="featherGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#687495" />
          <stop offset="0.4" stopColor="#353d58" />
          <stop offset="1" stopColor="#191d2b" />
        </linearGradient>
        <linearGradient id="wingGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#30364d" />
          <stop offset="1" stopColor="#13151f" />
        </linearGradient>
        <linearGradient id="tailGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#10121c" />
          <stop offset="1" stopColor="#2c3147" />
        </linearGradient>
        <radialGradient id="irisGrad" cx="0.4" cy="0.35" r="0.9">
          <stop offset="0" stopColor="#b06a2c" />
          <stop offset="0.7" stopColor="#8a4b1f" />
          <stop offset="1" stopColor="#5b3010" />
        </radialGradient>
        <linearGradient id="stoneGrad" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#c3c8d1" />
          <stop offset="1" stopColor="#7d828e" />
        </linearGradient>
        <linearGradient id="beakGrad" x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#ffe38a" />
          <stop offset="0.45" stopColor="#ffc34d" />
          <stop offset="1" stopColor="#ee971f" />
        </linearGradient>
        <linearGradient id="beakLowerGrad" x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#fbb13a" />
          <stop offset="1" stopColor="#d9801c" />
        </linearGradient>
      </defs>

      <Background layout={layout} frame={frame} />

      <Pot
        pot={pot}
        waterLevel={game.waterLevel}
        pileStones={game.collectedStones}
        fallingStone={game.falling}
        waterRectRef={refs.waterRectRef}
        waterSurfaceRef={refs.waterSurfaceRef}
        waterGlintRef={refs.waterGlintRef}
        fallingRockRef={refs.fallingRockRef}
        splashRef={refs.splashRef}
      />

      <ellipse
        ref={refs.crowShadowRef}
        className="crow-shadow"
        cx={layout.crowRest.x}
        cy={layout.crowRest.y + 4}
        rx={32}
        ry={7}
        fill="#1d3927"
        opacity={0.28}
      />

      {/* stone ground shadows (stay on the ground during pickup) */}
      <g key={`shadows-${game.resetKey}`}>
        {layout.stones.map(
          (s) =>
            !game.removedIds.has(s.id) && (
              <ellipse
                key={s.id}
                cx={s.x + 1}
                cy={s.y + 11 * s.scale}
                rx={16 * s.scale}
                ry={4.2 * s.scale}
                fill="#143612"
                opacity={0.26}
              />
            ),
        )}
      </g>

      {/* ground stones — remounted on replay to clear imperative tweens */}
      <g key={`stones-${game.resetKey}`}>
        {layout.stones.map(
          (s) =>
            !game.removedIds.has(s.id) && (
              <g
                key={s.id}
                data-ground-stone={s.id}
                ref={(el) => {
                  if (el) refs.stoneRefs.current.set(s.id, el);
                  else refs.stoneRefs.current.delete(s.id);
                }}
                transform={`translate(${s.x} ${s.y}) rotate(${s.rotation}) scale(${s.scale})`}
              >
                <StoneShape variant={s.variant} />
              </g>
            ),
        )}
      </g>

      {/* the crow (imperatively positioned) */}
      <g
        ref={refs.crowRef}
        className="crow-position"
        transform={`translate(${layout.crowRest.x} ${layout.crowRest.y}) scale(1 1)`}
      >
        <Crow
          pose={game.pose}
          carriedStone={game.carriedStone}
          artRef={refs.crowArtRef}
          headRef={refs.headRef}
          headReachRef={refs.headReachRef}
          puppetRef={refs.puppetRef}
        />
      </g>

      {/* celebration sparkles */}
      {celebrating && (
        <g
          className="sparkles"
          transform={`translate(${pot.cx} ${pot.topY - 46})`}
        >
          {[
            [-86, -20, 1],
            [-48, -58, 0.7],
            [8, -76, 1.1],
            [62, -50, 0.8],
            [94, -8, 1],
            [-14, -30, 0.6],
          ].map(([x, y, s], i) => (
            <path
              key={i}
              className={`spark sp${i % 3}`}
              transform={`translate(${x} ${y}) scale(${s})`}
              d="M 0 -9 L 2.4 -2.4 L 9 0 L 2.4 2.4 L 0 9 L -2.4 2.4 L -9 0 L -2.4 -2.4 Z"
              fill="#ffd94d"
              stroke="#f5a623"
              strokeWidth={0.8}
            />
          ))}
        </g>
      )}

      {/* interactive hit layer — generous touch targets */}
      <g key={`hits-${game.resetKey}`}>
        {layout.stones.map(
          (s) =>
            !game.removedIds.has(s.id) && (
              <circle
                key={s.id}
                className={`stone-hit${game.locked || game.completed ? ' disabled' : ''}`}
                data-stone-id={s.id}
                cx={s.x}
                cy={s.y}
                r={Math.max(layout.hitRadius, 24 / frame.scale)}
                fill="transparent"
                pointerEvents={game.locked || game.completed ? 'none' : 'all'}
                role="button"
                aria-label={`${t('pickUpStone', language)} ${Number(s.id.split('-')[1]) + 1}`}
                aria-disabled={game.locked || game.completed}
                tabIndex={game.locked || game.completed ? -1 : 0}
                onClick={() => game.selectStone(s.id)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    game.selectStone(s.id);
                  }
                }}
              />
            ),
        )}
      </g>
    </svg>
  );
}
