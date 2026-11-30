import { describe, expect, it } from 'vitest';
import { aim, createBloom, drop, JAR, randomTier, settle, step, TIER_COUNT, TIERS } from '../src';

/**
 * The claims this engine must keep: nothing escapes the jar, merges only ever
 * combine equals into the next tier, and the same inputs produce the same
 * garden. A child will test the first two with their thumb; these tests are
 * the thumb.
 */

const seededRandom = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

describe('the jar', () => {
  it('leaves the empty jar alone until the player drops something', () => {
    const empty = createBloom();
    expect(step(empty)).toBe(empty);
  });

  it('keeps every bloom inside the walls, however many drop', () => {
    let state = createBloom();
    for (let i = 0; i < 60; i++) {
      state = aim(state, (i % 2 === 0 ? 1 : -1) * 500); // throw at the walls
      state = drop(state, seededRandom(i + 1));
    }
    state = settle(state);
    for (const b of state.blooms) {
      const r = TIERS[b.tier].radius;
      // The glass, not the stage: the painted jar is inset in the scene, and
      // creatures used to settle on the flowers around it.
      expect(b.x - r).toBeGreaterThanOrEqual(JAR.inside.left - 0.5);
      expect(b.x + r).toBeLessThanOrEqual(JAR.inside.right + 0.5);
      expect(b.y + r).toBeLessThanOrEqual(JAR.inside.bottom + 0.5);
    }
  });

  it('a drop aimed at the far left lands on the glass, not on the flowers', () => {
    // The bug a 13-year-old reviewer found in three minutes: the walls were
    // the stage, so an edge drop settled on the painted garden around the jar.
    let state = createBloom();
    state = aim(state, -999);
    state = drop(state, () => 0);
    state = settle(state);
    const b = state.blooms[0];
    const r = TIERS[b.tier].radius;
    expect(b.x - r).toBeGreaterThanOrEqual(JAR.inside.left - 0.5);
    expect(b.x).toBeGreaterThanOrEqual(JAR.mouth.left);
    expect(b.y + r).toBeLessThanOrEqual(JAR.inside.bottom + 0.5);
  });

  it('a drop passing the rim does not count as a full jar', () => {
    let state = createBloom();
    state = aim(state, JAR.mouth.left);
    state = drop(state, () => 0);
    for (let i = 0; i < 60; i++) state = step(state);
    expect(state.over).toBe(false);
  });

  it('ends the run when something rests above the rim, not when it bounces', () => {
    // Stack until overflow: no waiting on luck, just drop in one place.
    let state = createBloom();
    state = aim(state, JAR.width / 2);
    let ticks = 0;
    while (!state.over && ticks < 100000) {
      state = drop(state, () => 0);
      state = settle(state);
      ticks++;
    }
    expect(state.over).toBe(true);
    // And before it ended, nothing above the rim ended it early: the run
    // needed more than a handful of drops.
    expect(ticks).toBeGreaterThan(10);
  });
});

