import { MaxGamesPerPlayer } from '../config/constants';
import type { GameRecord } from '../lib/go';
import type { GameRepository } from './game.repository';

export class MemoryGameRepository implements GameRepository {
  private data = new Map<string, GameRecord[]>();

  list = async (playerId: string): Promise<GameRecord[]> => {
    return [...(this.data.get(playerId) ?? [])];
  };

  findById = async (playerId: string, id: string): Promise<GameRecord | undefined> => {
    return this.data.get(playerId)?.find((game: GameRecord): boolean => game.id === id);
  };

  add = async (playerId: string, game: GameRecord): Promise<void> => {
    this.data.set(playerId, [...(this.data.get(playerId) ?? []), game].slice(-MaxGamesPerPlayer));
  };

  clear = async (playerId: string): Promise<void> => {
    this.data.delete(playerId);
  };
}
