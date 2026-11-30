import type { Request, Response } from 'express';
import { DefaultListLimit, MaxListLimit } from '../config/constants';
import type { GameService } from '../services/game.service';
import { parseGameSubmission, parseListLimit } from '../validators/game.validator';

type Handler = (request: Request, response: Response) => Promise<void>;

export interface GamesController {
  list: Handler;
  create: Handler;
  sgf: Handler;
  clear: Handler;
}

export const createGamesController = (games: GameService): GamesController => ({
  list: async (request: Request, response: Response): Promise<void> => {
    const limit = parseListLimit(request.query.limit, DefaultListLimit, MaxListLimit);

    response.json(await games.listRecent(response.locals.playerId, limit));
  },

  create: async (request: Request, response: Response): Promise<void> => {
    const record = await games.save(response.locals.playerId, parseGameSubmission(request.body));

    response.status(201).json(record);
  },

  sgf: async (request: Request, response: Response): Promise<void> => {
    const { playerId } = response.locals;
    const { filename, sgf } = await games.exportSgf(playerId, String(request.params.id));

    response.attachment(filename).type('application/x-go-sgf').send(sgf);
  },

  clear: async (_request: Request, response: Response): Promise<void> => {
    await games.clear(response.locals.playerId);
    response.status(204).end();
  },
});
