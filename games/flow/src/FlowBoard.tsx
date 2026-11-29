import { begin, endDrag, extend, type FlowState, terminalColor, trace } from '@puzzlebloom/flow-engine';
import { Icon } from '@puzzlebloom/ui';
import {
  type Dispatch,
  type KeyboardEvent,
  type PointerEvent,
  type Ref,
  type SetStateAction,
  useRef,
  useState,
} from 'react';

const SYMBOLS = ['Leaf', 'Sun', 'Drop', 'Flower'] as const;
const SHAPES: Record<(typeof SYMBOLS)[number], string> = {
  Leaf: 'M5 18c-2-6 1-11 14-13-1 11-6 15-12 13M4 20l9-9',
  Sun: 'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4',
  Drop: 'M12 3c2.4 4 6.3 7.8 6.3 11.5a6.3 6.3 0 1 1-12.6 0C5.7 10.8 9.6 7 12 3ZM9 15a3 3 0 0 0 2.1 2.4',
  Flower:
    'M12 8c-2.6-4.8-6.8-2.1-4.3 1.8-5.6-.4-5.6 4.7-.5 4.6-1.9 5 2.9 6.3 4.8 1.8 1.9 4.5 6.7 3.2 4.8-1.8 5.1.1 5.1-5-.5-4.6C18.8 5.9 14.6 3.2 12 8Zm1.4 4a1.4 1.4 0 1 1-2.8 0 1.4 1.4 0 0 1 2.8 0Z',
};
const ARROWS: Record<string, readonly [number, number]> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

interface Stroke {
  id: number;
  start: number;
  sample: number;
  moved: boolean;
}

interface Props {
  ref: Ref<HTMLFieldSetElement>;
  state: FlowState;
  setState: Dispatch<SetStateAction<FlowState>>;
  connected: ReadonlySet<number>;
  complete: boolean;
  guided: boolean;
}

function cellFromPoint(event: PointerEvent<HTMLDivElement>, size: number): number | null {
  const rect = event.currentTarget.getBoundingClientRect();
  const column = Math.floor(((event.clientX - rect.left) / rect.width) * size);
  const row = Math.floor(((event.clientY - rect.top) / rect.height) * size);
  return row >= 0 && column >= 0 && row < size && column < size ? row * size + column : null;
}

function tap(state: FlowState, cell: number): FlowState {
  if (state.active === null) return begin(state, cell);
  const path = state.paths[state.active];
  return path[path.length - 1] === cell ? endDrag(state) : extend(state, cell);
}

