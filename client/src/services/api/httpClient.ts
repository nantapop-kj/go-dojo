import { StorageKey } from '@/enums';
import { storage } from '@/lib/storage';

const ApiBase = String(import.meta.env.VITE_API_BASE ?? '/api').replace(/\/$/, '');
const PlayerIdHeader = 'X-Player-Id';

const createPlayerId = (): string => {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

  return random.replace(/[^A-Za-z0-9_-]/g, '');
};

export const getPlayerId = (): string => {
  let playerId = storage.get<string | null>(StorageKey.PlayerId, null);

  if (!playerId) {
    playerId = createPlayerId();
    storage.set(StorageKey.PlayerId, playerId);
  }

  return playerId;
};

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export const http = async <Result>(path: string, init: RequestInit = {}): Promise<Result> => {
  const response = await fetch(`${ApiBase}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      [PlayerIdHeader]: getPlayerId(),
      ...init.headers,
    },
  });

  if (!response.ok) throw new ApiError(response.status, await response.text());

  return (response.status === 204 ? undefined : await response.json()) as Result;
};
