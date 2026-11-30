import type { Request, Response } from 'express';
import { DefaultListLimit, MaxListLimit } from '../config/constants';
import type { GameService } from '../services/game.service';
import type { ClearResponse, GameListResponse, GameResponse } from '../types/api';
import { parseGameSubmission, parseListLimit } from '../validators/game.validator';

type Handler<Body = unknown> = (request: Request, response: Response<Body>) => Promise<void>;

export interface GamesController {
  list: Handler<GameListResponse>;
  create: Handler<GameResponse>;
  sgf: Handler;
  clear: Handler<ClearResponse>;
}

export const createGamesController = (games: GameService): GamesController => ({
  list: async (request: Request, response: Response<GameListResponse>): Promise<void> => {
    const limit = parseListLimit(request.query.limit, DefaultListLimit, MaxListLimit);
    const recent = await games.listRecent(response.locals.playerId, limit);

    response.json({ status: 'ok', data: { games: recent } });
  },

  create: async (request: Request, response: Response<GameResponse>): Promise<void> => {
    const record = await games.save(response.locals.playerId, parseGameSubmission(request.body));

    response.status(201).json({ status: 'ok', data: record });
  },

  sgf: async (request: Request, response: Response): Promise<void> => {
    const { playerId } = response.locals;
    const { filename, sgf } = await games.exportSgf(playerId, String(request.params.id));

    response.attachment(filename).type('application/x-go-sgf').send(sgf);
  },

  clear: async (_request: Request, response: Response<ClearResponse>): Promise<void> => {
    await games.clear(response.locals.playerId);
    response.json({ status: 'ok', data: {} });
  },
});
