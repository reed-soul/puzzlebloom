import type { Size } from '@puzzlebloom/sliding-engine';
import { Button, bloomCreature, GardenCreature, Icon, Segmented } from '@puzzlebloom/ui';
import { useEffect, useState } from 'react';
import { useSliding } from './useSliding';
import './sliding.css';

const FIRST_SLIDE_MS = 4000;

const SIZES: Array<{ value: Size; label: string; hint: string }> = [
  { value: 3, label: '3×3', hint: 'Eight tiles' },
  { value: 4, label: '4×4', hint: 'Fifteen tiles' },
];

function openingLesson(firstSlide: boolean, celebrating: boolean, solved: boolean): string {
  if (celebrating && firstSlide) return 'The tile slid!';
  if (!firstSlide) return 'Tap a glowing tile.';
  if (solved) return 'The picture sits still.';
  return 'Tap a friend next to the empty square.';
}

interface Props {
  onExit?: () => void;
}

export function SlidingGame({ onExit }: Props) {
  const { size, seed, state, firstSlide, openingTiles, solved, deal, slideTile } = useSliding();
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    if (!firstSlide) {
      setCelebrating(false);
      return;
    }
    setCelebrating(true);
    const clear = window.setTimeout(() => setCelebrating(false), FIRST_SLIDE_MS);
    return () => window.clearTimeout(clear);
  }, [firstSlide]);

  return (
    <div className="pb-play pb-slide">
      <h1 className="sr-only">Sliding Garden for kids</h1>
      <header className="pb-play__bar">
        {onExit ? (
          <button type="button" className="pb-back" onClick={onExit} aria-label="Back to the garden">
            <Icon name="arrowLeft" size={20} />
          </button>
        ) : null}
        <div className="pb-play__meta">
          <span className="pb-play__level">Sliding Garden</span>
          <span className="pb-play__clock">{state.moves} slides</span>
        </div>
      </header>
      <p className="pb-slide__lesson" role="status">
        {openingLesson(firstSlide, celebrating, solved)}
      </p>
      <div className="pb-play__body">
        {/* biome-ignore lint/a11y/useSemanticElements: ARIA grid is the sanctioned pattern for an interactive board; a <table> cannot slide tiles */}
        <div
          className="pb-slide-board"
          style={{ gridTemplateColumns: `repeat(${state.size}, 1fr)` }}
          role="grid"
          aria-label={`Sliding puzzle, ${state.size} by ${state.size}`}
        >
          {state.tiles.map((tile, index) => (
            // biome-ignore lint/a11y/useSemanticElements: a tile is a button in an ARIA grid, not a table cell
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: the index is the slot on a fixed board
              key={index}
              type="button"
              role="gridcell"
              className={`pb-slide-cell${tile === 0 ? ' is-empty' : ''}${openingTiles.includes(index) ? ' is-opening' : ''}`}
              onClick={() => slideTile(index)}
              disabled={tile === 0 || solved}
              aria-label={tile === 0 ? 'Empty square' : `Tile ${tile}`}
            >
              {tile === 0 ? null : (
                <>
                  <GardenCreature name={bloomCreature(tile - 1)} />
                  {state.size === 4 ? <span className="pb-slide-num">{tile}</span> : null}
                </>
              )}
            </button>
          ))}
        </div>
        <aside className="pb-play__side">
          {firstSlide ? <p className="pb-calm-note">Keep sliding until every creature is home.</p> : null}
          <Segmented
            label="Board size"
            value={String(size)}
            options={SIZES.map((option) => ({ ...option, value: String(option.value) }))}
            onChange={(value) => deal(Number(value) as Size, seed + 1)}
            size="sm"
          />
          <Button variant="quiet" size="sm" block iconLeft="sparkle" onClick={() => deal(size, seed + 1)}>
            Another scramble
          </Button>
        </aside>
      </div>
      {celebrating && firstSlide && !solved ? (
        <div className="pb-slide__celebrate" aria-hidden="true">
          <p>The tile slid!</p>
        </div>
      ) : null}
      {solved ? (
        <div className="pb-win" role="dialog" aria-modal="true" aria-labelledby="pb-slide-win">
          <div className="pb-win__card">
            <h2 id="pb-slide-win" className="pb-win__title">
              The picture sits still
            </h2>
            <p className="pb-win__sub">That took {state.moves} slides.</p>
            <div className="pb-win__actions">
              <Button variant="primary" size="md" iconLeft="play" onClick={() => deal(size, seed + 1)}>
                Another scramble
              </Button>
              {onExit ? (
                <Button variant="secondary" size="md" iconLeft="arrowLeft" onClick={onExit}>
                  Back to the garden
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
