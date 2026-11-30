import type { Request, Response } from 'express';
import type { StatsService } from '../services/stats.service';

export interface StatsController {
  summary: (request: Request, response: Response) => Promise<void>;
}

export const createStatsController = (stats: StatsService): StatsController => ({
  summary: async (_request: Request, response: Response): Promise<void> => {
    response.json(await stats.summary(response.locals.playerId));
  },
});
