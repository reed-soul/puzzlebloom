import { describe, expect, it } from 'vitest';
import {
  begin,
  createFlow,
  endDrag,
  extend,
  FILLINGS,
  isComplete,
  isConnected,
  PUZZLES,
  trace,
} from '../src';

describe('flow paths', () => {
  it('every puzzle names two terminals per colour, on the board', () => {
    for (const puzzle of PUZZLES) {
      const squares = puzzle.size * puzzle.size;
      const seen = new Set<number>();
      for (const pair of puzzle.pairs) {
        for (const cell of [pair.a, pair.b]) {
          expect(cell).toBeGreaterThanOrEqual(0);
          expect(cell).toBeLessThan(squares);
          expect(seen.has(cell)).toBe(false);
          seen.add(cell);
        }
      }
    }
  });

  it('both tutorials and all four original puzzles can be played to completion', () => {
    expect(FILLINGS).toHaveLength(PUZZLES.length);
    expect(PUZZLES.map(({ size, fillAll }) => [size, fillAll])).toEqual([
      [3, false],
      [4, false],
      [5, true],
      [5, true],
      [6, true],
      [6, true],
    ]);

    for (const [index, puzzle] of PUZZLES.entries()) {
      let state = createFlow(index);
      for (const pair of puzzle.pairs) {
        const [start, ...steps] = FILLINGS[index][pair.color];
        state = steps.reduce(extend, begin(state, start));
        expect(isConnected(state, pair)).toBe(true);
      }
      expect(state.paths).toEqual(FILLINGS[index]);
      expect(isComplete(state)).toBe(true);
    }
  });

  it('connects the starter in either direction from one straight pointer sample', () => {
    const fromLeft = trace(begin(createFlow(0), 3), 5);
    const fromRight = trace(begin(createFlow(0), 5), 3);

    expect(fromLeft.paths[0]).toEqual([3, 4, 5]);
    expect(fromRight.paths[0]).toEqual([5, 4, 3]);
    expect(isComplete(fromLeft)).toBe(true);
    expect(isComplete(fromRight)).toBe(true);
  });

  it('rejects a quick sweep across an occupied square and lets the player route around it', () => {
    const leafPath = trace(begin(createFlow(1), 4), 6);
    const sunStart = begin(leafPath, 1);
    const blocked = trace(sunStart, 9);

    expect(blocked.blocked).toBe(5);
    expect(blocked.paths).toEqual(sunStart.paths);
    expect(isConnected(blocked, blocked.puzzle.pairs[0])).toBe(true);
    expect(isComplete(blocked)).toBe(false);

    const recovered = [2, 3, 7, 11, 10, 9].reduce(extend, blocked);
    expect(recovered.blocked).toBeNull();
    expect(isComplete(recovered)).toBe(true);
  });

  it('protects the other symbol even when no path has been drawn from it', () => {
    const state = begin(createFlow(1), 6);
    const path = extend(state, 5);
    const blocked = extend(path, 9);

    expect(blocked.blocked).toBe(9);
    expect(blocked.paths).toEqual(path.paths);
  });

  it('preserves unfinished paths, resumes from their tips, and can retrace a step', () => {
    const leafPath = trace(begin(createFlow(1), 4), 6);
    const paused = endDrag(trace(begin(leafPath, 1), 3));

    expect(paused.active).toBeNull();
    expect(paused.paths[1]).toEqual([1, 2, 3]);
    const resumed = begin(paused, 3);
    const retraced = extend(resumed, 2);
    expect(retraced.paths[1]).toEqual([1, 2]);
    expect(retraced.paths[0]).toEqual(leafPath.paths[0]);
  });

  it('keeps classic puzzles open if all pairs connect but some squares are empty', () => {
    const state = createFlow(3);
    const shortPath = { ...state, paths: { ...FILLINGS[3], 1: [1, 6] } };

    expect(state.puzzle.pairs.every((pair) => isConnected(shortPath, pair))).toBe(true);
    expect(isComplete(shortPath)).toBe(false);
    expect(isComplete({ ...state, paths: FILLINGS[3] })).toBe(true);
  });

  it('rejects diagonal samples and off-board squares', () => {
    const state = begin(createFlow(0), 3);

    expect(trace(state, 7)).toBe(state);
    expect(trace(state, 9)).toBe(state);
    expect(extend(state, -3)).toBe(state);
    expect(extend(state, 4.5)).toBe(state);
  });

  it('an unfinished path is not complete', () => {
    expect(isComplete(createFlow(0))).toBe(false);
  });
});
