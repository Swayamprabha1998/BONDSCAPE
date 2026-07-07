import { useState, useCallback } from 'react';
import LibraryMode from './modes/LibraryMode';
import ModeMenu from './components/ModeMenu';
import './styles/global.css';

function App() {
  const [mode,     setMode]     = useState('library');
  const [overview, setOverview] = useState(false);

  const handleModeChange = useCallback((m) => {
    setMode(m);
    setOverview(false);
  }, []);

  const handleOverviewToggle = useCallback(() => setOverview(v => !v), []);

  const renderMode = () => {
    return <LibraryMode overview={overview} onOverviewToggle={handleOverviewToggle} />;
  };

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden' }}>
      {renderMode()}

      {/* ── Top-right controls: Overview button + Mode menu ── */}
      <div style={{
        position: 'absolute', top: 14, right: 14, zIndex: 200,
        display: 'flex', alignItems: 'center', gap: 8,
      }}>
        <button
            onClick={handleOverviewToggle}
            title={overview ? 'Back to step view' : 'View full mechanism'}
            style={{
              background:   overview ? 'rgba(80,110,220,0.28)' : 'rgba(8,11,20,0.80)',
              border:       `0.5px solid ${overview ? 'rgba(100,140,255,0.55)' : 'rgba(100,140,255,0.25)'}`,
              borderRadius: 20,
              padding:      '6px 13px',
              cursor:       'pointer',
              display:      'flex', alignItems: 'center', gap: 6,
              backdropFilter:       'blur(12px)',
              WebkitBackdropFilter: 'blur(12px)',
              transition:   'all 0.22s',
            }}
          >
            <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
              {overview
                ? <path d="M2 2L11 11M11 2L2 11" stroke="#88aaff" strokeWidth="1.6" strokeLinecap="round"/>
                : <>
                    <rect x="0.6" y="0.6" width="4.8" height="4.8" rx="1" stroke="#88aaff" strokeWidth="1.1" fill="none"/>
                    <rect x="7.6" y="0.6" width="4.8" height="4.8" rx="1" stroke="#88aaff" strokeWidth="1.1" fill="none"/>
                    <rect x="0.6" y="7.6" width="4.8" height="4.8" rx="1" stroke="#88aaff" strokeWidth="1.1" fill="none"/>
                    <rect x="7.6" y="7.6" width="4.8" height="4.8" rx="1" stroke="#88aaff" strokeWidth="1.1" fill="none"/>
                  </>
              }
            </svg>
            <span style={{ fontSize: 12, fontWeight: 600, color: '#88aaff', letterSpacing: '0.03em' }}>
              {overview ? 'Back' : 'Overview'}
            </span>
        </button>

        <ModeMenu currentMode={mode} onModeChange={handleModeChange} />
      </div>
    </div>
  );
}

export default App;
