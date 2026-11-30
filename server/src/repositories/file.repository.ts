import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { MaxGamesPerPlayer } from '../config/constants';
import type { GameRecord } from '../lib/go';
import type { GameRepository } from './game.repository';

type GameDatabase = Record<string, GameRecord[]>;

export class FileGameRepository implements GameRepository {
  private cache: GameDatabase | null = null;
  private loading: Promise<GameDatabase> | null = null;
  private queue: Promise<void> = Promise.resolve();
  private readonly file: string;

  constructor(directory: string) {
    this.file = path.join(directory, 'games.json');
  }

  list = async (playerId: string): Promise<GameRecord[]> => {
    return [...((await this.load())[playerId] ?? [])];
  };

  findById = async (playerId: string, id: string): Promise<GameRecord | undefined> => {
    return (await this.load())[playerId]?.find((game: GameRecord): boolean => game.id === id);
  };

  add = async (playerId: string, game: GameRecord): Promise<void> => {
    const database = await this.load();
    const games = (database[playerId] ??= []);

    games.push(game);

    if (games.length > MaxGamesPerPlayer) games.splice(0, games.length - MaxGamesPerPlayer);

    await this.persist();
  };

  clear = async (playerId: string): Promise<void> => {
    const database = await this.load();

    delete database[playerId];
    await this.persist();
  };

  private load = (): Promise<GameDatabase> => {
    if (this.cache) return Promise.resolve(this.cache);

    this.loading ??= this.readFile().then((database: GameDatabase): GameDatabase => {
      this.cache = database;

      return database;
    });

    return this.loading;
  };

  private readFile = async (): Promise<GameDatabase> => {
    try {
      return JSON.parse(await readFile(this.file, 'utf8')) as GameDatabase;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return {};

      throw error;
    }
  };

  private persist = (): Promise<void> => {
    const write = async (): Promise<void> => {
      await mkdir(path.dirname(this.file), { recursive: true });

      const temporary = `${this.file}.${process.pid}.tmp`;

      await writeFile(temporary, JSON.stringify(this.cache));
      await rename(temporary, this.file);
    };

    this.queue = this.queue.catch((): void => undefined).then(write);

    return this.queue;
  };
}
