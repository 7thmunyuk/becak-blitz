// Becak Blitz — all sound is synthesised with WebAudio. No audio files, no network:
// a handful of oscillators and one noise buffer cover the engine, the bell, the chimes
// and the crashes. The context starts on the first user gesture (autoplay policy).
export function createAudio() {
  let ctx = null;
  let master = null;
  let engineOsc = null;
  let engineGain = null;
  let muted = false;
  let noiseBuffer = null;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      const len = ctx.sampleRate;
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      return true;
    } catch {
      return false;
    }
  }

  function tone(freq, start, dur, type, vol, slideTo) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(start, dur, vol, filterFreq, slideTo) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + start;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    if (slideTo) filter.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    filter.Q.value = 1.1;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  return {
    /** Call on any user gesture: unlocks audio and starts the engine hum. */
    unlock() {
      if (!ensure()) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      if (!engineOsc) {
        engineOsc = ctx.createOscillator();
        engineOsc.type = 'sawtooth';
        engineOsc.frequency.value = 62;
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 320;
        engineGain = ctx.createGain();
        engineGain.gain.value = 0.0;
        engineOsc.connect(filter);
        filter.connect(engineGain);
        engineGain.connect(master);
        engineOsc.start();
      }
    },
    /** Engine hum follows the speed (0..1). Silent on the title screen. */
    setEngine(speed01, running) {
      if (!ctx || muted || !engineGain) return;
      const target = running ? 0.035 + speed01 * 0.05 : 0.0;
      engineGain.gain.setTargetAtTime(target, ctx.currentTime, 0.1);
      engineOsc.frequency.setTargetAtTime(58 + speed01 * 46, ctx.currentTime, 0.1);
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      return muted;
    },
    isMuted() {
      return muted;
    },
    honk() {
      // Two-tone becak bell: tin-tin.
      tone(880, 0, 0.12, 'square', 0.16);
      tone(659, 0.12, 0.16, 'square', 0.16);
    },
    pickup() {
      tone(660, 0, 0.1, 'sine', 0.2);
      tone(880, 0.09, 0.14, 'sine', 0.2);
    },
    deliver() {
      // Little fanfare.
      tone(523, 0, 0.12, 'triangle', 0.22);
      tone(659, 0.1, 0.12, 'triangle', 0.22);
      tone(784, 0.2, 0.12, 'triangle', 0.22);
      tone(1047, 0.3, 0.22, 'triangle', 0.24);
    },
    crash() {
      noise(0, 0.3, 0.5, 300, 90);
      tone(120, 0, 0.3, 'sine', 0.4, 45);
    },
    shield() {
      tone(1200, 0, 0.1, 'sine', 0.16, 900);
    },
    nearMiss() {
      noise(0, 0.28, 0.22, 500, 2600);
    },
    coin() {
      tone(1319, 0, 0.09, 'sine', 0.18);
      tone(1760, 0.08, 0.16, 'sine', 0.18);
    },
    power() {
      tone(440, 0, 0.1, 'triangle', 0.2);
      tone(554, 0.09, 0.1, 'triangle', 0.2);
      tone(659, 0.18, 0.16, 'triangle', 0.2);
    },
    waveClear() {
      tone(392, 0, 0.12, 'triangle', 0.22);
      tone(523, 0.11, 0.12, 'triangle', 0.22);
      tone(659, 0.22, 0.12, 'triangle', 0.22);
      tone(784, 0.33, 0.24, 'triangle', 0.24);
    },
    gameOver() {
      tone(392, 0, 0.22, 'triangle', 0.22);
      tone(330, 0.2, 0.22, 'triangle', 0.22);
      tone(262, 0.4, 0.22, 'triangle', 0.22);
      tone(196, 0.6, 0.45, 'triangle', 0.24);
    },
  };
}
