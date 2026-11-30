import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type JSX,
  type ReactNode,
} from 'react';
import { usePreferences } from '@/hooks/usePreferences';
import { useToast } from '@/hooks/useToast';
import { useTranslation } from '@/hooks/useTranslation';
import type { StringKey } from '@/i18n';
import { GameController } from '@/services/game/GameController';
import type { GameMessage, GameResult, GameSettings, TranslationVariables } from '@/types';

export interface GameContextValue {
  game: GameController;
  result: GameResult | null;
  closeResult: () => void;
  startGame: (settings: GameSettings) => void;
}

interface GameProviderProps {
  children: ReactNode;
}

export const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider = ({ children }: GameProviderProps): JSX.Element => {
  const { preferences, updatePreferences } = usePreferences();
  const { translate } = useTranslation();
  const showToast = useToast();
  const [game] = useState((): GameController => new GameController());
  const [initialSettings] = useState((): GameSettings => preferences.lastGameSettings);
  const [result, setResult] = useState<GameResult | null>(null);

  useEffect((): (() => void) => {
    game.onMessage = (message: GameMessage): void => {
      const variables: TranslationVariables = { ...message.variables };
      const translated = Object.entries(message.translatedVariables ?? {});

      for (const [name, key] of translated as [string, StringKey][]) {
        variables[name] = translate(key);
      }

      showToast(translate(message.key, variables));
    };
    game.onFinish = setResult;

    return (): void => {
      game.onMessage = undefined;
      game.onFinish = undefined;
    };
  }, [game, showToast, translate]);

  const initialized = useRef(false);

  useEffect((): void => {
    if (initialized.current) return;

    initialized.current = true;

    if (!game.restore()) game.start(initialSettings);
  }, [game, initialSettings]);

  const startGame = useCallback(
    (settings: GameSettings): void => {
      updatePreferences({ lastGameSettings: settings });
      setResult(null);
      game.start(settings);
    },
    [game, updatePreferences],
  );

  const closeResult = useCallback((): void => {
    setResult(null);
  }, []);

  const value = useMemo(
    (): GameContextValue => ({ game, result, closeResult, startGame }),
    [game, result, closeResult, startGame],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};
