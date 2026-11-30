import { randomUUID } from 'node:crypto';
import { recordToSgf, replay, type GameRecord, type GameSubmission } from '../lib/go';
import type { GameRepository } from '../repositories/game.repository';
import { notFound, unprocessable } from '../utils/httpError';

export interface SgfExport {
  filename: string;
  sgf: string;
}

export class GameService {
  private readonly repository: GameRepository;

  constructor(repository: GameRepository) {
    this.repository = repository;
  }

  listRecent = async (playerId: string, limit: number): Promise<GameRecord[]> => {
    const games = await this.repository.list(playerId);

    return games.slice(-limit).reverse();
  };

  save = async (playerId: string, submission: GameSubmission): Promise<GameRecord> => {
    const { board, illegalAt } = replay(submission.size, submission.handicap, submission.moves);

    if (illegalAt >= 0) throw unprocessable(`Illegal move at index ${illegalAt}`);

    const record: GameRecord = {
      ...submission,
      id: randomUUID(),
      date: new Date().toISOString(),
      result: submission.winner === submission.player ? 'win' : 'loss',
      captures: { B: board.captures[1], W: board.captures[2] },
    };

    await this.repository.add(playerId, record);

    return record;
  };

  exportSgf = async (playerId: string, id: string): Promise<SgfExport> => {
    const game = await this.repository.findById(playerId, id);

    if (!game) throw notFound('Game not found');

    return {
      filename: `go-dojo-${game.date.slice(0, 10)}-${game.result}.sgf`,
      sgf: recordToSgf(game),
    };
  };

  clear = (playerId: string): Promise<void> => {
    return this.repository.clear(playerId);
  };
}
