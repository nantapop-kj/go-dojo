import { Router } from 'express';
import { createStatsController } from '../controllers/stats.controller';
import { requirePlayer } from '../middlewares/requirePlayer';
import type { StatsService } from '../services/stats.service';

export const statsRoutes = (service: StatsService): Router => {
  const controller = createStatsController(service);

  return Router().use(requirePlayer).get('/', controller.summary);
};
