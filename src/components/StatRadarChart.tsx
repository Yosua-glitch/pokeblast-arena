import React from 'react';
import { RadarStats } from '../game/types';

interface StatRadarChartProps {
  stats: RadarStats;
  primaryColor: string;
  accentColor: string;
}

const AXES: Array<{ key: keyof RadarStats; label: string; fullLabel: string }> = [
  { key: 'speed', label: 'SPD', fullLabel: 'Speed' },
  { key: 'power', label: 'PWR', fullLabel: 'Blast Power' },
  { key: 'capacity', label: 'CAP', fullLabel: 'Bomb Cap' },
  { key: 'skill', label: 'SKL', fullLabel: 'Skill Impact' },
  { key: 'agility', label: 'AGI', fullLabel: 'Detonation Tempo' },
  { key: 'defense', label: 'DEF', fullLabel: 'Defense' },
];

export const StatRadarChart: React.FC<StatRadarChartProps> = ({
  stats,
  primaryColor,
  accentColor,
}) => {
  const cx = 110;
  const cy = 98;
  const radius = 64;
  const levels = [0.33, 0.66, 1.0];

  const getPoint = (index: number, pct: number) => {
    const angle = -Math.PI / 2 + (index * Math.PI * 2) / AXES.length;
    return {
      x: cx + Math.cos(angle) * radius * pct,
      y: cy + Math.sin(angle) * radius * pct,
    };
  };

  const statPoints = AXES.map((axis, idx) => getPoint(idx, stats[axis.key] / 100));
  const polygonPoints = statPoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      {/* Hexagonal SVG Radar */}
      <div className="shrink-0">
        <svg
          viewBox="0 0 220 196"
          className="w-44 h-40"
          role="img"
          aria-label="Fighter hexagonal stat radar chart"
        >
          {/* Guide Hexagons */}
          {levels.map((lvl) => {
            const ring = AXES.map((_, idx) => {
              const p = getPoint(idx, lvl);
              return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
            }).join(' ');
            return (
              <polygon
                key={lvl}
                points={ring}
                fill={lvl === 1 ? 'rgba(15, 23, 42, 0.6)' : 'none'}
                stroke="rgba(148, 163, 184, 0.24)"
                strokeWidth="1"
              />
            );
          })}

          {/* Spokes */}
          {AXES.map((axis, idx) => {
            const outer = getPoint(idx, 1);
            const lbl = getPoint(idx, 1.24);
            return (
              <g key={axis.key}>
                <line
                  x1={cx}
                  y1={cy}
                  x2={outer.x}
                  y2={outer.y}
                  stroke="rgba(148, 163, 184, 0.2)"
                  strokeWidth="1"
                />
                <text
                  x={lbl.x}
                  y={lbl.y + 3}
                  textAnchor="middle"
                  className="fill-slate-300 font-mono-num text-[10px] font-bold"
                >
                  {axis.label}
                </text>
              </g>
            );
          })}

          {/* Active Fighter Stat Polygon */}
          <polygon
            points={polygonPoints}
            fill={primaryColor}
            fillOpacity={0.34}
            stroke={accentColor}
            strokeWidth="2.2"
            strokeLinejoin="round"
            className="transition-all duration-200"
          />

          {/* Vertex Nodes */}
          {statPoints.map((pt, idx) => (
            <circle
              key={AXES[idx].key}
              cx={pt.x}
              cy={pt.y}
              r="3.2"
              fill={accentColor}
              stroke="#0F172A"
              strokeWidth="1.2"
              className="transition-all duration-200"
            />
          ))}
        </svg>
      </div>

      {/* Animated RPG Stat Bars */}
      <div className="flex-1 w-full space-y-1.5">
        {AXES.map((axis) => {
          const val = stats[axis.key];
          return (
            <div key={axis.key} className="space-y-0.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-slate-300 font-medium">{axis.fullLabel}</span>
                <span className="font-mono-num font-bold text-white">{val}</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-200"
                  style={{
                    width: `${val}%`,
                    backgroundColor: primaryColor,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
