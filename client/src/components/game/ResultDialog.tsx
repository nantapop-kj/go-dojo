import type { JSX } from 'react';
import { Black } from '@/lib/go';
import { Button } from '@/components/common/Button';
import { Dialog } from '@/components/common/Dialog';
import { useGame } from '@/hooks/useGame';
import { usePreferences } from '@/hooks/usePreferences';
import { useTranslation, type Translate } from '@/hooks/useTranslation';
import type { GameController } from '@/services/game/GameController';
import type { GameResult } from '@/types';
import '@/components/game/ResultDialog.css';

const describeResult = (game: GameController, result: GameResult, translate: Translate): string => {
  if (result.reason === 'resign' || !result.score) {
    return translate(result.winner === game.player ? 'botResigned' : 'youResigned');
  }

  return translate('scoreLine', {
    black: result.score.black,
    white: result.score.white,
    color: translate(result.winner === Black ? 'black' : 'white'),
    margin: result.margin ?? 0,
  });
};

export const ResultDialog = (): JSX.Element => {
  const { game, result, closeResult, startGame } = useGame();
  const { preferences } = usePreferences();
  const { translate } = useTranslation();
  const won = result?.winner === game.player;

  return (
    <Dialog open={result !== null} onClose={closeResult} labelledBy="result-title">
      {result && (
        <>
          <h2 id="result-title" className={`result-title ${won ? 'won' : 'lost'}`}>
            {translate(won ? 'youWon' : 'youLost')}
          </h2>
          <p className="result-line">{describeResult(game, result, translate)}</p>
          <p className="result-summary">
            {translate('resultSummary', {
              moves: game.moves.length,
              captured: game.board.captures[game.player],
              lost: game.board.captures[game.bot],
            })}
          </p>
          <div className="modal-actions">
            <Button onClick={closeResult}>{translate('viewBoard')}</Button>
            <Button variant="primary" onClick={(): void => startGame(preferences.lastGameSettings)}>
              {translate('playAgain')}
            </Button>
          </div>
        </>
      )}
    </Dialog>
  );
};
