import React from 'react';

export default function ProgressBar({ current = 1, total = 4 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', maxWidth: '360px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
        <span style={{ fontWeight: 600 }}>Question Progress</span>
        <span style={{ color: 'var(--indigo-light)', fontWeight: 700 }}>{current} <span style={{ color: 'var(--text-muted)' }}>/ {total}</span></span>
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
                background: isCompleted ? 'var(--indigo)' : isActive ? 'var(--indigo-light)' : 'rgba(255,255,255,0.08)',
                boxShadow: isActive ? '0 0 12px var(--indigo)' : 'none',
                transition: 'background 0.4s, box-shadow 0.4s',
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
