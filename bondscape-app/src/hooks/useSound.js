// Web Audio API — procedurally generated, zero files, works offline
// AudioContext created ONLY on first user interaction (browser policy)
import { useRef, useCallback } from 'react';

export default function useSound() {
  const ctxRef     = useRef(null);
  const ambientRef = useRef(null);
  const ambGainRef = useRef(null);
  const unlockedRef = useRef(false);

  function getCtx() {
    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (ctxRef.current.state === 'suspended') {
      ctxRef.current.resume();
    }
    return ctxRef.current;
  }

  // Call this on any user gesture (play button tap, etc.)
  const unlock = useCallback(() => {
    if (unlockedRef.current) return;
    try {
      const ctx = getCtx();
      // Play a silent buffer to unlock
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      unlockedRef.current = true;
    } catch (e) {}
  }, []);

  const playBreak = useCallback(() => {
    try {
      const ctx = getCtx();
      const dur = 0.12;
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * dur), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.4, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1000;
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      src.start();
    } catch (e) {}
  }, []);

  const playForm = useCallback(() => {
    try {
      const ctx = getCtx();
      [880, 1320, 1760].forEach((freq, i) => {
        const osc  = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.02);
        gain.gain.linearRampToValueAtTime(0.15 / (i + 1), ctx.currentTime + i * 0.02 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.02);
        osc.stop(ctx.currentTime + 0.5);
      });
    } catch (e) {}
  }, []);

  const playArrow = useCallback((duration = 1.2) => {
    try {
      const ctx = getCtx();
      const buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * duration), ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(300, ctx.currentTime);
      filter.frequency.linearRampToValueAtTime(2800, ctx.currentTime + duration);
      filter.Q.value = 4;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.08);
      gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + duration - 0.08);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      src.start();
    } catch (e) {}
  }, []);

  const startAmbient = useCallback((volume = 0.06) => {
    if (!unlockedRef.current) return; // don't try until unlocked
    try {
      const ctx = getCtx();
      if (ambientRef.current) {
        try { ambientRef.current.stop(); } catch (_) {}
      }
      const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 350;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0, ctx.currentTime);
      gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + 0.6);
      src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
      src.start();
      ambientRef.current = src;
      ambGainRef.current = gain;
    } catch (e) {}
  }, []);

  const stopAmbient = useCallback(() => {
    try {
      if (ambientRef.current && ctxRef.current) {
        ambGainRef.current?.gain.linearRampToValueAtTime(0, ctxRef.current.currentTime + 0.4);
        ambientRef.current.stop(ctxRef.current.currentTime + 0.5);
        ambientRef.current = null;
      }
    } catch (e) {}
  }, []);

  return { unlock, playBreak, playForm, playArrow, startAmbient, stopAmbient };
}
