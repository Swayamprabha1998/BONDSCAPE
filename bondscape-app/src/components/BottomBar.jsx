import { useState } from 'react';

export default function BottomBar({
  playing, onTogglePlay,
  onNext, onPrev,
  mode,
  onPredict,
  predicting = false,
  onUnlock,
}) {
  const [r1, setR1] = useState('');
  const [r2, setR2] = useState('');

  const isAI = mode === 'ai';

  return (
    <div style={{
      position: 'absolute', bottom: 14, left: 14, right: 14, zIndex: 10,
      background: 'rgba(255,255,255,0.85)',
      border: '0.5px solid rgba(255,255,255,0.95)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      borderRadius: 16,
      padding: '10px 14px',
    }}>
      {/* AI Mode input row */}
      {isAI && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
          <input
            value={r1}
            onChange={e => setR1(e.target.value)}
            placeholder="Reactant 1 (e.g. acetaldehyde)"
            style={{
              flex: 1, padding: '7px 10px', borderRadius: 8,
              border: '0.5px solid rgba(0,0,0,0.15)',
              fontSize: 12, background: 'rgba(255,255,255,0.8)',
              outline: 'none', fontFamily: 'inherit',
            }}
          />
          <input
            value={r2}
            onChange={e => setR2(e.target.value)}
            placeholder="Reactant 2 (e.g. NaOH)"
            style={{
              flex: 1, padding: '7px 10px', borderRadius: 8,
              border: '0.5px solid rgba(0,0,0,0.15)',
              fontSize: 12, background: 'rgba(255,255,255,0.8)',
              outline: 'none', fontFamily: 'inherit',
            }}
          />
          <button
            onClick={() => onPredict?.(r1, r2)}
            disabled={predicting || !r1.trim() || !r2.trim()}
            style={{
              padding: '7px 14px', borderRadius: 8,
              background: predicting ? '#aaa' : '#378ADD',
              color: '#fff', border: 'none',
              fontSize: 12, fontWeight: 500, fontFamily: 'inherit',
              cursor: predicting ? 'not-allowed' : 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {predicting ? 'Predicting…' : 'Predict'}
          </button>
        </div>
      )}

      {/* Controls row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {/* Prev */}
        <button
          onClick={onPrev}
          style={{
            width: 32, height: 32, borderRadius: '50%',
            border: '0.5px solid rgba(0,0,0,0.12)',
            background: 'rgba(255,255,255,0.9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, color: '#555', cursor: 'pointer',
          }}
        >‹</button>

        {/* Play/Pause */}
        <button
          onClick={() => { onUnlock?.(); onTogglePlay(); }}
          style={{
            width: 40, height: 40, borderRadius: '50%',
            border: '0.5px solid rgba(0,0,0,0.12)',
            background: '#BA7517',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, color: '#fff', cursor: 'pointer',
          }}
        >
          {playing ? '⏸' : '▶'}
        </button>

        {/* Next */}
        <button
          onClick={onNext}
          style={{
            width: 32, height: 32, borderRadius: '50%',
            border: '0.5px solid rgba(0,0,0,0.12)',
            background: 'rgba(255,255,255,0.9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 16, color: '#555', cursor: 'pointer',
          }}
        >›</button>
      </div>
    </div>
  );
}
