import type { JSX } from 'react';
import '@/components/game/WinBar.css';

interface WinBarProps {
  blackPercent: number;
}

export const WinBar = ({ blackPercent }: WinBarProps): JSX.Element => {
  return (
    <div className="winbar" aria-hidden="true">
      <div className="winbar-white" style={{ flexGrow: 100 - blackPercent }} />
      <div className="winbar-black" style={{ flexGrow: blackPercent }} />
    </div>
  );
};
