import {
  replay,
  summarize,
  type GameRecord,
  type GameSubmission,
  type StatsSummary,
} from '@/lib/go';
import { StorageKey } from '@/enums';
import { storage } from '@/lib/storage';
import { ApiError, http } from '@/services/api/httpClient';

export interface StatsData {
  games: GameRecord[];
  summary: StatsSummary;
  online: boolean;
}

export interface SaveResult {
  record: GameRecord;
  online: boolean;
}

const HistoryLimit = 500;

let syncing: Promise<void> | null = null;

const toLocalRecord = (submission: GameSubmission): GameRecord => {
  const { board } = replay(submission.size, submission.handicap, submission.moves);

  return {
    ...submission,
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    date: new Date().toISOString(),
    result: submission.winner === submission.player ? 'win' : 'loss',
    captures: { B: board.captures[1], W: board.captures[2] },
  };
};

const postGame = (submission: GameSubmission): Promise<GameRecord> => {
  return http<GameRecord>('/games', { method: 'POST', body: JSON.stringify(submission) });
};

const isRejected = (error: unknown): boolean => {
  return error instanceof ApiError && error.status >= 400 && error.status < 500;
};

const uploadPending = async (): Promise<void> => {
  const pending = storage.get<GameSubmission[]>(StorageKey.PendingGames, []);

  if (!pending.length) return;

  const left: GameSubmission[] = [];

  for (const submission of pending) {
    try {
      await postGame(submission);
    } catch (error) {
      if (!isRejected(error)) left.push(submission);
    }
  }

  storage.set(StorageKey.PendingGames, left);

  if (!left.length) storage.remove(StorageKey.LocalGames);
};

const syncPending = (): Promise<void> => {
  syncing ??= uploadPending().finally((): void => {
    syncing = null;
  });

  return syncing;
};

const saveLocally = (submission: GameSubmission): GameRecord => {
  const record = toLocalRecord(submission);

  storage.set(StorageKey.LocalGames, [
    ...storage.get<GameRecord[]>(StorageKey.LocalGames, []),
    record,
  ]);
  storage.set(StorageKey.PendingGames, [
    ...storage.get<GameSubmission[]>(StorageKey.PendingGames, []),
    submission,
  ]);

  return record;
};

const saveGame = async (submission: GameSubmission): Promise<SaveResult> => {
  try {
    const record = await postGame(submission);

    void syncPending();

    return { record, online: true };
  } catch {
    return { record: saveLocally(submission), online: false };
  }
};

const loadStats = async (): Promise<StatsData> => {
  try {
    await syncPending();

    const [{ games }, summary] = await Promise.all([
      http<{ games: GameRecord[] }>(`/games?limit=${HistoryLimit}`),
      http<StatsSummary>('/stats'),
    ]);

    return { games, summary, online: true };
  } catch {
    const games = storage.get<GameRecord[]>(StorageKey.LocalGames, []);

    return { games: [...games].reverse(), summary: summarize(games), online: false };
  }
};

const clearStats = async (): Promise<void> => {
  storage.remove(StorageKey.LocalGames);
  storage.remove(StorageKey.PendingGames);

  await http<void>('/games', { method: 'DELETE' }).catch((): void => undefined);
};

export const statsService = {
  saveGame,
  load: loadStats,
  clear: clearStats,
};
