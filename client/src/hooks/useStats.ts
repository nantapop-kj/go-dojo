import { useCallback, useEffect, useState } from 'react';
import { useGame } from '@/hooks/useGame';
import { statsService, type StatsData } from '@/services/api/statsService';

interface StatsState {
  data: StatsData | null;
  reload: () => void;
  clear: () => void;
}

export const useStats = (): StatsState => {
  const { game } = useGame();
  const [data, setData] = useState<StatsData | null>(null);
  const { savedCount } = game;

  const reload = useCallback((): void => {
    void statsService.load().then(setData);
  }, []);

  useEffect((): void => {
    reload();
  }, [reload, savedCount]);

  const clear = useCallback((): void => {
    void statsService.clear().then(reload);
  }, [reload]);

  return { data, reload, clear };
};
