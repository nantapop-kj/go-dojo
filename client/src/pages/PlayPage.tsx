import { useMemo, type JSX } from 'react';
import { Black, White } from '@/lib/go';
import { Board } from '@/components/board/Board';
import { BoardLegend } from '@/components/game/BoardLegend';
import { DisplayToggles } from '@/components/game/DisplayToggles';
import { GameActions } from '@/components/game/GameActions';
import { Inspector } from '@/components/game/Inspector';
import { PlayerCard } from '@/components/game/PlayerCard';
import { ScoringCard } from '@/components/game/ScoringCard';
import { GamePhase } from '@/enums';
import { useBoardInteraction } from '@/hooks/useBoardInteraction';
import { useGame } from '@/hooks/useGame';
import { usePreferences } from '@/hooks/usePreferences';
import { useTranslation } from '@/hooks/useTranslation';
import '@/pages/PlayPage.css';

export const PlayPage = (): JSX.Element => {
  const { game, version } = useGame();
  const { preferences } = usePreferences();
  const { translate } = useTranslation();
  const { hover, setHover, handlePoint } = useBoardInteraction(game);
  const { board } = game;
  const isScoring = game.phase === GamePhase.Scoring;
  const showScore = isScoring || (game.phase === GamePhase.Over && game.result?.reason === 'score');

  const scoreOwner = useMemo(
    (): Uint8Array | null => (showScore ? game.liveScore().owner : null),
    [game, version, showScore],
  );

  return (
    <main className="play">
      <section className="play-board" aria-label={translate('board')}>
        <Board
          board={board}
          version={version}
          interactive={game.humanTurn}
          showLegal={preferences.showLegal}
          showCoordinates={preferences.showCoordinates}
          showTerritory={preferences.showTerritory}
          ownership={game.ownership}
          deadStones={showScore ? game.dead : null}
          scoreOwner={scoreOwner}
          hover={hover}
          label={`${translate('board')} ${board.size}×${board.size}`}
          onHover={setHover}
          onPoint={handlePoint}
        />
        <BoardLegend />
      </section>
      <aside className="play-panel">
        <div className="play-players">
          <PlayerCard game={game} color={Black} />
          <PlayerCard game={game} color={White} />
        </div>
        {isScoring ? <ScoringCard game={game} /> : <Inspector game={game} hover={hover} />}
        {!isScoring && <GameActions game={game} />}
        <DisplayToggles />
      </aside>
    </main>
  );
};
