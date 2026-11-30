import type { JSX } from 'react';
import { inspectMove, type MoveStatus } from '@/lib/go';
import { Card } from '@/components/common/Card';
import { Eyebrow } from '@/components/common/Eyebrow';
import { useTranslation } from '@/hooks/useTranslation';
import type { StringKey } from '@/i18n';
import type { GameController } from '@/services/game/GameController';
import '@/components/game/Inspector.css';

interface InspectorProps {
  game: GameController;
  hover: number;
}

const StatusKeys: Record<MoveStatus, StringKey> = {
  legal: 'statusLegal',
  selfAtari: 'statusSelfAtari',
  ko: 'statusKo',
  suicide: 'statusSuicide',
  occupied: 'statusOccupied',
};

const StatusTones: Record<MoveStatus, string> = {
  legal: 'ok',
  selfAtari: 'warn',
  ko: 'bad',
  suicide: 'bad',
  occupied: 'muted',
};

const ReasonKeys: Partial<Record<MoveStatus, StringKey>> = {
  ko: 'reasonKo',
  suicide: 'reasonSuicide',
  selfAtari: 'reasonSelfAtari',
};

export const Inspector = ({ game, hover }: InspectorProps): JSX.Element => {
  const { translate } = useTranslation();
  const { board } = game;

  if (hover < 0 || !game.humanTurn) {
    const { hint } = game;
    const hasHint = hint !== null && hint.move >= 0;

    return (
      <Card className="inspector">
        <Eyebrow>{translate('inspect')}</Eyebrow>
        <p className="inspector-reason">{translate('hoverToInspect')}</p>
        {hasHint && (
          <p className="inspector-reason">
            <span className="inspector-hint">
              {translate('legendHint')}: {board.label(hint.move)}
            </span>
            {hint.winrate !== undefined && (
              <span className="inspector-hint-winrate"> · {Math.round(hint.winrate * 100)}%</span>
            )}
          </p>
        )}
      </Card>
    );
  }

  const inspection = inspectMove(board, hover, game.player);
  const { status } = inspection;
  const reasonKey = ReasonKeys[status];
  const isPlayable = status === 'legal' || status === 'selfAtari';

  return (
    <Card className="inspector">
      <Eyebrow>{translate('inspect')}</Eyebrow>
      <div className="inspector-head">
        <span className="inspector-point">{board.label(hover)}</span>
        <span className={`inspector-status ${StatusTones[status]}`}>
          {translate(StatusKeys[status])}
        </span>
      </div>
      {isPlayable && (
        <div className="inspector-facts">
          <div>
            <div className="inspector-value">{inspection.liberties}</div>
            <div className="inspector-caption">{translate('liberties')}</div>
          </div>
          <div>
            <div className="inspector-value">{inspection.captured}</div>
            <div className="inspector-caption">{translate('captures')}</div>
          </div>
          <div>
            <div className="inspector-value">{inspection.ataris}</div>
            <div className="inspector-caption">{translate('ataris')}</div>
          </div>
        </div>
      )}
      {reasonKey && <p className="inspector-reason">{translate(reasonKey)}</p>}
    </Card>
  );
};
