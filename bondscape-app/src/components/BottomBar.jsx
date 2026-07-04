export default function BottomBar({
  playing, onTogglePlay,
  onNext, onPrev,
  onUnlock,
}) {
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
