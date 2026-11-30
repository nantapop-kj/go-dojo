export const StorageKey = {
  Preferences: 'go-dojo:preferences:v1',
  CurrentGame: 'go-dojo:current-game:v1',
  PlayerId: 'go-dojo:player-id',
  LocalGames: 'go-dojo:local-games:v1',
  PendingGames: 'go-dojo:pending-games:v1',
} as const;

export type StorageKey = (typeof StorageKey)[keyof typeof StorageKey];
