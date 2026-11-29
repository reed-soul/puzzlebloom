import type { GameManifest } from '@puzzlebloom/game-sudoku/manifest';

export const flowManifest: GameManifest = {
  id: 'flow',
  title: 'Flow Paths',
  tagline: 'Join matching shapes without crossing paths.',
  blurb:
    'Connect two leaves, then find room for more paths. Drag or tap matching shapes to join them. Six puzzles grow from one simple path to filling a whole garden without crossing.',
  route: '/play/flow',
  skills: ['Planning', 'Spatial reasoning'],
  ageRange: '6–9',
  difficulty: 'medium',
  typicalMinutes: '3–10 min',
  status: 'ready',
  tone: 'water',
  art: 'flow',
};
