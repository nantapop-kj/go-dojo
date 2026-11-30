import type { NextFunction, Request, Response } from 'express';
import type { ErrorResponse } from '../types/api';
import { HttpError } from '../utils/httpError';
import { logger } from '../utils/logger';

export const notFoundHandler = (_request: Request, response: Response<ErrorResponse>): void => {
  response.status(404).json({ status: 'error', message: 'Not found' });
};

export const errorHandler = (
  error: unknown,
  _request: Request,
  response: Response<ErrorResponse>,
  _next: NextFunction,
): void => {
  if (error instanceof HttpError) {
    response.status(error.status).json({ status: 'error', message: error.message });

    return;
  }

  const status = (error as { status?: number }).status;

  if (status && status >= 400 && status < 500) {
    response.status(status).json({ status: 'error', message: (error as Error).message });

    return;
  }

  logger.error(error);
  response.status(500).json({ status: 'error', message: 'Internal server error' });
};
