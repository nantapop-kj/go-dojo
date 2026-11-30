import type { WinLoss } from '@/lib/go';

export const winPercent = ({ wins, losses }: WinLoss): number => {
  const total = wins + losses;

  return total ? Math.round((wins * 100) / total) : 0;
};

export const splitDuration = (seconds: number): { hours: number; minutes: number } => {
  return {
    hours: Math.floor(seconds / 3600),
    minutes: Math.floor((seconds % 3600) / 60),
  };
};
