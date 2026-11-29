import type { JSX } from 'react';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { Eyebrow } from '@/components/common/Eyebrow';
import { useTranslation } from '@/hooks/useTranslation';
import type { GameController } from '@/services/game/GameController';
import '@/components/game/ScoringCard.css';

interface ScoringCardProps {
  game: GameController;
}

export const ScoringCard = ({ game }: ScoringCardProps): JSX.Element => {
  const { translate } = useTranslation();
  const score = game.liveScore();
  const lead = score.black - score.white;

  return (
    <Card className="scoring-card">
      <Eyebrow>{translate('scoringTitle')}</Eyebrow>
      <p className="scoring-help">{translate('scoringHelp')}</p>
      <table className="score-table">
        <thead>
          <tr>
            <th />
            <th>{translate('black')}</th>
            <th>{translate('white')}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{translate('stonesOnBoard')}</td>
            <td>{score.blackStones}</td>
            <td>{score.whiteStones}</td>
          </tr>
          <tr>
            <td>{translate('territory')}</td>
            <td>{score.blackTerritory}</td>
            <td>{score.whiteTerritory}</td>
          </tr>
          <tr>
            <td>{translate('komi')}</td>
            <td>–</td>
            <td>{score.komi}</td>
          </tr>
          <tr>
            <td>{translate('deadRemoved')}</td>
            <td>{score.deadBlack}</td>
            <td>{score.deadWhite}</td>
          </tr>
          <tr className="score-table-total">
            <td>{translate('total')}</td>
            <td>{score.black}</td>
            <td>{score.white}</td>
          </tr>
        </tbody>
      </table>
      <p className="scoring-lead">
        {translate('leads', {
          color: translate(lead > 0 ? 'black' : 'white'),
          points: Math.abs(lead),
        })}
      </p>
      <div className="scoring-actions">
        <Button variant="primary" disabled={game.scoringBusy} onClick={game.confirmScore}>
          {translate('confirmScore')}
        </Button>
        <Button onClick={game.resume}>{translate('resume')}</Button>
      </div>
    </Card>
  );
};