export function FlowBoard({ ref, state, setState, connected, complete, guided }: Props) {
  const { size, pairs } = state.puzzle;
  const [focused, setFocused] = useState(pairs[0].a);
  const gesture = useRef<Stroke | null>(null);
  const strokes = Object.entries(state.paths);
  const drawn = new Map(
    strokes.flatMap(([color, path]) => path.map((cell) => [cell, Number(color)] as const)),
  );
  const tips = new Set(strokes.map(([, path]) => path[path.length - 1]));
  const activePath = state.active === null ? [] : state.paths[state.active];
  const coords = (cell: number) => [(cell % size) + 0.5, Math.floor(cell / size) + 0.5] as const;

  const move = (stroke: Stroke, cell: number | null) => {
    if (cell === null || cell === stroke.sample) return;
    const start = stroke.moved ? null : stroke.start;
    stroke.moved = true;
    stroke.sample = cell;
    setState((current) => trace(start === null ? current : begin(endDrag(current), start), cell));
  };

  const cancel = (event: PointerEvent<HTMLDivElement>) => {
    const stroke = gesture.current;
    if (!stroke || stroke.id !== event.pointerId) return;
    gesture.current = null;
    if (stroke.moved) setState(endDrag);
  };

  const moveFocus = (event: KeyboardEvent<HTMLButtonElement>, cell: number) => {
    if (event.key === 'Escape') {
      setState(endDrag);
      return;
    }
    const delta = Object.hasOwn(ARROWS, event.key) ? ARROWS[event.key] : null;
    if (!delta) return;
    event.preventDefault();
    const row = Math.floor(cell / size) + delta[0];
    const column = (cell % size) + delta[1];
    if (row >= 0 && row < size && column >= 0 && column < size) {
      event.currentTarget.parentElement
        ?.querySelector<HTMLButtonElement>(`[data-cell="${row * size + column}"]`)
        ?.focus();
    }
  };

  return (
    <fieldset
      ref={ref}
      className="pb-flow-board"
      aria-label={`Colour paths, ${size} by ${size}`}
      aria-describedby="pb-flow-instruction pb-flow-keyboard"
    >
      <div
        className="pb-flow-squares"
        style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        onPointerDown={(event) => {
          if (complete || gesture.current || !event.isPrimary || event.button !== 0) return;
          const cell = cellFromPoint(event, size);
          if (cell === null) return;
          event.currentTarget.setPointerCapture(event.pointerId);
          gesture.current = { id: event.pointerId, start: cell, sample: cell, moved: false };
        }}
        onPointerMove={(event) => {
          const stroke = gesture.current;
          if (stroke?.id === event.pointerId) move(stroke, cellFromPoint(event, size));
        }}
        onPointerUp={(event) => {
          const stroke = gesture.current;
          if (stroke?.id !== event.pointerId) return;
          const cell = cellFromPoint(event, size);
          move(stroke, cell);
          cancel(event);
          if (!stroke.moved && cell === stroke.start) setState((current) => tap(current, cell));
        }}
        onPointerCancel={cancel}
        onLostPointerCapture={cancel}
      >
        <svg className="pb-flow-lines" viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
          {guided && !complete && (state.paths[0]?.length ?? 0) < 2 ? (
            <g
              className="pb-flow-trail"
              data-colour={0}
              transform={state.paths[0][0] === pairs[0].b ? 'translate(3 0) scale(-1 1)' : undefined}
            >
              <path d="M.94 1.5H1.96" />
              <path d="m1.82 1.3.24.2-.24.2" />
            </g>
          ) : null}
          {strokes.map(([color, path]) => {
            if (path.length < 2) return null;
            const tip = path[path.length - 1];
            const [x, y] = coords(tip);
            return (
              <g key={color} data-colour={color}>
                <polyline points={path.map((cell) => coords(cell).join(',')).join(' ')} />
                {connected.has(Number(color)) ? null : <circle cx={x} cy={y} r=".075" />}
              </g>
            );
          })}
        </svg>
        {Array.from({ length: size * size }, (_, cell) => cell).map((cell) => {
          const terminal = terminalColor(state, cell);
          const colour = terminal ?? drawn.get(cell);
          const linked = terminal !== null && connected.has(terminal);
          const active = activePath[activePath.length - 1] === cell;
          const row = Math.floor(cell / size) + 1;
          const column = (cell % size) + 1;
          const name =
            terminal !== null
              ? `${SYMBOLS[terminal]} end${linked ? ', connected' : active ? ', selected' : ''}`
              : colour === undefined
                ? 'empty'
                : `${SYMBOLS[colour]} path${tips.has(cell) ? ' tip' : ''}${active ? ', selected' : ''}`;

          return (
            <button
              key={cell}
              type="button"
              data-cell={cell}
              data-colour={colour}
              className="pb-flow-cell"
              aria-label={`Row ${row}, column ${column}: ${name}`}
              aria-disabled={complete || undefined}
              data-active={active || undefined}
              data-blocked={state.blocked === cell || undefined}
              data-guided={(guided && !complete && row === 2) || undefined}
              data-hint={
                (guided &&
                  !complete &&
                  terminal === 0 &&
                  !connected.has(0) &&
                  (state.paths[0]?.length ?? 0) < 2) ||
                undefined
              }
              tabIndex={cell === focused ? 0 : -1}
              onFocus={() => setFocused(cell)}
              onKeyDown={(event) => moveFocus(event, cell)}
              onClick={(event) => {
                if (!complete && event.detail === 0) setState((current) => tap(current, cell));
              }}
            >
              {terminal === null ? null : (
                <span className={`pb-flow-marker${linked ? ' is-linked' : ''}`}>
                  <svg viewBox="0 0 24 24" className="pb-flow-symbol" aria-hidden="true">
                    <path d={SHAPES[SYMBOLS[terminal]]} />
                  </svg>
                  {linked ? <Icon className="pb-flow-tick" name="check" size={16} /> : null}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
