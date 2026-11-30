import { z } from 'zod';
import { MaxMovesPerGame } from '../config/constants';
import { BoardSizes, BotLevels, Pass, type GameSubmission } from '../lib/go';
import { badRequest } from '../utils/httpError';

const isBoardSize = (size: number): boolean => {
  return (BoardSizes as readonly number[]).includes(size);
};

const boardSizeSchema = z
  .number()
  .int()
  .refine(isBoardSize, { message: 'Unsupported board size' });

const colorSchema = z.enum(['B', 'W']);

export const gameSubmissionSchema = z.object({
  size: boardSizeSchema,
  level: z.enum(BotLevels as unknown as [string, ...string[]]),
  player: colorSchema,
  handicap: z.number().int().min(0).max(9),
  komi: z.number().min(-50).max(50),
  moves: z.array(z.number().int().min(Pass)).max(MaxMovesPerGame),
  winner: colorSchema,
  reason: z.enum(['score', 'resign']),
  margin: z.number().min(0).max(1000).nullable(),
  black: z.number().nullable(),
  white: z.number().nullable(),
  duration: z.number().int().min(0).max(60 * 60 * 24),
  undos: z.number().int().min(0),
  hints: z.number().int().min(0),
});

export const parseGameSubmission = (body: unknown): GameSubmission => {
  const parsed = gameSubmissionSchema.safeParse(body);

  if (!parsed.success) throw badRequest('Invalid game', parsed.error.issues);

  return parsed.data as GameSubmission;
};

export const parseListLimit = (raw: unknown, fallback: number, max: number): number => {
  const limit = Number(raw);

  return Number.isInteger(limit) && limit > 0 ? Math.min(limit, max) : fallback;
};
