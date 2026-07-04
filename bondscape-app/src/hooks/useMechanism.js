// Step state machine — reveal phase → animate phase → hold
import { useState, useCallback, useRef } from 'react';

const REVEAL_DUR = 900;  // ms — atoms scale in
const ARROW_DUR  = 1000; // ms per arrow
const BOND_DUR   = 1400; // ms bond form/break
const ARROW_START_FRAC = 0.55; // arrows start after 55% of reveal

export default function useMechanism(mechanism) {
  const [stepIndex,     setStepIndex]     = useState(0);
  const [playing,       setPlaying]       = useState(false);
  const [arrowProgress, setArrowProgress] = useState({});
  const animFrameRef = useRef(null);

  const steps       = mechanism?.steps || [];
  const currentStep = steps[stepIndex] || null;
  const isLastStep  = stepIndex === steps.length - 1;

  const clearAnim = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
  };

  // Animate: reveal atoms → draw arrows → form/break bonds
  const runStepAnimation = useCallback((step, sound) => {
    if (!step) return;
    clearAnim();
    setArrowProgress({});

    const arrows     = step.arrows || [];
    const bonds      = step.bonds  || [];
    const ARROW_START = REVEAL_DUR * ARROW_START_FRAC;
    let start       = null;
    let brokeSound  = false;
    let formedSound = false;

    if (arrows.length > 0) sound?.playArrow(arrows.length * (ARROW_DUR / 1000));

    function tick(ts) {
      if (!start) start = ts;
      const elapsed = ts - start;
      const prog = {};

      // ── Reveal phase 0→1 ──────────────────────────────────────────────
      prog.reveal = Math.min(1, elapsed / REVEAL_DUR);

      // ── Arrow draw (staggered, delayed until reveal is underway) ──────
      arrows.forEach((_, i) => {
        const offset = ARROW_START + i * ARROW_DUR * 0.5;
        prog[`arrow_${i}`] = Math.max(0, Math.min(1, (elapsed - offset) / ARROW_DUR));
      });

      // ── Bond animation (starts with arrows) ───────────────────────────
      bonds.forEach(b => {
        if (b.state === 'forming') {
          prog[b.id] = Math.max(0, Math.min(1, (elapsed - ARROW_START) / BOND_DUR));
          if (!formedSound && prog[b.id] > 0.5) { sound?.playForm(); formedSound = true; }
        }
        if (b.state === 'breaking') {
          prog[b.id] = Math.max(0, Math.min(1, (elapsed - ARROW_START) / BOND_DUR));
          if (!brokeSound && prog[b.id] > 0.3) { sound?.playBreak(); brokeSound = true; }
        }
      });

      setArrowProgress({ ...prog });

      const totalDur = REVEAL_DUR + Math.max(
        BOND_DUR * 1.2,
        arrows.length * ARROW_DUR * 0.5 + ARROW_DUR
      );
      if (elapsed < totalDur) animFrameRef.current = requestAnimationFrame(tick);
    }

    animFrameRef.current = requestAnimationFrame(tick);
  }, []);

  const goToStep = useCallback((index) => {
    if (index < 0 || index >= steps.length) return;
    clearAnim();
    setStepIndex(index);
    setArrowProgress({});
  }, [steps.length]);

  const nextStep = useCallback(() => { if (!isLastStep) goToStep(stepIndex + 1); }, [stepIndex, isLastStep, goToStep]);
  const prevStep = useCallback(() => { if (stepIndex > 0) goToStep(stepIndex - 1); }, [stepIndex, goToStep]);
  const reset    = useCallback(() => goToStep(0), [goToStep]);

  return {
    currentStep, stepIndex, steps,
    playing, setPlaying,
    arrowProgress,
    isLastStep,
    runStepAnimation,
    nextStep, prevStep, reset, goToStep,
  };
}
