import { type BloomState, JAR, TIERS } from '@puzzlebloom/bloom-engine';
import { Button, Icon } from '@puzzlebloom/ui';
import { type CSSProperties, useEffect, useRef, useState } from 'react';
import { BloomCanvas, useHtmlInCanvasProbe } from './BloomCanvas';
import { MergeJuice } from './MergeJuice';
import { useBloom } from './useBloom';
import './bloom.css';

/**
 * The visible header is a back button and a score, which is the right
 * interface and the wrong document. So the heading is real and not drawn.
 */
function GameHeading() {
  return <h1 className="sr-only">Bloom Drop for kids</h1>;
}

interface Props {
  /** Provided by the site shell, so the game never imports the router. */
  onExit?: () => void;
}

/**
 * The DOM rendering path: absolutely positioned circles, one div per bloom.
 * This is the complete game where HTML-in-Canvas is absent, and it is also
 * the a11y DOM for the canvas path (whose fallback content these divs mirror
 * in structure). Scale comes from one CSS variable so both paths size alike.
 */
function BloomDOM({
  state,
  poppedId,
}: {
  state: ReturnType<typeof useBloom>['state'];
  poppedId: number | null;
}) {
  const scale = 'calc(var(--pb-bloom-scale, 1))';
  // Centre on the physics point with the transform ONLY: left/top carry the
  // coordinate, and the CSS translate(-50%,-50%) centres the box on it. The
  // old `- 50%` in left/top was a SECOND centre against the parent's width
  // (170px on the jar), which offset every creature up-left of its physics —
  // the real reason the game read as unplayable with a mouse.
  const pos = (x: number, y: number, d: number): CSSProperties =>
    ({
      left: `calc(${x}px * ${scale})`,
      top: `calc(${y}px * ${scale})`,
      width: `calc(${d}px * ${scale})`,
      height: `calc(${d}px * ${scale})`,
    }) as CSSProperties;
  return (
    <>
      {state.blooms.map((b) => {
        const r = TIERS[b.tier].radius;
        return (
          <span
            key={b.id}
            className={`pb-bloom__tier pb-bloom__tier--${b.tier}${b.id === poppedId ? ' is-popped' : ''}`}
            style={pos(b.x, b.y, r * 2)}
          >
            <img
              src={`/art/bloom/creature-${TIERS[b.tier].name}.png`}
              alt=""
              draggable={false}
              loading="eager"
              decoding="sync"
            />
          </span>
        );
      })}
      {/* The aim preview: same creature art, floating at the pending x. */}
      <span
        className={`pb-bloom__tier pb-bloom__tier--${state.pending.tier} pb-bloom__tier--pending`}
        style={pos(state.pending.x, state.pending.y, TIERS[state.pending.tier].radius * 2)}
      >
        <img
          src={`/art/bloom/creature-${TIERS[state.pending.tier].name}.png`}
          alt=""
          draggable={false}
          loading="eager"
          decoding="sync"
        />
      </span>
    </>
  );
}

function jarHint(state: BloomState) {
  if (state.over) return '';
  if (state.bestTier === 0) {
    if (state.blooms.length === 0) return 'Tap the jar to drop an ant.';
    if (state.blooms.length === 1) return 'Tap again to make a bunny.';
    return 'Match two ants to make a bunny.';
  }
  if (state.bestTier === 1) return 'A bunny! Match two bunnies.';
  if (state.bestTier === 2) return 'A sprout! What grows next?';
  if (state.bestTier === TIERS.length - 1) return 'You grew a crown!';
  return 'Let matching friends touch.';
}

function MergeRecipe({ tier }: { tier: number }) {
  const friend = TIERS[tier].name;
  const result = TIERS[tier + 1]?.name;
  return (
    <div
      className="pb-bloom__recipe"
      role="img"
      aria-label={result ? `${friend} and ${friend} make a ${result}` : 'Crown grown'}
    >
      <img src={`/art/bloom/creature-${friend}.png`} alt="" draggable={false} />
      {result && (
        <>
          <span>+</span>
          <img src={`/art/bloom/creature-${friend}.png`} alt="" draggable={false} />
          <Icon name="arrowRight" size={24} />
          <img
            className="pb-bloom__recipe-result"
            src={`/art/bloom/creature-${result}.png`}
            alt=""
            draggable={false}
          />
        </>
      )}
    </div>
  );
}

