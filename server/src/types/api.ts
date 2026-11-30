import type { GameRecord, StatsSummary } from '../lib/go';

export interface SuccessResponse<Data extends object> {
  status: 'ok';
  data: Data;
}

export interface ErrorResponse {
  status: 'error';
  message: string;
}

export type HealthResponse = SuccessResponse<{ name: string; time: string }>;
export type GameResponse = SuccessResponse<GameRecord>;
export type GameListResponse = SuccessResponse<{ games: GameRecord[] }>;
export type ClearResponse = SuccessResponse<Record<string, never>>;
export type StatsResponse = SuccessResponse<StatsSummary>;
