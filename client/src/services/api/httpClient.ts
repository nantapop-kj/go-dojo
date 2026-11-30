import { StorageKey } from '@/enums';
import { storage } from '@/lib/storage';

const ApiBase = '/api/v1';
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

interface SuccessResponse<Data> {
  status: 'ok';
  data: Data;
}

interface ErrorResponse {
  status: 'error';
  message: string;
}

type ApiResponse<Data> = SuccessResponse<Data> | ErrorResponse;

const readBody = async <Data>(response: Response): Promise<ApiResponse<Data> | null> => {
  try {
    return (await response.json()) as ApiResponse<Data>;
  } catch {
    return null;
  }
};

export const http = async <Result>(path: string, init: RequestInit = {}): Promise<Result> => {
  const response = await fetch(`${ApiBase}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      [PlayerIdHeader]: getPlayerId(),
      ...init.headers,
    },
  });

  const body = await readBody<Result>(response);

  if (!response.ok || body?.status !== 'ok') {
    const message = body?.status === 'error' ? body.message : response.statusText;

    throw new ApiError(response.status, message || 'Request failed');
  }

  return body.data;
};
