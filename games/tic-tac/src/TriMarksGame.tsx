import { createTic, play, softMove } from '@puzzlebloom/tic-tac-engine';
import { Button, chime, GardenCreature, Icon } from '@puzzlebloom/ui';
import { useEffect, useState } from 'react';
import './tic-tac.css';

const FIRST_MARK_MS = 4000;
const OPENING_CELL = 4;

function openingLesson(firstMark: boolean, celebrating: boolean, turn: 1 | 2): string {
  if (celebrating && firstMark) return 'You planted a sprout!';
  if (!firstMark) return 'Tap the glowing square.';
  if (turn === 2) return 'The bird is thinking.';
  return 'Tap an empty square. Three in a line finishes the garden.';
}

interface Props {
  onExit?: () => void;
}

export function TriMarksGame({ onExit }: Props) {
  const [state, setState] = useState(createTic);
  const [firstMark, setFirstMark] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  useEffect(() => {
    if (state.winner !== 0 || state.turn !== 2) return;
    const id = window.setTimeout(() => {
      setState((s) => {
        if (s.winner !== 0 || s.turn !== 2) return s;
        const move = softMove(s);
        const next = play(s, move);
        chime(next.winner !== 0 ? 0.75 : 0.4);
        return next;
      });
    }, 420);
    return () => window.clearTimeout(id);
  }, [state.turn, state.winner]);

  useEffect(() => {
    if (!firstMark) {
      setCelebrating(false);
      return;
    }
    setCelebrating(true);
    const clear = window.setTimeout(() => setCelebrating(false), FIRST_MARK_MS);
    return () => window.clearTimeout(clear);
  }, [firstMark]);

  const onCell = (index: number) => {
    if (state.winner !== 0 || state.turn !== 1) return;
    const next = play(state, index);
    if (next === state) return;
    chime(next.winner !== 0 ? 0.75 : 0.32);
    setFirstMark(true);
    setState(next);
  };

  return (
    <div className="pb-play pb-tri">
      <h1 className="sr-only">Tri-marks for kids</h1>
      <header className="pb-play__bar">
        {onExit ? (
          <button type="button" className="pb-back" onClick={onExit} aria-label="Back to the garden">
            <Icon name="arrowLeft" size={20} />
          </button>
        ) : null}
        <div className="pb-play__meta">
          <span className="pb-play__level">Tri-marks</span>
        </div>
      </header>
      <p className="pb-tri__lesson" role="status">
        {openingLesson(firstMark, celebrating, state.turn)}
      </p>
      <div className="pb-play__body">
        {/* biome-ignore lint/a11y/useSemanticElements: ARIA grid is the sanctioned pattern for an interactive board; a <table> cannot take turns */}
        <div
          className="pb-tri-board"
          style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}
          role="grid"
          aria-label="Tri-marks, three by three"
        >
          {state.board.map((mark, index) => (
            // biome-ignore lint/a11y/useSemanticElements: a mark is a button in an ARIA grid, not a table cell
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: the index is the cell
              key={index}
              type="button"
              role="gridcell"
              className={`pb-tri-cell${!firstMark && index === OPENING_CELL ? ' is-opening' : ''}`}
              aria-label={mark === 0 ? 'Empty' : mark === 1 ? 'Sun' : 'Sky'}
              onClick={() => onCell(index)}
              disabled={mark !== 0 || state.winner !== 0 || state.turn !== 1}
            >
              {mark === 0 ? null : <GardenCreature name={mark === 1 ? 'sprout' : 'bird'} />}
            </button>
          ))}
        </div>
        <aside className="pb-play__side">
          {firstMark ? (
            <p className="pb-calm-note">
              You are the sprout. Three in a line — across, down or diagonal — and the garden is yours.
            </p>
          ) : null}
          <Button variant="quiet" size="sm" block iconLeft="sparkle" onClick={() => setState(createTic())}>
            Another round
          </Button>
        </aside>
      </div>
      {celebrating && firstMark && state.winner === 0 ? (
        <div className="pb-tri__celebrate" aria-hidden="true">
          <p>You planted a sprout!</p>
        </div>
      ) : null}
      {state.winner !== 0 ? (
        <div className="pb-win" role="dialog" aria-modal="true" aria-labelledby="pb-tri-win">
          <div className="pb-win__card">
            <h2 id="pb-tri-win" className="pb-win__title">
              {state.winner === 'draw'
                ? 'A drawn garden'
                : state.winner === 1
                  ? 'Three suns in a line'
                  : 'The sky lined up three'}
            </h2>
            <p className="pb-win__sub">Another round is one tap away.</p>
            <div className="pb-win__actions">
              <Button variant="primary" size="md" iconLeft="play" onClick={() => setState(createTic())}>
                Another round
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
