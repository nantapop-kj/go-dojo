import type { JSX } from 'react';
import { winPercent } from '@/lib/format';
import type { BreakdownEntry } from '@/types';
import '@/components/stats/BreakdownBars.css';

interface BreakdownBarsProps {
  title: string;
  entries: BreakdownEntry[];
  alternate?: boolean;
}

export const BreakdownBars = ({
  title,
  entries,
  alternate = false,
}: BreakdownBarsProps): JSX.Element => {
  return (
    <div className="breakdown">
      <div className="breakdown-title">{title}</div>
      {entries.map(([label, record]: BreakdownEntry): JSX.Element => {
        const percent = winPercent(record);

        return (
          <div key={label} className="breakdown-row">
            <div className="breakdown-head">
              <span>{label}</span>
              <span className="breakdown-count">{record.wins}–{record.losses} · {percent}%</span>
            </div>
            <div className={`breakdown-bar${alternate ? ' alternate' : ''}`}>
              <div style={{ width: `${percent}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};
