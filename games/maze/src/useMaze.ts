import {
  type Dir,
  generateMaze,
  hint,
  isSolved,
  type MazeState,
  move,
  neighbor,
} from '@puzzlebloom/maze-engine';
import { chime } from '@puzzlebloom/ui';
import { useCallback, useRef, useState } from 'react';

type Span = '6' | '8' | '10';

interface Board {
  span: Span;
  seed: number;
  state: MazeState;
  firstStep: boolean;
  nudge: Dir | null;
}

function fresh(span: Span, seed: number, honest: boolean): Board {
  const n = Number(span);
  return {
    span,
    seed,
    state: generateMaze(n, n, seed),
    firstStep: honest,
    nudge: null,
  };
}

export interface MazeGameState {
  span: Span;
  seed: number;
  state: MazeState;
  firstStep: boolean;
  nudge: Dir | null;
  openingDir: Dir | null;
  openingIndex: number | null;
  solved: boolean;
  deal: (next: Span, nextSeed: number) => void;
  go: (dir: Dir) => void;
  askHint: () => void;
}

export function useMaze(): MazeGameState {
  const [board, setBoard] = useState<Board>(() => fresh('8', 1 + Math.floor(Math.random() * 10000), false));
  const boardRef = useRef(board);
  boardRef.current = board;

  const deal = useCallback((next: Span, nextSeed: number) => {
    setBoard((current) => fresh(next, nextSeed, current.firstStep));
  }, []);

  const go = useCallback((dir: Dir) => {
    const current = boardRef.current;
    const next = move(current.state, dir);
    if (next === current.state) return;
    chime(isSolved(next) ? 0.85 : 0.28);
    setBoard({ ...current, state: next, firstStep: true, nudge: null });
  }, []);

  const askHint = useCallback(() => {
    setBoard((current) => ({ ...current, nudge: hint(current.state) }));
  }, []);

  const openingDir = board.firstStep ? null : hint(board.state);
  const openingIndex = openingDir ? neighbor(board.state, openingDir) : null;

  return {
    span: board.span,
    seed: board.seed,
    state: board.state,
    firstStep: board.firstStep,
    nudge: board.nudge,
    openingDir,
    openingIndex,
    solved: isSolved(board.state),
    deal,
    go,
    askHint,
  };
}
