import { useEffect, useState } from 'react';
import { scoreColor } from '../../lib/compatibility';

interface ProgressBarProps {
  score: number;
  label: string;
  animate?: boolean;
}

export function ProgressBar({ score, label, animate = true }: ProgressBarProps) {
  const [width, setWidth] = useState(animate ? 0 : score);
  const color = scoreColor(score);

  useEffect(() => {
    if (!animate) return;
    const t = setTimeout(() => setWidth(score), 150);
    return () => clearTimeout(t);
  }, [score, animate]);

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1.5">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="text-sm font-semibold" style={{ color }}>{score}%</span>
      </div>
      <div className="h-2.5 bg-cream-200 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full bar-progress"
          style={{ width: `${width}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
