import { Black, White, resultString, toSgf } from '@/lib/go';
import { BotName } from '@/constants/defaults';
import type { GameController } from '@/services/game/GameController';

export const sgfForGame = (game: GameController, playerName: string): string => {
  const botName = `${BotName} (${game.settings.level})`;
  const letters = game.resultLetters();

  return toSgf(
    {
      size: game.settings.size,
      komi: game.settings.komi,
      handicap: game.settings.handicap,
      blackName: game.player === Black ? playerName : botName,
      whiteName: game.player === White ? playerName : botName,
      result: letters ? resultString(letters) : '',
    },
    game.moves,
  );
};
