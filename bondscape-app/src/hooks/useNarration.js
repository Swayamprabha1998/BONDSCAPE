// SpeechSynthesis + sound sequencing hook
// Order: narration → animation + sounds → 1.5s beat → next step
import { useRef, useCallback, useEffect } from 'react';

export default function useNarration({ onStepComplete, sound }) {
  const synthRef  = useRef(null);
  const timerRef  = useRef(null);
  const speakId   = useRef(0); // incremented on every speak() AND cancel()

  useEffect(() => {
    synthRef.current = window.speechSynthesis;
    return () => {
      speakId.current++;           // invalidate any in-flight callbacks
      synthRef.current?.cancel();
      clearTimeout(timerRef.current);
    };
  }, []);

  const speak = useCallback((text, onAnimationStart) => {
    // Claim a new ID — any callback from a previous speak() will see a mismatch
    const myId = ++speakId.current;

    synthRef.current?.cancel();
    clearTimeout(timerRef.current);

    if (!synthRef.current) {
      onAnimationStart?.();
      timerRef.current = setTimeout(() => {
        if (speakId.current === myId) onStepComplete?.();
      }, 4000);
      return;
    }

    const utterance    = new SpeechSynthesisUtterance(text);
    utterance.rate     = 0.92;
    utterance.pitch    = 1.0;
    utterance.volume   = 1.0;

    const scheduleAdvance = (delay) => {
      timerRef.current = setTimeout(() => {
        if (speakId.current === myId) onStepComplete?.();
      }, delay);
    };

    utterance.onend = () => {
      if (speakId.current !== myId) return; // stale — a new speak/cancel happened
      onAnimationStart?.();
      scheduleAdvance(2000);
    };

    utterance.onerror = () => {
      if (speakId.current !== myId) return;
      onAnimationStart?.();
      scheduleAdvance(4000);
    };

    synthRef.current.speak(utterance);
  }, [onStepComplete]);

  const cancel = useCallback(() => {
    speakId.current++;             // invalidate ALL pending callbacks instantly
    synthRef.current?.cancel();
    clearTimeout(timerRef.current);
  }, []);

  const pause  = useCallback(() => synthRef.current?.pause(),  []);
  const resume = useCallback(() => synthRef.current?.resume(), []);

  return { speak, cancel, pause, resume };
}
