import { Router } from 'express';
import { createGamesController } from '../controllers/games.controller';
import { requirePlayer } from '../middlewares/requirePlayer';
import type { GameService } from '../services/game.service';

export const gamesRoutes = (service: GameService): Router => {
  const controller = createGamesController(service);

  return Router()
    .use(requirePlayer)
    .get('/', controller.list)
    .post('/', controller.create)
    .delete('/', controller.clear)
    .get('/:id/sgf', controller.sgf);
};
