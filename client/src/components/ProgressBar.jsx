import React from 'react';

export default function ProgressBar({ current = 1, total = 4 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', maxWidth: '360px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#94a3b8' }}>
        <span style={{ fontWeight: 600 }}>Question Progress</span>
        <span style={{ color: '#6366f1', fontWeight: 700 }}>{current} <span style={{ color: '#64748b' }}>/ {total}</span></span>
      </div>
      <div style={{ display: 'flex', gap: '6px' }}>
        {Array.from({ length: total }).map((_, i) => {
          const isCompleted = i < current - 1;
          const isActive = i === current - 1;
          return (
            <div
              key={i}
              style={{
                flex: 1, height: '4px', borderRadius: '99px',
                background: isCompleted ? '#6366f1' : isActive ? '#818cf8' : 'rgba(0,0,0,0.08)',
                boxShadow: isActive ? '0 0 12px rgba(99, 102, 241, 0.4)' : 'none',
                transition: 'background 0.4s, box-shadow 0.4s',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
