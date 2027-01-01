import React from 'react';

interface DonutRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  color: string;
  trackColor?: string;
  label?: string;
  sublabel?: string;
  statusColor?: string;
}

export const DonutRing: React.FC<DonutRingProps> = ({
  percent,
  size = 96,
  strokeWidth = 10,
  color,
  trackColor = '#E6F0E3',
  label,
  sublabel,
  statusColor = '#16802C',
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset] duration-700 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold text-[#0C2D17] tabular-nums">{clamped}%</span>
        </div>
      </div>
      {label && (
        <span className="mt-2 text-sm font-bold text-[#0C2D17]">{label}</span>
      )}
      {sublabel && (
        <span className="text-xs font-semibold" style={{ color: statusColor }}>
          ({sublabel})
        </span>
      )}
    </div>
  );
};
