import cors from 'cors';
import express, { type Express } from 'express';
import { ApiPrefix, JsonBodyLimit, PlayerIdHeader } from './config/constants';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler';
import type { GameRepository } from './repositories/game.repository';
import { apiRoutes, healthRoutes } from './routes';

export interface AppOptions {
  repository: GameRepository;
  corsOrigins?: readonly string[];
}

export const createApp = ({ repository, corsOrigins = [] }: AppOptions): Express => {
  const app: Express = express();

  app.disable('x-powered-by');
  app.use(
    cors({
      origin: corsOrigins.includes('*') ? true : [...corsOrigins],
      methods: ['GET', 'POST', 'DELETE'],
      allowedHeaders: ['Content-Type', PlayerIdHeader],
      maxAge: 600,
    }),
  );
  app.use(express.json({ limit: JsonBodyLimit }));
  app.use(healthRoutes());
  app.use(ApiPrefix, apiRoutes(repository));
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
