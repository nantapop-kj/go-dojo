export const GamePhase = {
  Play: 'play',
  Scoring: 'scoring',
  Over: 'over',
} as const;

export type GamePhase = (typeof GamePhase)[keyof typeof GamePhase];
