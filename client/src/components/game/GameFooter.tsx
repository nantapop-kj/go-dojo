import type { JSX } from 'react';
import { DownloadIcon } from '@/components/common/icons';
import { useTranslation } from '@/hooks/useTranslation';
import { downloadSgf, todayStamp } from '@/lib/download';
import { sgfForGame } from '@/lib/sgf';
import type { GameController } from '@/services/game/GameController';
import '@/components/game/GameFooter.css';

interface GameFooterProps {
  game: GameController;
}

export const GameFooter = ({ game }: GameFooterProps): JSX.Element => {
  const { translate } = useTranslation();
  const { size, komi, handicap } = game.settings;

  const handleDownload = (): void => {
    downloadSgf(`go-dojo-${todayStamp()}.sgf`, sgfForGame(game, translate('you')));
  };

  return (
    <div className="game-footer">
      <span>{size}×{size} · {translate('chineseRules')} · KOMI {komi}</span>
      {handicap >= 2 && <span>{translate('handicapCount', { count: handicap })}</span>}
      <span>{translate('undosHints', { undos: game.undos, hints: game.hints })}</span>
      <button
        type="button"
        className="game-footer-link"
        title={translate('downloadSgf')}
        onClick={handleDownload}
      >
        <DownloadIcon /> SGF
      </button>
    </div>
  );
};
