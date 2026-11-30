import { useState } from 'react';
import { GamePhase } from '@/enums';
import type { GameController } from '@/services/game/GameController';

interface BoardInteraction {
  hover: number;
  setHover: (point: number) => void;
  handlePoint: (point: number) => void;
}

export const useBoardInteraction = (game: GameController): BoardInteraction => {
  const [hover, setHover] = useState(-1);

  const handlePoint = (point: number): void => {
    setHover(point);

    if (game.phase === GamePhase.Scoring) {
      game.toggleDead(point);
    } else {
      game.play(point);
    }
  };

  return { hover, setHover, handlePoint };
};
