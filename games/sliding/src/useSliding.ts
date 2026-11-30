import {
  canSlide,
  createPuzzle,
  isSolved,
  type Size,
  type SlidingState,
  slidableIndices,
  slide,
} from '@puzzlebloom/sliding-engine';
import { chime } from '@puzzlebloom/ui';
import { useCallback, useRef, useState } from 'react';

/** Two legal walks from the picture — the first tap slides, and never finishes it. */
const OPENING_STEPS = 2;

interface Board {
  size: Size;
  seed: number;
  state: SlidingState;
  firstSlide: boolean;
}

function fresh(size: Size, seed: number, honest: boolean): Board {
  return {
    size,
    seed,
    state: createPuzzle(size, seed, honest ? undefined : OPENING_STEPS),
    firstSlide: honest,
  };
}

export interface SlidingGameState {
  size: Size;
  seed: number;
  state: SlidingState;
  firstSlide: boolean;
  openingTiles: readonly number[];
  solved: boolean;
  deal: (nextSize: Size, nextSeed: number) => void;
  slideTile: (index: number) => void;
}

export function useSliding(): SlidingGameState {
  const [board, setBoard] = useState<Board>(() => fresh(3, 1 + Math.floor(Math.random() * 10000), false));
  const boardRef = useRef(board);
  boardRef.current = board;

  const deal = useCallback((nextSize: Size, nextSeed: number) => {
    setBoard((current) => fresh(nextSize, nextSeed, current.firstSlide));
  }, []);

  const slideTile = useCallback((index: number) => {
    const current = boardRef.current;
    if (!canSlide(current.state, index) || isSolved(current.state)) return;
    const next = slide(current.state, index);
    chime(isSolved(next) ? 0.8 : 0.35);
    setBoard({ ...current, state: next, firstSlide: true });
  }, []);

  return {
    size: board.size,
    seed: board.seed,
    state: board.state,
    firstSlide: board.firstSlide,
    openingTiles: board.firstSlide ? [] : slidableIndices(board.state),
    solved: isSolved(board.state),
    deal,
    slideTile,
  };
}
