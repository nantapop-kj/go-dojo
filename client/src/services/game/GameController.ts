import {
  Black,
  Empty,
  Pass,
  White,
  colorLetter,
  guessDead,
  other,
  setupBoard,
  type AreaScore,
  type Board,
  type BotDecision,
  type Color,
  type GameSubmission,
  type Move,
} from '@/lib/go';
import { BotLevelKeys } from '@/constants/botLevels';
import { BotMoveDelay, DefaultGameSettings, HintBudget } from '@/constants/defaults';
import { GamePhase, StorageKey } from '@/enums';
import { storage } from '@/lib/storage';
import { statsService } from '@/services/api/statsService';
import { BotWorkerClient } from '@/services/game/BotWorkerClient';
import type {
  ActiveSettings,
  GameMessage,
  GameResult,
  GameSettings,
  HintInfo,
  SavedGame,
} from '@/types';

interface UndoEntry {
  board: Board;
  moveCount: number;
}

type Listener = () => void;

const wait = (milliseconds: number): Promise<void> => {
  return new Promise((resolve: () => void): void => {
    setTimeout(resolve, milliseconds);
  });
};

const resolvePlayer = (settings: GameSettings): Color => {
  if (settings.handicap >= 2 || settings.color === 'black') return Black;
  if (settings.color === 'white') return White;

  return Math.random() < 0.5 ? Black : White;
};

export class GameController {
  settings: ActiveSettings = {
    size: DefaultGameSettings.size,
    level: DefaultGameSettings.level,
    handicap: DefaultGameSettings.handicap,
    komi: DefaultGameSettings.komi,
  };
  player: Color = Black;
  board: Board = setupBoard(this.settings.size);
  moves: Move[] = [];
  phase: GamePhase = GamePhase.Play;
  result: GameResult | null = null;
  thinking = false;
  hintBusy = false;
  scoringBusy = false;
  dead = new Set<number>();
  ownership: Float32Array | null = null;
  blackWin: number | null = null;
  hint: HintInfo | null = null;
  undos = 0;
  hints = 0;
  startTime = Date.now();
  savedOnline: boolean | null = null;
  savedCount = 0;
  version = 0;

  onMessage?: (message: GameMessage) => void;
  onFinish?: (result: GameResult) => void;

  private undoStack: UndoEntry[] = [];
  private listeners = new Set<Listener>();
  private gameId = 0;
  private analysisSequence = 0;
  private botWorker = new BotWorkerClient();
  private analysisWorker = new BotWorkerClient();

  get bot(): Color {
    return other(this.player);
  }

  get humanTurn(): boolean {
    return this.phase === GamePhase.Play && !this.thinking && this.board.toPlay === this.player;
  }

