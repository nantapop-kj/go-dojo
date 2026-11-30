import type { NextFunction, Request, Response } from 'express';
import type { ErrorResponse } from '../types/api';
import { HttpError } from '../utils/httpError';
import { logger } from '../utils/logger';

export const notFoundHandler = (_request: Request, response: Response<ErrorResponse>): void => {
  response.status(404).json({ error: 'Not found' });
};

export const errorHandler = (
  error: unknown,
  _request: Request,
  response: Response<ErrorResponse>,
  _next: NextFunction,
): void => {
  if (error instanceof HttpError) {
    response
      .status(error.status)
      .json({ error: error.message, ...(error.details ? { issues: error.details } : {}) });

    return;
  }

  const status = (error as { status?: number }).status;

  if (status && status >= 400 && status < 500) {
    response.status(status).json({ error: (error as Error).message });

    return;
  }

  logger.error(error);
  response.status(500).json({ error: 'Internal server error' });
};
