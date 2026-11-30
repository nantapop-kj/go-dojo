import 'express';

declare global {
  namespace Express {
    interface Locals {
      playerId: string;
    }
  }
}
