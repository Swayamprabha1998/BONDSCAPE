import { useEffect, useCallback } from 'react';
import MoleculeScene from '../components/MoleculeScene';
import FlaskScene from '../components/FlaskScene';
import StepCard from '../components/StepCard';
import BottomBar from '../components/BottomBar';
import useMechanism from '../hooks/useMechanism';
import useNarration from '../hooks/useNarration';
import useSound from '../hooks/useSound';
import rehearsal from '../data/rehearsal.json';

export default function RehearsalMode() {
  const sound = useSound();
  const mech  = useMechanism(rehearsal);

  const { speak, cancel } = useNarration({
    onStepComplete: mech.nextStep,
    sound,
  });

  useEffect(() => {
    if (!mech.currentStep || !mech.playing) return;
    sound.startAmbient();
    speak(
      mech.currentStep.narration,
      () => mech.runStepAnimation(mech.currentStep, sound)
    );
    return () => cancel();
  }, [mech.stepIndex, mech.playing]);

  useEffect(() => {
    mech.setPlaying(true);
  }, []);

  const step = mech.currentStep;

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#F5F0E8' }}>
      <div style={{
        position: 'absolute', inset: 0,
        opacity: mech.zoomed ? 0 : 1,
        transition: 'opacity 0.8s ease',
        pointerEvents: 'none',
      }}>
        <FlaskScene
          flaskColor={step?.flaskColor || '#e8d4c0'}
          flaskEffect={step?.flaskEffect || 'fizz'}
          temperature={step?.temperature || 'reflux'}
        />
      </div>

      <div style={{
        position: 'absolute', inset: 0,
        opacity: mech.zoomed ? 1 : 0,
        transition: 'opacity 0.8s ease',
      }}>
        <MoleculeScene
          step={step}
          arrowProgress={mech.arrowProgress}
          zoomed={mech.zoomed}
        />
      </div>

      <StepCard
        step={step}
        stepIndex={mech.stepIndex}
        totalSteps={mech.steps.length}
        mode="rehearsal"
      />

      <BottomBar
        playing={mech.playing}
        onTogglePlay={() => {
          mech.setPlaying(p => !p);
          if (mech.playing) { cancel(); sound.stopAmbient(); }
        }}
        onNext={mech.nextStep}
        onPrev={mech.prevStep}
        mode="rehearsal"
      />
    </div>
  );
}
