import {
  createFlow,
  FILLINGS,
  type FlowState,
  isComplete,
  isConnected,
  PUZZLES,
  terminalColor,
} from '@puzzlebloom/flow-engine';
import { Button, chime, Icon } from '@puzzlebloom/ui';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FlowBoard } from './FlowBoard';
import './flow.css';

const FIRST_PATH_MS = 4000;
const GUIDE = [
  { title: 'Connect the leaves', instruction: 'Tap the glowing leaf, then the squares beside it.' },
  { title: 'Make room for two paths', instruction: 'Join matching shapes without crossing paths.' },
  { title: 'Fill the garden', instruction: 'Join matching shapes. Cover every square without crossing.' },
] as const;

function firstPathOpening(state: FlowState, guided: boolean, complete: boolean): number | null {
  if (!guided || complete) return null;
  const forward = FILLINGS[0][0];
  const reverse = [...forward].reverse();
  const path = state.paths[0] ?? [];
  if (state.active === null) return path[0] ?? forward[0];
  const last = path[path.length - 1];
  const route = path[0] === reverse[0] ? reverse : forward;
  const i = route.indexOf(last);
  if (i < 0 || i >= route.length - 1) return null;
  return route[i + 1];
}

function openingLesson(opening: number | null, state: FlowState): string {
  if (opening === null) return 'One pair to connect.';
  return terminalColor(state, opening) === null ? 'Tap the glowing square.' : 'Tap the glowing leaf.';
}

interface Props {
  onExit?: () => void;
}

export function FlowPathsGame({ onExit }: Props) {
  const [index, setIndex] = useState(0);
  const [state, setState] = useState(() => createFlow(0));
  const [celebrating, setCelebrating] = useState(false);
  const boardRef = useRef<HTMLFieldSetElement>(null);
  const focusOnDeal = useRef(false);
  const previousCount = useRef(0);
  const { pairs, fillAll, size } = state.puzzle;
  const connected = new Set(pairs.filter((pair) => isConnected(state, pair)).map((pair) => pair.color));
  const count = connected.size;
  const filled = new Set([...pairs.flatMap(({ a, b }) => [a, b]), ...Object.values(state.paths).flat()]).size;
  const complete = count === pairs.length && isComplete(state);
  const guided = index === 0;
  const opening = firstPathOpening(state, guided, complete);
  const { title, instruction } = GUIDE[Math.min(index, GUIDE.length - 1)];
  const lastPuzzle = index === PUZZLES.length - 1;

  let message = index === 0 ? openingLesson(opening, state) : `${count} of ${pairs.length} paths connected.`;
  if (state.blocked !== null) message = 'Go around the other path.';
  else if (complete) message = count === 1 ? 'Path connected!' : 'All paths connected!';
  else if (count === pairs.length) message = 'Now fill the empty squares.';

  useEffect(() => {
    if (count > previousCount.current) chime(complete ? 0.85 : 0.55, 0.07);
    previousCount.current = count;
  }, [complete, count]);

  useEffect(() => {
    if (!(guided && complete)) {
      setCelebrating(false);
      return;
    }
    setCelebrating(true);
    const clear = window.setTimeout(() => setCelebrating(false), FIRST_PATH_MS);
    return () => window.clearTimeout(clear);
  }, [complete, guided]);

  useLayoutEffect(() => {
    if (focusOnDeal.current) {
      focusOnDeal.current = false;
      boardRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus();
    }
  });

  const deal = (next: number) => {
    setIndex(next);
    setState(createFlow(next));
  };

  return (
    <div className="pb-play pb-flow">
      <header className="pb-flow__header">
        {onExit ? (
          <Button
            className="pb-flow__back"
            iconLeft="arrowLeft"
            aria-label="Back to the garden"
            onClick={onExit}
          />
        ) : null}
        <h1>
          Flow Paths<span className="sr-only"> for kids</span>
        </h1>
      </header>
      <div className="pb-flow__play">
        <div className="pb-flow__guide">
          <h2>{title}</h2>
          <p id="pb-flow-instruction">{instruction}</p>
          <p id="pb-flow-keyboard" className="sr-only">
            Move with the arrow keys. Press Enter or Space to start a path and add squares. Press the tip
            again or press Escape to put down the path.
          </p>
        </div>
        <FlowBoard
          key={index}
          ref={boardRef}
          state={state}
          setState={setState}
          connected={connected}
          complete={complete}
          guided={guided}
          opening={opening}
        />
        <div className="pb-flow__outcome">
          <p className={`pb-flow__status${complete ? ' is-complete' : ''}`} role="status">
            {complete ? <Icon name="check" /> : null}
            {message}
          </p>
          {fillAll ? (
            <p className="pb-flow__spaces">
              {filled} of {size * size} squares filled
            </p>
          ) : null}
          {complete ? (
            <Button
              className="pb-flow__next"
              variant="primary"
              size="sm"
              iconRight={lastPuzzle ? 'redo' : 'arrowRight'}
              onClick={() => {
                focusOnDeal.current = true;
                deal(lastPuzzle ? index : index + 1);
              }}
            >
              {lastPuzzle ? 'Try again' : 'Next puzzle'}
            </Button>
          ) : null}
        </div>
        <div className="pb-flow__controls">
          <label className="pb-flow__picker">
            Puzzle
            <select value={index + 1} onChange={(event) => deal(Number(event.currentTarget.value) - 1)}>
              {PUZZLES.map(({ size: width, pairs: puzzlePairs }, position) => (
                <option key={`${width}:${puzzlePairs[0].a}:${puzzlePairs[0].b}`} value={position + 1}>
                  {position + 1} ({width}×{width})
                </option>
              ))}
            </select>
          </label>
          <Button variant="quiet" size="sm" iconLeft="redo" onClick={() => deal(index)}>
            Clear the paths
          </Button>
        </div>
      </div>
      {celebrating && complete ? (
        <div className="pb-flow__celebrate" aria-hidden="true">
          <p>Path connected!</p>
        </div>
      ) : null}
    </div>
  );
}
