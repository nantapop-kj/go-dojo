import { summarize, type StatsSummary } from '../lib/go';
import type { GameRepository } from '../repositories/game.repository';

export class StatsService {
  private readonly repository: GameRepository;

  constructor(repository: GameRepository) {
    this.repository = repository;
  }

  summary = async (playerId: string): Promise<StatsSummary> => {
    return summarize(await this.repository.list(playerId));
  };
}
