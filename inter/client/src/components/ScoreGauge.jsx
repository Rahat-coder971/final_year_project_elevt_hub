import React from 'react';

const getColor = (score) => {
  if (score >= 76) return { stroke: '#10b981', glow: 'rgba(16,185,129,0.4)', label: 'Passed', labelColor: '#10b981' };
  if (score >= 50)  return { stroke: '#f59e0b', glow: 'rgba(245,158,11,0.4)', label: 'Borderline', labelColor: '#f59e0b' };
  return { stroke: '#f43f5e', glow: 'rgba(244,63,94,0.4)', label: 'Needs Retake', labelColor: '#f43f5e' };
};

export default function ScoreGauge({ score = 0 }) {
  const size = 200;
  const strokeWidth = 14;
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;
  const clampedScore = Math.max(0, Math.min(100, score));
  const offset = circumference - (clampedScore / 100) * circumference;
  const { stroke, glow, label, labelColor } = getColor(clampedScore);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
      <svg width={size} height={size} style={{ filter: `drop-shadow(0 0 16px ${glow})`, overflow: 'visible' }}>
        {/* Track */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={stroke} strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)' }}
        />
        {/* Score text */}
        <text x="50%" y="44%" textAnchor="middle" fill="#f1f5f9"
          style={{ fontSize: '2.6rem', fontWeight: 800, fontFamily: 'Inter' }}>
          {clampedScore}
        </text>
        <text x="50%" y="60%" textAnchor="middle" fill="#94a3b8"
          style={{ fontSize: '0.85rem', fontFamily: 'Inter' }}>
          / 100
        </text>
      </svg>
      <span style={{ fontSize: '1rem', fontWeight: 700, color: labelColor, letterSpacing: '0.04em' }}>
        {label}
      </span>
    </div>
  );
}
