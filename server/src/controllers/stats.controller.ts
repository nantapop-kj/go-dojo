import type { Request, Response } from 'express';
import type { StatsService } from '../services/stats.service';
import type { StatsResponse } from '../types/api';

export interface StatsController {
  summary: (request: Request, response: Response<StatsResponse>) => Promise<void>;
}

export const createStatsController = (stats: StatsService): StatsController => ({
  summary: async (_request: Request, response: Response<StatsResponse>): Promise<void> => {
    response.json({ status: 'ok', data: await stats.summary(response.locals.playerId) });
  },
});
