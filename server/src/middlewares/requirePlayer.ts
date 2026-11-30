import type { NextFunction, Request, Response } from 'express';
import { PlayerIdHeader, PlayerIdPattern } from '../config/constants';
import { badRequest } from '../utils/httpError';

export const requirePlayer = (request: Request, response: Response, next: NextFunction): void => {
  const playerId = request.get(PlayerIdHeader);

  if (!playerId || !PlayerIdPattern.test(playerId)) {
    next(badRequest('Missing or invalid X-Player-Id header'));

    return;
  }

  response.locals.playerId = playerId;

  next();
};
