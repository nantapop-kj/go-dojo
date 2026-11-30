import type { GameRecord, StatsSummary } from '../lib/go';

export interface HealthResponse {
  ok: true;
  name: string;
  time: string;
}

export interface ErrorResponse {
  error: string;
  issues?: unknown;
}

export type GameListResponse = GameRecord[];
export type StatsResponse = StatsSummary;
