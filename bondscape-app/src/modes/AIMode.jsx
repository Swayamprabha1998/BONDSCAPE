import { useState, useEffect, useCallback, useRef } from 'react';
import MechanismCanvas from '../components/MechanismCanvas';
import BottomBar from '../components/BottomBar';
import useMechanism from '../hooks/useMechanism';
import useNarration from '../hooks/useNarration';
import useSound from '../hooks/useSound';
import { validateMechanism } from '../lib/validator';

export default function AIMode({ overview = false, onOverviewToggle }) {
  const [mechanism,  setMechanism]  = useState(null);
  const [predicting, setPredicting] = useState(false);
  const [error,      setError]      = useState('');
  const [r1,         setR1]         = useState('');
  const [r2,         setR2]         = useState('');

  const sound     = useSound();
  const mech      = useMechanism(mechanism);
  const cancelRef = useRef(null);
  const autoTimer = useRef(null);

  const advanceStep = useCallback(() => {
    if (mech.isLastStep) mech.setPlaying(false);
    else mech.nextStep();
  }, [mech.isLastStep, mech.nextStep]);

  const { speak, cancel } = useNarration({ onStepComplete: advanceStep, sound });
  cancelRef.current = cancel;

  useEffect(() => {
    if (overview) {
      cancelRef.current?.();
      mech.setPlaying(false);
    }
  }, [overview]); // eslint-disable-line

  useEffect(() => {
    if (!mech.currentStep || !mech.playing) return;
    cancelRef.current?.();
    clearTimeout(autoTimer.current);
    const step = mech.currentStep;
    mech.runStepAnimation(step, sound);
    sound.startAmbient();
    speak(step.narration, () => {});
  }, [mech.stepIndex, mech.playing]); // eslint-disable-line

  useEffect(() => () => {
    cancelRef.current?.();
    sound.stopAmbient();
    clearTimeout(autoTimer.current);
  }, []);

  const handleTogglePlay = useCallback(() => {
    if (mech.playing) {
      mech.setPlaying(false);
      cancelRef.current?.();
      sound.stopAmbient();
    } else {
      mech.setPlaying(true);
    }
  }, [mech.playing]);

  const handleNext = useCallback(() => { cancelRef.current?.(); mech.nextStep(); }, [mech.nextStep]);
  const handlePrev = useCallback(() => { cancelRef.current?.(); mech.prevStep(); }, [mech.prevStep]);

  const handlePredict = useCallback(async () => {
    if (!r1.trim() || !r2.trim()) return;
    setError('');
    setPredicting(true);
    cancelRef.current?.();
    mech.setPlaying(false);
    mech.reset();

    try {
      const res = await fetch('/api/predict-reaction', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ reactant1: r1.trim(), reactant2: r2.trim() }),
      });
      let data;
      try {
        data = await res.json();
      } catch {
        setError('API returned unreadable data. Please try again.');
        setPredicting(false);
        return;
      }

      if (!res.ok || !data.ok) {
        setError(data.error || 'Prediction failed. Please try again.');
        setPredicting(false);
        return;
      }
      const { valid, errors } = validateMechanism(data.mechanism);
      if (!valid) {
        console.error('Validation errors:', errors);
        setError(`Chemistry check failed: ${errors.join('; ')}. Please try different reactants.`);
        setPredicting(false);
        return;
      }
      setMechanism(data.mechanism);
      mech.setPlaying(true);
    } catch {
      setError(
        navigator.onLine
          ? 'Network/API error. If running locally, start with `vercel dev` so /api routes work.'
          : 'No internet connection. Use Rehearsal Mode to practice offline.'
      );
    } finally {
      setPredicting(false);
    }
  }, [r1, r2, mech]);

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#080b14' }}>

      {/* ── Top input bar ── */}
      {!overview && (
        <div style={{
          position: 'absolute', top: 14, left: 14, right: 250, zIndex: 10,
          display: 'flex', gap: 8,
        }}>
          <input
            value={r1}
            onChange={e => setR1(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handlePredict()}
            placeholder="Reactant 1 (e.g. acetaldehyde)"
            style={{
              flex: 1, padding: '7px 12px', borderRadius: 20,
              border: '0.5px solid rgba(255,255,255,0.18)',
              fontSize: 12, background: 'rgba(255,255,255,0.10)',
              color: '#fff', outline: 'none', fontFamily: 'inherit',
              backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
            }}
          />
          <input
            value={r2}
            onChange={e => setR2(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handlePredict()}
            placeholder="Reactant 2 (e.g. NaOH)"
            style={{
              flex: 1, padding: '7px 12px', borderRadius: 20,
              border: '0.5px solid rgba(255,255,255,0.18)',
              fontSize: 12, background: 'rgba(255,255,255,0.10)',
              color: '#fff', outline: 'none', fontFamily: 'inherit',
              backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)',
            }}
          />
          <button
            onClick={handlePredict}
            disabled={predicting || !r1.trim() || !r2.trim()}
            style={{
              padding: '7px 16px', borderRadius: 20,
              background: predicting ? 'rgba(100,100,100,0.5)' : '#378ADD',
              color: '#fff', border: 'none',
              fontSize: 12, fontWeight: 600, fontFamily: 'inherit',
              cursor: predicting ? 'not-allowed' : 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            {predicting ? 'Predicting…' : 'Predict'}
          </button>
        </div>
      )}

      {/* API / validation errors */}
      {error && (
        <div style={{
          position: 'absolute', top: 58, left: 14, right: 14, zIndex: 12,
          background: 'rgba(80,10,10,0.9)', border: '0.5px solid rgba(200,80,80,0.45)',
          borderRadius: 12, padding: '10px 14px', fontSize: 13, color: '#ffb3b3',
          textAlign: 'center',
        }}>
          {error}
        </div>
      )}

      {/* Placeholder */}
      {!mechanism && (
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          gap: 14, pointerEvents: 'none',
        }}>
          <div style={{ fontSize: 52, filter: 'grayscale(0.2)' }}>⚗️</div>
          <div style={{ fontSize: 15, fontWeight: 600, color: 'rgba(180,200,255,0.7)', letterSpacing: '0.02em' }}>
            Enter two reactants above to predict the mechanism
          </div>
        </div>
      )}

      {/* Cinematic mechanism canvas */}
      {mechanism && (
        <MechanismCanvas
          steps={mech.steps}
          activeIndex={mech.stepIndex}
          arrowProgress={mech.arrowProgress}
          overview={overview}
        />
      )}

      {/* Overview label */}
      {overview && mechanism && (
        <div style={{
          position: 'absolute', top: 16, left: '50%', zIndex: 10,
          transform: 'translateX(-50%)',
          background: 'rgba(8,11,20,0.88)',
          border: '0.5px solid rgba(100,140,255,0.25)',
          borderRadius: 20, padding: '5px 16px',
          fontSize: 11, fontWeight: 700, color: '#88aaff',
          letterSpacing: '0.08em', pointerEvents: 'none',
        }}>
          FULL MECHANISM — pinch or scroll to zoom
        </div>
      )}

      {/* Step info overlay */}
      {mech.currentStep && !overview && (
        <div style={{
          position: 'absolute', bottom: 88, left: 16, right: 16,
          background: 'rgba(8,11,20,0.82)', backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)', borderRadius: 14,
          border: '0.5px solid rgba(100,140,255,0.2)', padding: '9px 15px',
          pointerEvents: 'none', boxShadow: '0 4px 24px rgba(0,0,0,0.5)',
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#ffcc66', marginBottom: 3, letterSpacing: '0.05em' }}>
            Step {mech.stepIndex + 1} of {mech.steps.length} — {mech.currentStep.label}
          </div>
          <div style={{ fontSize: 11, color: 'rgba(200,210,240,0.85)', lineHeight: 1.55 }}>
            {mech.currentStep.narration}
          </div>
        </div>
      )}

      <BottomBar
        playing={mech.playing}
        onTogglePlay={handleTogglePlay}
        onNext={handleNext}
        onPrev={handlePrev}
        onUnlock={sound.unlock}
      />
    </div>
  );
}
