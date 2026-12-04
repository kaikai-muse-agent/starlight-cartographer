// All sound is synthesized with Web Audio: no audio files are shipped. The engine
// is a low sawtooth whose pitch follows thrust, the scan is a ping with a decaying
// echo, a discovery is a short major arpeggio, and an event is a two-tone alarm.
// The audio context is created on the first user gesture; muted state is kept here.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let engineOsc = null;
  let engineGain = null;
  let engineFilter = null;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      engineOsc = ctx.createOscillator();
      engineOsc.type = 'sawtooth';
      engineOsc.frequency.value = 52;
      engineFilter = ctx.createBiquadFilter();
      engineFilter.type = 'lowpass';
      engineFilter.frequency.value = 320;
      engineGain = ctx.createGain();
      engineGain.gain.value = 0;
      engineOsc.connect(engineFilter);
      engineFilter.connect(engineGain);
      engineGain.connect(ctx.destination);
      engineOsc.start();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  function blip(freq, dur, type, vol, when = 0) {
    if (!ensure() || muted) return;
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  return {
    /** Call from any key or click handler so the browser allows sound. */
    unlock() {
      ensure();
      if (ctx && ctx.state === 'suspended') ctx.resume();
    },
    toggleMute() {
      muted = !muted;
      if (engineGain) engineGain.gain.value = 0;
      return muted;
    },
    isMuted() {
      return muted;
    },
    /** Continuous engine hum; thrust 0..1 sets pitch and volume. */
    engine(thrust) {
      if (!ensure() || muted) return;
      const target = thrust > 0 ? 0.05 + thrust * 0.05 : 0;
      engineGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
      engineOsc.frequency.setTargetAtTime(52 + thrust * 46, ctx.currentTime, 0.1);
      engineFilter.frequency.setTargetAtTime(320 + thrust * 900, ctx.currentTime, 0.1);
    },
    /** A scan ping; the echo spacing hints at distance. */
    scanPing(signal) {
      blip(880, 0.5, 'sine', 0.16);
      blip(880, 0.4, 'sine', 0.08, 0.12 + (1 - signal) * 0.35);
    },
    /** A discovery lands: a rising major arpeggio. */
    discovery() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => blip(f, 0.55, 'triangle', 0.14, i * 0.09));
    },
    /** A sample completes: a soft two-note tick. */
    sample() {
      blip(660, 0.18, 'triangle', 0.12);
      blip(990, 0.3, 'triangle', 0.12, 0.12);
    },
    /** A random event demands attention: two low alarm tones. */
    alarm() {
      blip(220, 0.35, 'square', 0.07);
      blip(174, 0.4, 'square', 0.07, 0.22);
    },
    /** A button or panel click. */
    click() {
      blip(1200, 0.06, 'sine', 0.06);
    },
  };
}
