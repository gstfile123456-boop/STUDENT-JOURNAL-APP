
import React, { useEffect, useState } from 'react';

interface DonutChartProps {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  color: string;
  label?: string;
  glow?: boolean;
}

export const DonutChart: React.FC<DonutChartProps> = ({ 
  percentage, 
  size = 60, 
  strokeWidth = 6, 
  color, 
  label,
  glow = true 
}) => {
  const [offset, setOffset] = useState(100);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;

  useEffect(() => {
    const timer = setTimeout(() => {
      const progressOffset = ((100 - Math.min(percentage, 100)) / 100) * circumference;
      setOffset(progressOffset);
    }, 100);
    return () => clearTimeout(timer);
  }, [percentage, circumference]);

  return (
    <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(0,0,0,0.05)"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ 
            transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)',
            filter: glow ? `drop-shadow(0 0 3px ${color}88)` : 'none'
          }}
        />
      </svg>
      {label && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[10px] font-extrabold text-slate-800">{label}</span>
        </div>
      )}
    </div>
  );
};

export const MultiDonut: React.FC<{ 
  segments: { value: number; color: string }[];
  size?: number;
  strokeWidth?: number;
  centerText?: string;
  centerSub?: string;
}> = ({ segments, size = 160, strokeWidth = 14, centerText, centerSub }) => {
  const total = segments.reduce((acc, s) => acc + s.value, 0) || 1;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  let currentOffset = 0;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90 overflow-visible">
        {segments.map((seg, i) => {
          const strokeDash = (seg.value / total) * circumference;
          const offset = currentOffset;
          currentOffset += strokeDash;
          return (
            <circle
              key={i}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="transparent"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={`${strokeDash} ${circumference}`}
              strokeDashoffset={-offset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-in-out"
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {centerSub && <p className="text-[8px] font-black text-slate-300 uppercase tracking-widest leading-none mb-1">{centerSub}</p>}
        {centerText && <p className="text-2xl font-black text-slate-800 tracking-tighter">{centerText}</p>}
      </div>
    </div>
  );
};

export const MiniBarChart: React.FC<{ data: number[], color: string, height?: number }> = ({ data, color, height = 12 }) => {
  const max = Math.max(...data) || 1;
  return (
    <div className="flex items-end gap-0.5" style={{ height: `${height}px` }}>
      {data.map((val, i) => (
        <div 
          key={i} 
          className="w-1.5 rounded-full transition-all duration-700 ease-out" 
          style={{ 
            height: `${(val / max) * 100}%`, 
            backgroundColor: color,
            opacity: 0.6 + (val / max) * 0.4
          }} 
        />
      ))}
    </div>
  );
};

export const SparkLine: React.FC<{ data: number[], color: string, width?: number, height?: number }> = ({ 
  data, 
  color, 
  width = 50, 
  height = 15 
}) => {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const points = data.map((d, i) => ({
    x: (i / (data.length - 1)) * width,
    y: height - ((d - min) / range) * height
  }));

  const pathData = `M ${points.map(p => `${p.x},${p.y}`).join(' L ')}`;

  return (
    <svg width={width} height={height} className="overflow-visible">
      <path
        d={pathData}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 2px ${color}88)` }}
      />
    </svg>
  );
};

export const DotsProgress: React.FC<{ percentage: number, color: string }> = ({ percentage, color }) => {
  const total = 5;
  const active = Math.ceil((percentage / 100) * total);
  return (
    <div className="flex gap-1">
      {[...Array(total)].map((_, i) => (
        <div 
          key={i} 
          className="w-1.5 h-1.5 rounded-full transition-colors duration-500" 
          style={{ backgroundColor: i < active ? color : 'rgba(255,255,255,0.3)' }} 
        />
      ))}
    </div>
  );
};
