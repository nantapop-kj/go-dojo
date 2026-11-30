import type { CSSProperties, JSX } from 'react';
import type { StatsSummary } from '@/lib/go';
import { Card } from '@/components/common/Card';
import { useTranslation } from '@/hooks/useTranslation';
import '@/components/stats/WinRateCard.css';

interface WinRateCardProps {
  summary: StatsSummary;
}

export const WinRateCard = ({ summary }: WinRateCardProps): JSX.Element => {
  const { translate } = useTranslation();
  const percent = summary.winRate * 100;
  const donutStyle: CSSProperties = {
    background: `conic-gradient(var(--win) 0 ${percent}%, var(--chip) ${percent}% 100%)`,
  };

  return (
    <Card className="win-rate">
      <div className="win-rate-donut" style={donutStyle}>
        <div className="win-rate-inner">
          <span className="win-rate-value">{Math.round(percent)}%</span>
          <span className="win-rate-label">{translate('winRate')}</span>
        </div>
      </div>
      <div className="win-rate-counts">
        <div>
          <span className="win-rate-count">{summary.wins}</span> {translate('wins')}
        </div>
        <div>
          <span className="win-rate-count">{summary.losses}</span> {translate('losses')}
        </div>
        <div>{translate('gamesPlayed', { count: summary.total })}</div>
      </div>
    </Card>
  );
};
