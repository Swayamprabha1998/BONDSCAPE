import { useEffect, useCallback, useRef } from 'react';
import MechanismCanvas from '../components/MechanismCanvas';
import BottomBar from '../components/BottomBar';
import useMechanism from '../hooks/useMechanism';
import useNarration from '../hooks/useNarration';
import useSound from '../hooks/useSound';
import aldol from '../data/aldol.json';

export default function FlagshipMode({ overview = false, onOverviewToggle }) {
  const sound     = useSound();
  const mech      = useMechanism(aldol);
  const autoTimer = useRef(null);
  const cancelRef = useRef(null);

  const advanceStep = useCallback(() => {
    if (mech.isLastStep) mech.setPlaying(false);
    else mech.nextStep();
  }, [mech.isLastStep, mech.nextStep]);

  const { speak, cancel } = useNarration({ onStepComplete: advanceStep, sound });
  cancelRef.current = cancel;

  // Pause when entering overview
  useEffect(() => {
    if (overview) {
      cancelRef.current?.();
      mech.setPlaying(false);
    }
  }, [overview]); // eslint-disable-line

  // Run animation + narration whenever step changes while playing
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

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#080b14' }}>

      <MechanismCanvas
        steps={mech.steps}
        activeIndex={mech.stepIndex}
        arrowProgress={mech.arrowProgress}
        overview={overview}
      />

      {/* Overview label */}
      {overview && (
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

      {/* Step info overlay — hidden in overview */}
      {mech.currentStep && !overview && (
        <div style={{
          position:      'absolute',
          bottom:        88,
          left:          16,
          right:         16,
          background:    'rgba(8,11,20,0.82)',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
          borderRadius:  14,
          border:        '0.5px solid rgba(100,140,255,0.2)',
          padding:       '9px 15px',
          pointerEvents: 'none',
          boxShadow:     '0 4px 24px rgba(0,0,0,0.5)',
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
        mode="flagship"
        onUnlock={sound.unlock}
      />
    </div>
  );
}
