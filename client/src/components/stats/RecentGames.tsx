import type { JSX } from 'react';
import { Card } from '@/components/common/Card';
import { useTranslation } from '@/hooks/useTranslation';
import '@/components/stats/RecentGames.css';

type Outcome = 'win' | 'loss';

interface RecentGamesProps {
  recent: Outcome[];
}

const SlotCount = 20;

export const RecentGames = ({ recent }: RecentGamesProps): JSX.Element => {
  const { translate } = useTranslation();
  const slots: (Outcome | null)[] = [
    ...recent,
    ...Array<null>(Math.max(0, SlotCount - recent.length)).fill(null),
  ];

  return (
    <Card>
      <div className="recent-head">
        <span className="recent-title">{translate('recentGames')}</span>
        <span className="recent-legend">
          <i className="recent-dot win" /> {translate('win')}
          <i className="recent-dot loss" /> {translate('loss')}
        </span>
      </div>
      <div className="recent-strip">
        {slots.map((outcome: Outcome | null, index: number): JSX.Element => (
          <span
            key={index}
            className={outcome ?? 'none'}
            aria-label={outcome ? translate(outcome) : undefined}
          >
            {outcome === 'win' ? 'W' : outcome === 'loss' ? 'L' : ''}
          </span>
        ))}
      </div>
    </Card>
  );
};
