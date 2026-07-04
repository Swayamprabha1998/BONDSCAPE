const BADGES = {
  flagship:  { text: 'Chemically verified', bg: '#EAF3DE', color: '#3B6D11' },
  ai:        { text: 'AI predicted · verify before citing', bg: '#E6F1FB', color: '#185FA5' },
  rehearsal: { text: 'Rehearsal mode', bg: '#FAEEDA', color: '#854F0B' },
};

export default function StepCard({ step, stepIndex, totalSteps, mode = 'flagship' }) {
  if (!step) return null;
  const badge = BADGES[mode] || BADGES.flagship;

  return (
    <div style={{
      position: 'absolute', top: 14, left: 14, right: 14, zIndex: 10,
      background: 'rgba(255,255,255,0.82)',
      border: '0.5px solid rgba(255,255,255,0.95)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      borderRadius: 14,
      padding: '10px 14px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
    }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
          <span style={{ fontSize: 11, color: '#888' }}>
            Step {stepIndex + 1} of {totalSteps}
          </span>
          <span style={{
            fontSize: 10, fontWeight: 500,
            padding: '2px 9px', borderRadius: 20,
            background: badge.bg, color: badge.color,
          }}>
            {badge.text}
          </span>
        </div>
        <div style={{ fontSize: 15, fontWeight: 600, color: '#1a1a1a' }}>
          {step.label}
        </div>
        <div style={{ fontSize: 11, color: '#666', marginTop: 2, maxWidth: 320 }}>
          {step.narration?.slice(0, 80)}{step.narration?.length > 80 ? '…' : ''}
        </div>
      </div>

      {/* Progress dots */}
      <div style={{ display: 'flex', gap: 5, alignItems: 'center', paddingTop: 4 }}>
        {Array.from({ length: totalSteps }, (_, i) => (
          <div key={i} style={{
            height: 6,
            width: i === stepIndex ? 18 : 6,
            borderRadius: i === stepIndex ? 3 : '50%',
            background: i === stepIndex ? '#BA7517' : '#ddd',
            transition: 'all 0.3s ease',
          }} />
        ))}
      </div>
    </div>
  );
}
