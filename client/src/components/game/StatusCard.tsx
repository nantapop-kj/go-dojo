import type { JSX } from 'react';
import { Black } from '@/lib/go';
import { Card } from '@/components/common/Card';
import { GamePhase } from '@/enums';
import { useTranslation } from '@/hooks/useTranslation';
import type { GameController } from '@/services/game/GameController';
import '@/components/game/StatusCard.css';

interface StatusCardProps {
  game: GameController;
  blackPercent: number;
}

interface StatusInfo {
  text: string;
  busy: boolean;
}

export const StatusCard = ({ game, blackPercent }: StatusCardProps): JSX.Element => {
  const { translate } = useTranslation();

  const getStatus = (): StatusInfo => {
    if (game.phase === GamePhase.Over) {
      const won = game.result?.winner === game.player;

      return {
        text: translate(won ? 'youWon' : 'youLost'),
        busy: false
      };
    }

    if (game.phase === GamePhase.Scoring) {
      return { text: translate('scoringTitle'), busy: game.scoringBusy };
    }

    if (game.thinking) {
      return {
        text: translate('botThinking'),
        busy: true
      };
    }

    if (game.hintBusy) {
      return {
        text: translate('findingHint'),
        busy: true
      };
    }

    const color = translate(game.player === Black ? 'black' : 'white');

    return {
      text: `${translate('yourMove')} · ${color}`,
      busy: false
    };
  };

  const status = getStatus();
  const moveNumber = String(game.board.moveCount + 1).padStart(3, '0');

  return (
    <Card className="status-card" aria-live="polite">
      <div className="status-card-row">
        <div className="status-card-text">
          <span className={`status-card-pulse${status.busy ? ' busy' : ''}`} />
          {status.text}
        </div>
        <span className="status-card-move">#{moveNumber}</span>
      </div>
      <div className="status-card-probability">
        <div className="status-card-row">
          <span>{translate('winProbability')}</span>
          <span className="status-card-percent">
            B {blackPercent}% · W {100 - blackPercent}%
          </span>
        </div>
        <div className="status-card-meter">
          <div style={{ width: `${blackPercent}%` }} />
        </div>
      </div>
    </Card>
  );
};
