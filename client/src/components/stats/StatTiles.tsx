import type { JSX } from 'react';
import type { StatsSummary } from '@/lib/go';
import { Card } from '@/components/common/Card';
import { useTranslation } from '@/hooks/useTranslation';
import { splitDuration } from '@/lib/format';
import '@/components/stats/StatTiles.css';

interface StatTilesProps {
  summary: StatsSummary;
}

interface StatTile {
  value: string;
  label: string;
  highlight?: boolean;
}

const formatStreak = (streak: number): string => {
  if (streak > 0) return `W${streak}`;
  if (streak < 0) return `L${-streak}`;

  return '–';
};

export const StatTiles = ({ summary }: StatTilesProps): JSX.Element => {
  const { translate } = useTranslation();
  const { hours, minutes } = splitDuration(summary.totalTime);

  const tiles: StatTile[] = [
    {
      value: formatStreak(summary.currentStreak),
      label: translate('currentStreak'),
      highlight: summary.currentStreak > 0,
    },
    { value: String(summary.bestStreak), label: translate('bestStreak') },
    {
      value: summary.averageWinMargin === null ? '–' : `+${summary.averageWinMargin.toFixed(1)}`,
      label: translate('averageMargin'),
    },
    { value: String(summary.averageMoves), label: translate('averageMoves') },
    { value: String(summary.totalCaptured), label: translate('stonesCaptured') },
    {
      value: hours
        ? translate('hoursMinutes', { hours, minutes })
        : translate('minutesOnly', { minutes }),
      label: translate('timePlayed'),
    },
  ];

  return (
    <div className="stat-tiles">
      {tiles.map((tile: StatTile): JSX.Element => (
        <Card key={tile.label}>
          <div className={`stat-tile-value${tile.highlight ? ' highlight' : ''}`}>{tile.value}</div>
          <div className="stat-tile-label">{tile.label}</div>
        </Card>
      ))}
    </div>
  );
};