  get canUndo(): boolean {
    return this.phase === GamePhase.Play && !this.thinking && this.undoStack.length > 0;
  }

  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);

    return (): void => {
      this.listeners.delete(listener);
    };
  };

  getVersion = (): number => {
    return this.version;
  };

  start = (settings: GameSettings): void => {
    this.reset(
      {
        size: settings.size,
        level: settings.level,
        handicap: settings.handicap,
        komi: settings.komi,
      },
      resolvePlayer(settings),
    );
    this.persist();

    this.onMessage?.({
      key: 'toastNewGame',
      translatedVariables: {
        color: this.player === Black ? 'black' : 'white',
        level: BotLevelKeys[settings.level],
      },
    });

    this.afterChange();
  };

  restore = (): boolean => {
    const saved = storage.get<SavedGame | null>(StorageKey.CurrentGame, null);

    if (!saved?.settings || !Array.isArray(saved.moves)) return false;

    try {
      this.reset(saved.settings, saved.player);
    } catch (error) {
      console.error(error);
      storage.remove(StorageKey.CurrentGame);

      return false;
    }

    this.startTime = saved.startTime || Date.now();
    this.undos = saved.undos || 0;
    this.hints = saved.hints || 0;

    for (const move of saved.moves) {
      if (!this.board.isLegal(move)) break;

      if (this.board.toPlay === this.player) {
        this.undoStack.push({
          board: this.board.clone(),
          moveCount: this.moves.length,
        });
      }

      this.board.play(move);
      this.moves.push(move);
    }

    this.onMessage?.({ key: 'toastResumed' });

    if (this.board.passes >= 2) {
      void this.enterScoring();
    } else {
      this.afterChange();
    }

    return true;
  };

  resultLetters = (): Pick<GameSubmission, 'winner' | 'reason' | 'margin'> | null => {
    if (!this.result) return null;

    return {
      winner: colorLetter(this.result.winner),
      reason: this.result.reason,
      margin: this.result.margin,
    };
  };

  play = (point: Move): boolean => {
    if (!this.humanTurn || !this.board.isLegal(point)) return false;

    this.undoStack.push({
      board: this.board.clone(),
      moveCount: this.moves.length
    });
    this.applyMove(point);

    return true;
  };

  pass = (): void => {
    this.play(Pass);
  };

  undo = (): void => {
    if (!this.canUndo) return;

    const entry = this.undoStack.pop();

    if (!entry) return;

    this.board = entry.board;
    this.moves.length = entry.moveCount;
    this.undos++;
    this.hint = null;
    this.persist();
    this.afterChange();
  };

  requestHint = async (): Promise<void> => {
    if (!this.humanTurn || this.hintBusy) return;

    const gameId = this.gameId;
    const moveCount = this.moves.length;
    const budget = this.board.pointCount > 200 ? HintBudget.large : HintBudget.small;

    this.hintBusy = true;
    this.emit();

    let decision: BotDecision | null = null;

    try {
      decision = await this.botWorker.move(this.board, this.player, {
        level: 'hard',
        komi: this.settings.komi,
        forHint: true,
        budget,
      });
    } catch (error) {
      console.error(error);
    }

    if (gameId !== this.gameId) return;

    this.hintBusy = false;

    const isCurrent = moveCount === this.moves.length && this.phase === GamePhase.Play;

    if (decision && isCurrent && decision.move !== 'resign') {
      this.hints++;
      this.persist();
      this.hint = { move: decision.move, winrate: decision.winrate };
      this.onMessage?.(
        decision.move === Pass
          ? { key: 'toastHintPass' }
          : {
            key: 'toastHint',
            variables: {
              move: this.board.label(decision.move)
            }
          },
      );
    }

    this.emit();
  };

  resign = (): void => {
    if (this.phase !== GamePhase.Play) return;

    this.finish({
      winner: this.bot,
      reason: 'resign',
      margin: null,
      score: null
    });
  };

  private applyMove = (point: Move): void => {
    const mover = this.board.toPlay;
    const captured = this.board.play(point, mover);

    this.moves.push(point);
    this.hint = null;

    if (mover === this.player && captured.length) {
      this.onMessage?.({
        key: 'toastCaptured',
        variables: {
          count: captured.length
        }
      });
    }

    this.persist();

    if (this.board.passes >= 2) {
      this.onMessage?.({ key: 'toastBothPass' });
      void this.enterScoring();

      return;
    }

    this.afterChange();
  };

  private reset = (settings: ActiveSettings, player: Color): void => {
    const board = setupBoard(settings.size, settings.handicap);

    this.gameId++;
    this.settings = settings;
    this.player = player;
    this.board = board;
    this.moves = [];
    this.undoStack = [];
    this.phase = GamePhase.Play;
    this.result = null;
    this.thinking = false;
    this.hintBusy = false;
    this.scoringBusy = false;
    this.dead = new Set();
    this.ownership = null;
    this.blackWin = null;
    this.hint = null;
    this.undos = 0;
    this.hints = 0;
    this.startTime = Date.now();
    this.savedOnline = null;
  };

  private persist = (): void => {
    if (this.phase === GamePhase.Over) return;

    const saved: SavedGame = {
      settings: this.settings,
      player: this.player,
      moves: this.moves,
      startTime: this.startTime,
      undos: this.undos,
      hints: this.hints,
    };

    storage.set(StorageKey.CurrentGame, saved);
  };

  private afterChange = (): void => {
    this.emit();
    void this.refreshAnalysis();

    const isBotTurn = this.phase === GamePhase.Play && this.board.toPlay === this.bot;

    if (isBotTurn && !this.thinking) void this.botTurn();
  };

  private botTurn = async (): Promise<void> => {
    const gameId = this.gameId;

    this.thinking = true;
    this.emit();

    await wait(BotMoveDelay);

    let decision: BotDecision;

    try {
      decision = await this.botWorker.move(this.board, this.bot, {
        level: this.settings.level,
        komi: this.settings.komi,
        opponentPassed: this.board.lastMove === Pass,
      });
    } catch (error) {
      console.error(error);
      decision = { move: Pass };
    }

    if (gameId !== this.gameId || this.phase !== GamePhase.Play) return;

    this.thinking = false;

    if (decision.move === 'resign') {
      this.finish({
        winner: this.player,
        reason: 'resign',
        margin: null,
        score: null
      });

      return;
    }

    if (decision.move === Pass && this.board.lastMove !== Pass) {
      this.onMessage?.({ key: 'toastBotPass' });
    }

    this.applyMove(decision.move);
  };

  private refreshAnalysis = async (): Promise<void> => {
    if (this.phase !== GamePhase.Play) return;

    const sequence = ++this.analysisSequence;
    const count = this.board.pointCount > 200 ? 48 : 90;

    try {
      const analysis = await this.analysisWorker.estimate(this.board, count, this.settings.komi);

      if (sequence !== this.analysisSequence || this.phase !== GamePhase.Play) return;

      this.ownership = analysis.ownership;
      this.blackWin = analysis.blackWin;
      this.emit();
    } catch (error) {
      console.error(error);
    }
  };

  private enterScoring = async (): Promise<void> => {
    const gameId = this.gameId;
    const count = this.board.pointCount > 200 ? 140 : 220;

    this.phase = GamePhase.Scoring;
    this.scoringBusy = true;
    this.analysisSequence++;
    this.emit();

    try {
      const analysis = await this.analysisWorker.estimate(this.board, count, this.settings.komi);

      if (gameId !== this.gameId || this.phase !== GamePhase.Scoring) return;

      this.ownership = analysis.ownership;
      this.blackWin = analysis.blackWin;
      this.dead = guessDead(this.board, analysis.ownership);
    } catch (error) {
      console.error(error);

      if (gameId !== this.gameId || this.phase !== GamePhase.Scoring) return;

      this.dead = new Set();
    }

    this.scoringBusy = false;
    this.emit();
  };

  toggleDead = (point: number): void => {
    if (this.phase !== GamePhase.Scoring || this.scoringBusy) return;

    const { board } = this;
    const color = board.cells[point];

    if (color === Empty) return;

    const opponent = other(color as Color);
    const makeDead = !this.dead.has(point);
    const dead = new Set(this.dead);
    const stack = [point];
    const seen = new Set([point]);

    while (stack.length) {
      const current = stack.pop() as number;

      if (board.cells[current] === color) {
        if (board.cells[current] === color) {
          if (makeDead) {
            dead.add(current);
          } else {
            dead.delete(current);
          }
        }
      }

      for (const neighbor of board.neighbors(current)) {
        if (seen.has(neighbor) || board.cells[neighbor] === opponent) continue;

        seen.add(neighbor);
        stack.push(neighbor);
      }
    }

    this.dead = dead;
    this.emit();
  };

  liveScore = (): AreaScore => {
    return this.board.areaScore(this.dead, this.settings.komi);
  };

  confirmScore = (): void => {
    if (this.phase !== GamePhase.Scoring || this.scoringBusy) return;

    const score = this.liveScore();

    this.finish({
      winner: score.black > score.white ? Black : White,
      reason: 'score',
      margin: Math.abs(score.black - score.white),
      score,
    });
  };

  resume = (): void => {
    if (this.phase !== GamePhase.Scoring) return;

    this.phase = GamePhase.Play;
    this.scoringBusy = false;
    this.dead = new Set();
    this.board.passes = 0;
    this.persist();
    this.afterChange();
  };

  private finish = (result: GameResult): void => {
    this.phase = GamePhase.Over;
    this.result = result;
    this.thinking = false;
    this.hintBusy = false;
    this.hint = null;
    this.scoringBusy = false;
    this.analysisSequence++;
    storage.remove(StorageKey.CurrentGame);
    this.emit();
    this.onFinish?.(result);
    void this.save(result);
  };

  private save = async (result: GameResult): Promise<void> => {
    const gameId = this.gameId;
    const submission: GameSubmission = {
      size: this.settings.size,
      level: this.settings.level,
      player: colorLetter(this.player),
      handicap: this.settings.handicap,
      komi: this.settings.komi,
      moves: [...this.moves],
      winner: colorLetter(result.winner),
      reason: result.reason,
      margin: result.margin,
      black: result.score?.black ?? null,
      white: result.score?.white ?? null,
      duration: Math.round((Date.now() - this.startTime) / 1000),
      undos: this.undos,
      hints: this.hints,
    };

    const { online } = await statsService.saveGame(submission);

    this.savedCount++;

    if (gameId === this.gameId) this.savedOnline = online;

    this.onMessage?.({ key: online ? 'toastSaved' : 'toastSavedLocally' });
    this.emit();
  };

  private emit = (): void => {
    this.version++;

    for (const listener of this.listeners) {
      listener();
    }
  };
}
