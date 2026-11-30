import type { JSX } from 'react';
import { recordToSgf, resultString, type GameRecord } from '@/lib/go';
import { StoneIcon } from '@/components/common/StoneIcon';
import { BotLevelKeys } from '@/constants/botLevels';
import { BotName } from '@/constants/defaults';
import { Language } from '@/enums';
import { useTranslation } from '@/hooks/useTranslation';
import { downloadSgf } from '@/lib/download';
import '@/components/stats/HistoryTable.css';

interface HistoryTableProps {
  games: GameRecord[];
}

const RowLimit = 50;

export const HistoryTable = ({ games }: HistoryTableProps): JSX.Element => {
  const { translate, language } = useTranslation();
  const locale = language === Language.Thai ? 'th-TH' : 'en-US';

  const handleDownload = (game: GameRecord): void => {
    downloadSgf(
      `go-dojo-${game.date.slice(0, 10)}-${game.result}.sgf`,
      recordToSgf(game, { you: translate('you'), bot: BotName }),
    );
  };

  return (
    <div className="history-wrap">
      <table className="history-table">
        <thead>
          <tr>
            <th>{translate('date')}</th>
            <th>{translate('board')}</th>
            <th>{translate('bot')}</th>
            <th>{translate('color')}</th>
            <th>{translate('result')}</th>
            <th>{translate('score')}</th>
            <th aria-label="SGF" />
          </tr>
        </thead>
        <tbody>
          {games.slice(0, RowLimit).map((game: GameRecord): JSX.Element => (
            <tr key={game.id}>
              <td className="history-mono">
                {new Date(game.date).toLocaleDateString(locale, { day: 'numeric', month: 'short' })}
              </td>
              <td>{game.size}×{game.size}</td>
              <td>{translate(BotLevelKeys[game.level])}</td>
              <td>
                <StoneIcon
                  black={game.player === 'B'}
                  size={14}
                  label={translate(game.player === 'B' ? 'black' : 'white')}
                />
              </td>
              <td>
                <span className={`history-chip ${game.result}`}>{translate(game.result)}</span>
              </td>
              <td className="history-mono">{resultString(game)}</td>
              <td className="history-action">
                <button
                  type="button"
                  className="history-link"
                  onClick={(): void => handleDownload(game)}
                >
                  SGF
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
