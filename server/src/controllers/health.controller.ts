import type { Request, Response } from 'express';
import { env } from '../config/env';
import type { HealthResponse } from '../types/api';

export const getHealth = (_request: Request, response: Response<HealthResponse>): void => {
  response.json({ status: 'ok', data: { name: env.appName, time: new Date().toISOString() } });
};
