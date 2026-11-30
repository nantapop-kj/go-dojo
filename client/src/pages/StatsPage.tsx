import { useState, type JSX } from 'react';
import { BotLevels, type BotLevel } from '@/lib/go';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Eyebrow } from '@/components/common/Eyebrow';
import { DownloadIcon } from '@/components/common/icons';
import { Page } from '@/components/layout/Page';
import { PageTitle } from '@/components/layout/PageTitle';
import { BreakdownBars } from '@/components/stats/BreakdownBars';
import { HistoryTable } from '@/components/stats/HistoryTable';
import { RecentGames } from '@/components/stats/RecentGames';
import { StatTiles } from '@/components/stats/StatTiles';
import { WinRateCard } from '@/components/stats/WinRateCard';
import { BotLevelKeys } from '@/constants/botLevels';
import { useStats } from '@/hooks/useStats';
import { useTranslation } from '@/hooks/useTranslation';
import { downloadJson, todayStamp } from '@/lib/download';
import type { BreakdownEntry } from '@/types';
import '@/pages/StatsPage.css';

const compareSizes = ([a]: BreakdownEntry, [b]: BreakdownEntry): number => {
  return Number.parseInt(a, 10) - Number.parseInt(b, 10);
};

export const StatsPage = (): JSX.Element => {
  const { translate } = useTranslation();
  const { data, clear } = useStats();
  const [resetOpen, setResetOpen] = useState(false);

  if (!data) {
    return (
      <Page>
        <div className="stats-empty">{translate('loading')}</div>
      </Page>
    );
  }

  const { games, summary, online } = data;
  const hasGames = games.length > 0;

  const levelEntries = BotLevels
    .filter((level: BotLevel): boolean => Boolean(summary.byLevel[level]))
    .map((level: BotLevel): BreakdownEntry => [
      translate(BotLevelKeys[level]),
      summary.byLevel[level],
    ]);
  const sizeEntries = Object.entries(summary.bySize).sort(compareSizes);
  const colorEntries: BreakdownEntry[] = [
    [translate('black'), summary.byColor.B],
    [translate('white'), summary.byColor.W],
  ];

  const handleExport = (): void => {
    downloadJson(`go-dojo-stats-${todayStamp()}.json`, { summary, games });
  };

  return (
    <Page>
      <div className="stats-head">
        <div>
          <Eyebrow>{translate('record')}</Eyebrow>
          <PageTitle>{translate('yourProgress')}</PageTitle>
          <span className="stats-connection">
            <i className={`stats-connection-dot ${online ? 'online' : 'offline'}`} />
            {translate(online ? 'online' : 'offline')}
          </span>
        </div>
        <div className="stats-actions">
          <Button disabled={!hasGames} onClick={handleExport}>
            <DownloadIcon />
            {translate('exportJson')}
          </Button>
          <Button variant="danger" disabled={!hasGames} onClick={(): void => setResetOpen(true)}>
            {translate('reset')}
          </Button>
        </div>
      </div>
      {hasGames ? (
        <>
          <div className="stats-row">
            <WinRateCard summary={summary} />
            <StatTiles summary={summary} />
          </div>
          <RecentGames recent={summary.recent} />
          <div className="stats-row">
            <Card className="stats-breakdowns">
              <BreakdownBars title={translate('byLevel')} entries={levelEntries} />
              <BreakdownBars title={translate('bySize')} entries={sizeEntries} alternate />
              <BreakdownBars title={translate('byColor')} entries={colorEntries} />
            </Card>
            <Card className="stats-history">
              <div className="stats-section-title">{translate('history')}</div>
              <HistoryTable games={games} />
            </Card>
          </div>
        </>
      ) : (
        <Card className="stats-empty">{translate('noStats')}</Card>
      )}
      <ConfirmDialog
        open={resetOpen}
        title={translate('resetTitle')}
        body={translate('resetBody')}
        confirmLabel={translate('reset')}
        cancelLabel={translate('cancel')}
        danger
        onConfirm={clear}
        onClose={(): void => setResetOpen(false)}
      />
    </Page>
  );
};