export function BloomGame({ onExit }: Props) {
  const { state, aim, drop, restart, combo, celebration, pops } = useBloom();
  const stageRef = useRef<HTMLDivElement>(null);
  const dropButton = useRef<HTMLButtonElement>(null);
  const aiming = useRef<number | null>(null);
  const ignoreClick = useRef(false);
  const firstAnt = state.bestTier === 0 && state.blooms.length === 1 ? state.blooms[0] : undefined;
  // One probe, two consumers: the canvas layer mounts only when the API is
  // there, and the DOM layer hides only then too — never both, never neither.
  const canvasPath = useHtmlInCanvasProbe();
  const comboAlive = combo.count >= 2 && performance.now() < combo.until;
  // The newest bloom pops (squash & spring back, game-feel style): track the
  // id of the last merge-born creature so its img gets the one-shot class.
  const [poppedId, setPoppedId] = useState<number | null>(null);
  const lastMergeId = useRef(0);
  useEffect(() => {
    if (state.merges.length === 0) return;
    // The merged child took state.seq - blooms.length + i … simplest: the
    // freshest id in the jar right after a merge is the popped one.
    const newest = Math.max(...state.blooms.map((b) => b.id));
    if (newest !== lastMergeId.current) {
      lastMergeId.current = newest;
      setPoppedId(newest);
      const clear = setTimeout(() => setPoppedId(null), 320);
      return () => clearTimeout(clear);
    }
  }, [state.merges, state.blooms]);

  // One finger: press aims, lift drops. A tap is that gesture with no slide.
  // Hover-follow was a desktop mouse habit — a child's finger has no hover,
  // and the window listener made the preview wander before they meant to play.
  // Capture keeps a slide that leaves the jar honest: the drop still happens.
  const jarX = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return JAR.width / 2;
    return ((clientX - rect.left) / rect.width) * JAR.width;
  };

  return (
    <div className={`pb-play pb-bloom${state.over ? ' is-over' : ''}`}>
      <GameHeading />
      <header className="pb-play__bar">
        {onExit ? (
          <Button variant="secondary" size="sm" iconLeft="arrowLeft" onClick={onExit}>
            Garden
          </Button>
        ) : null}
        <p className="pb-bloom__score" aria-live="off">
          Score <strong>{state.score}</strong>
        </p>
      </header>

      <div ref={stageRef} className="pb-bloom__stage">
        <div className="pb-bloom__goal">
          <MergeRecipe tier={state.bestTier} />
          <p id="bloom-hint" className="pb-bloom__hint" role="status">
            {jarHint(state)}
          </p>
        </div>
        <button
          ref={dropButton}
          type="button"
          className="pb-bloom__drop"
          aria-label="Drop into the jar"
          aria-describedby="bloom-hint bloom-keys"
          disabled={state.over}
          onPointerDown={(event) => {
            if (!event.isPrimary || event.button !== 0) return;
            event.preventDefault();
            event.currentTarget.setPointerCapture(event.pointerId);
            aiming.current = event.pointerId;
            aim(jarX(event.clientX));
          }}
          onPointerMove={(event) => {
            if (aiming.current !== event.pointerId) return;
            aim(jarX(event.clientX));
          }}
          onPointerUp={(event) => {
            if (aiming.current !== event.pointerId) return;
            aiming.current = null;
            aim(jarX(event.clientX));
            ignoreClick.current = true;
            drop();
            requestAnimationFrame(() => {
              ignoreClick.current = false;
            });
          }}
          onPointerCancel={(event) => {
            if (aiming.current === event.pointerId) aiming.current = null;
          }}
          onKeyDown={(event) => {
            const direction = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
            if (!direction) return;
            event.preventDefault();
            aim(state.pending.x + direction * 14);
          }}
          onClick={() => {
            if (ignoreClick.current) return;
            drop();
          }}
        />
        <BloomCanvas state={state} />
        <div className="pb-bloom__dom-stage" hidden={canvasPath}>
          <BloomDOM state={state} poppedId={poppedId} />
        </div>
        {state.blooms.length === 0 && (
          <svg
            className="pb-bloom__drop-cue"
            viewBox={`0 0 ${JAR.width} ${JAR.height}`}
            aria-hidden="true"
            focusable="false"
          >
            <circle className="pb-bloom__drop-cue-ring" cx={state.pending.x} cy={118} r="16" />
            <path d="M0 90v34m-10-10 10 10 10-10" transform={`translate(${state.pending.x} 0)`} />
          </svg>
        )}
        {firstAnt && (
          <svg
            className="pb-bloom__guide"
            viewBox={`0 0 ${JAR.width} ${JAR.height}`}
            aria-hidden="true"
            focusable="false"
          >
            <line
              x1={firstAnt.x}
              x2={firstAnt.x}
              y1={JAR.inside.top}
              y2={JAR.inside.bottom - TIERS[0].radius * 2}
              strokeDasharray="1 7"
              strokeLinecap="round"
            />
            <ellipse cx={firstAnt.x} cy={JAR.inside.bottom} rx={TIERS[0].radius * 1.7} ry={6} />
          </svg>
        )}
        <MergeJuice merges={state.merges} />

        {/* Score pops: each merge's points float up where it happened. */}
        <div className="pb-bloom__pops" aria-hidden="true">
          {pops.map((pop) => (
            <span
              key={pop.id}
              className="pb-bloom__pop"
              style={
                {
                  left: `calc(${pop.x}px * var(--pb-bloom-scale, 1))`,
                  top: `calc(${pop.y}px * var(--pb-bloom-scale, 1))`,
                } as CSSProperties
              }
            >
              {pop.text}
            </span>
          ))}
        </div>

        {comboAlive ? (
          <p className="pb-bloom__combo" aria-live="polite">
            {combo.count} in a row!
          </p>
        ) : null}

        {celebration ? (
          <div className="pb-bloom__celebrate" aria-hidden="true">
            <span className="pb-bloom__celebrate-creature">
              <img src={`/art/bloom/creature-${TIERS[celebration.tier].name}.png`} alt="" draggable={false} />
            </span>
            <p>You made a {TIERS[celebration.tier].name}!</p>
          </div>
        ) : null}

        {state.over ? (
          <div className="pb-bloom__over" role="status">
            <div className="pb-bloom__over-card">
              <h2>The jar is full</h2>
              <p>
                <strong>{state.score}</strong> points, best bloom a{' '}
                <strong>{TIERS[state.bestTier].name}</strong>.
              </p>
              <p className="pb-bloom__over-note">Every garden ends. Another one is a tap away.</p>
              <div className="pb-bloom__over-actions">
                <button
                  type="button"
                  className="pb-btn pb-btn--loud"
                  onClick={() => {
                    restart();
                    requestAnimationFrame(() => dropButton.current?.focus());
                  }}
                >
                  A new jar
                </button>
                {onExit ? (
                  <button type="button" className="pb-btn" onClick={onExit}>
                    Back to the garden
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <p id="bloom-keys" className="pb-bloom__keys">
        Arrow keys move. Space or Enter drops.
      </p>
    </div>
  );
}