describe('merging', () => {
  it.each([
    [JAR.width / 2, 0, 0],
    [JAR.width / 2, 20, 120],
    [JAR.mouth.left, 0, 120],
  ])('the opening pair grows a bunny at x=%i, offset=%i, after %i ticks', (firstX, offset, delay) => {
    const firstDrop = drop(aim(createBloom(), firstX), () => 0.99);
    const first = settle(firstDrop, delay);
    expect(first.score).toBe(0);
    expect(TIERS[first.pending.tier].name).toBe('ant');
    const secondDrop = drop(aim(first, firstX + offset), () => 0.4);
    const second = settle(secondDrop, 180);
    expect(second.blooms.map((creature) => TIERS[creature.tier].name)).toEqual(['bunny']);
    expect(second.score).toBe(6);
    expect(TIERS[second.pending.tier].name).toBe('bunny');
    expect(second.nextTier).toBe(1);
  });

  it('lets a third drop grow the first sprout, then resumes the random queue', () => {
    const rollFrog = () => 0.99;
    const rollAnt = () => 0;
    const first = settle(drop(createBloom(), rollFrog), 180);
    const bunny = settle(drop(first, rollFrog), 180);
    expect(bunny.blooms.map((creature) => TIERS[creature.tier].name)).toEqual(['bunny']);
    expect(TIERS[bunny.pending.tier].name).toBe('bunny');
    const sprout = settle(drop(bunny, rollAnt), 180);
    expect(sprout.blooms.map((creature) => TIERS[creature.tier].name)).toEqual(['sprout']);
    expect(sprout.score).toBe(18);
    expect(TIERS[sprout.pending.tier].name).toBe('frog');
    expect(TIERS[sprout.nextTier].name).toBe('ant');
  });

  it('does not award a sprout when the opening bunny is dropped elsewhere', () => {
    const first = settle(drop(aim(createBloom(), JAR.mouth.left)), 180);
    const bunny = settle(drop(first), 180);
    const split = settle(drop(aim(bunny, JAR.mouth.right)), 180);
    expect(split.blooms.map((creature) => TIERS[creature.tier].name)).toEqual(['bunny', 'bunny']);
    expect(split.score).toBe(6);
    expect(TIERS[split.bestTier].name).toBe('bunny');
  });

  it('meets the opening ants even when the second tap is on the other lip', () => {
    const first = drop(aim(createBloom(), JAR.mouth.left), () => 0.99);
    const aimedAway = aim(first, JAR.mouth.right);
    expect(aimedAway.pending.x).toBe(first.blooms[0].x);
    const second = settle(
      drop(aimedAway, () => 0.99),
      180,
    );
    expect(second.blooms.map((creature) => TIERS[creature.tier].name)).toEqual(['bunny']);
    expect(second.score).toBe(6);
  });

  it('stops steering once the opening bunny exists', () => {
    const bunny = settle(
      drop(
        drop(aim(createBloom(), JAR.mouth.left), () => 0.99),
        () => 0.99,
      ),
      180,
    );
    expect(bunny.blooms.map((creature) => TIERS[creature.tier].name)).toEqual(['bunny']);
    const aimedAway = aim(bunny, JAR.mouth.right);
    expect(aimedAway.pending.x).toBeGreaterThan(JAR.width / 2);
    expect(aimedAway.pending.x).not.toBe(bunny.blooms[0].x);
  });

  it('never creates a tier above the ninth', () => {
    // Force high tiers: drop only tier-4 (queue rigged), many, same spot.
    let state = createBloom();
    for (let i = 0; i < 80; i++) {
      state = aim(state, JAR.width / 2 + (i % 5) * 4);
      state = drop(state, () => 0.999); // queue tier 4
      state = settle(state, 400);
      if (state.over) break;
    }
    for (const b of state.blooms) {
      expect(b.tier).toBeLessThanOrEqual(TIER_COUNT - 1);
    }
  });

  it('does not merge different tiers that touch', () => {
    // Built by hand, not by drops: the queue decides the *next* drop, so
    // rigging the queue rigging nothing here. Two blooms, different tiers,
    // placed exactly in contact.
    let state = createBloom();
    const r0 = TIERS[0].radius;
    const r2 = TIERS[2].radius;
    state = {
      ...state,
      blooms: [
        { id: 1, tier: 0, x: JAR.width / 2 - (r0 + r2) / 2, y: JAR.height - r0, vx: 0, vy: 0 },
        { id: 2, tier: 2, x: JAR.width / 2 + (r0 + r2) / 2, y: JAR.height - r2, vx: 0, vy: 0 },
      ],
    };
    state = settle(state);
    const tiers = state.blooms.map((b) => b.tier).sort();
    expect(tiers).toEqual([0, 2]); // still two, still unequal
  });
});

describe('the queue', () => {
  it('only offers the droppable five tiers, weighted toward the small', () => {
    const counts = new Array(9).fill(0);
    for (let i = 0; i < 5000; i++) counts[randomTier(seededRandom(i + 100))]++;
    for (let t = 5; t < 9; t++) expect(counts[t]).toBe(0);
    expect(counts[0] + counts[1] + counts[2]).toBeGreaterThan(5000 * 0.8);
  });

  it('aims within the painted mouth whatever the pointer asks', () => {
    let state = createBloom();
    state = aim(state, -999);
    expect(state.pending.x).toBeGreaterThanOrEqual(JAR.mouth.left + TIERS[state.pending.tier].radius);
    state = aim(state, 9999);
    expect(state.pending.x).toBeLessThanOrEqual(JAR.mouth.right - TIERS[state.pending.tier].radius);
  });

  it('re-clamps the next preview when the queue offers a wider tier', () => {
    let state = createBloom();
    state = aim(state, JAR.mouth.left);
    state = { ...state, nextTier: 4 };
    state = drop(state, () => 0);
    const r = TIERS[state.pending.tier].radius;
    expect(state.pending.x).toBeGreaterThanOrEqual(JAR.mouth.left + r);
    expect(state.pending.x).toBeLessThanOrEqual(JAR.mouth.right - r);
  });
});

describe('determinism', () => {
  it('the same seed and the same drops grow the same garden', () => {
    const play = (n: number) => {
      let state = createBloom();
      for (let i = 0; i < n; i++) {
        state = aim(state, JAR.width / 2 + Math.sin(i * 0.7) * 100);
        state = drop(state, seededRandom(i + 42));
        state = settle(state, 300);
      }
      return state;
    };
    const a = play(30);
    const b = play(30);
    expect(a.score).toBe(b.score);
    expect(a.blooms.length).toBe(b.blooms.length);
    expect(a.blooms.map((x) => `${x.tier}:${x.x.toFixed(2)},${x.y.toFixed(2)}`)).toEqual(
      b.blooms.map((x) => `${x.tier}:${x.x.toFixed(2)},${x.y.toFixed(2)}`),
    );
  });

  it('a tick is pure: stepping twice from one state gives two equal worlds', () => {
    let state = createBloom();
    state = drop(state, seededRandom(6));
    state = step(state);
    const left = step(state);
    const right = step(state);
    expect(JSON.stringify(left.blooms)).toBe(JSON.stringify(right.blooms));
  });
});
