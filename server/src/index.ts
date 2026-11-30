import { createApp } from './app';
import { env } from './config/env';
import { FileGameRepository } from './repositories/file.repository';
import { logger } from './utils/logger';

const app = createApp({
  repository: new FileGameRepository(env.dataDir),
  corsOrigins: env.corsOrigins,
});

const server = app.listen(env.port, (): void => {
  logger.info(`${env.appName} API listening on port ${env.port} (data: ${env.dataDir})`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, (): void => {
    logger.info(`${signal} received, closing server`);
    server.close((): void => process.exit(0));
  });
}
