import { Router } from 'express';
import type { GameRepository } from '../repositories/game.repository';
import { GameService } from '../services/game.service';
import { StatsService } from '../services/stats.service';
import { gamesRoutes } from './games.routes';
import { statsRoutes } from './stats.routes';

export { healthRoutes } from './health.routes';

const v1Routes = (repository: GameRepository): Router => {
  return Router()
    .use('/games', gamesRoutes(new GameService(repository)))
    .use('/stats', statsRoutes(new StatsService(repository)));
};

export const apiRoutes = (repository: GameRepository): Router => {
  return Router().use('/v1', v1Routes(repository));
};
