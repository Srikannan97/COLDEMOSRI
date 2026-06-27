import { useEffect, useRef, useState } from 'react';
import { scoreColor } from '../../lib/compatibility';

interface ProgressRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
  animate?: boolean;
}

export function ProgressRing({
  score,
  size = 140,
  strokeWidth = 10,
  label,
  sublabel,
  animate = true,
}: ProgressRingProps) {
  const [displayed, setDisplayed] = useState(animate ? 0 : score);
  const ref = useRef<SVGCircleElement>(null);
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const offset = circumference - (displayed / 100) * circumference;
  const color = scoreColor(score);

  useEffect(() => {
    if (!animate) return;
    const timer = setTimeout(() => setDisplayed(score), 100);
    return () => clearTimeout(timer);
  }, [score, animate]);

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#F5D5C0"
          strokeWidth={strokeWidth}
        />
        <circle
          ref={ref}
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="ring-progress"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="font-display font-bold text-gray-900" style={{ fontSize: size * 0.2 }}>
          {displayed}%
        </span>
        {label && (
          <span className="font-medium text-gray-700" style={{ fontSize: size * 0.095 }}>
            {label}
          </span>
        )}
        {sublabel && (
          <span className="text-gray-400" style={{ fontSize: size * 0.08 }}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
