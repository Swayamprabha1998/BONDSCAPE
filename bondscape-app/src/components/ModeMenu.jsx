import { useState } from 'react';

const MODES = [
  { id: 'flagship',  label: 'Flagship',  icon: '⚗️' },
  { id: 'ai',        label: 'AI Mode',   icon: '🤖' },
  { id: 'rehearsal', label: 'Rehearsal', icon: '🎬' },
];

export default function ModeMenu({ currentMode, onModeChange }) {
  const [open, setOpen] = useState(false);
  const current = MODES.find(m => m.id === currentMode) || MODES[0];

  return (
    <div style={{ position: 'relative' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          background: 'rgba(255,255,255,0.85)',
          border: '0.5px solid rgba(255,255,255,0.95)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderRadius: 20,
          padding: '6px 14px',
          fontSize: 12, fontWeight: 500,
          color: '#1a1a1a', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 6,
        }}
      >
        <span>{current.icon}</span>
        <span>{current.label}</span>
        <span style={{ fontSize: 10, color: '#888' }}>{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div style={{
          position: 'absolute', top: 42, right: 0,
          background: 'rgba(255,255,255,0.92)',
          border: '0.5px solid rgba(255,255,255,0.95)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderRadius: 14, overflow: 'hidden',
          minWidth: 140,
          boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
        }}>
          {MODES.map(m => (
            <button
              key={m.id}
              onClick={() => { onModeChange(m.id); setOpen(false); }}
              style={{
                width: '100%', textAlign: 'left',
                padding: '10px 16px',
                background: m.id === currentMode ? 'rgba(186,117,23,0.08)' : 'transparent',
                border: 'none',
                borderBottom: '0.5px solid rgba(0,0,0,0.06)',
                fontSize: 13, fontFamily: 'inherit',
                color: m.id === currentMode ? '#854F0B' : '#333',
                fontWeight: m.id === currentMode ? 600 : 400,
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 8,
              }}
            >
              <span>{m.icon}</span>
              <span>{m.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
