import type { GameRecord } from '../lib/go';

export interface GameRepository {
  list(playerId: string): Promise<GameRecord[]>;
  findById(playerId: string, id: string): Promise<GameRecord | undefined>;
  add(playerId: string, game: GameRecord): Promise<void>;
  clear(playerId: string): Promise<void>;
}
