import { Router } from 'express';
import { getHealth } from '../controllers/health.controller';

export const healthRoutes = (): Router => Router().get('/health', getHealth);
