import { Router } from 'express';
import type { GameRepository } from '../repositories/game.repository';
import { GameService } from '../services/game.service';
import { StatsService } from '../services/stats.service';
import { gamesRoutes } from './games.routes';
import { healthRoutes } from './health.routes';
import { statsRoutes } from './stats.routes';

export const apiRoutes = (repository: GameRepository): Router => {
  return Router()
    .use(healthRoutes())
    .use('/games', gamesRoutes(new GameService(repository)))
    .use('/stats', statsRoutes(new StatsService(repository)));
};
