// Tiny synthesised sound: no audio files, just an oscillator and a gain envelope.
// The context is created on the first user gesture only, so the title screen and the
// screenshot scenes stay silent; every call guards for a missing context.
export function createAudio() {
  let context = null;

  function ensure() {
    if (context !== null) return context;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      context = null;
    }
    return context;
  }

  function blip(frequency, seconds, type, gain) {
    const ctx = ensure();
    if (ctx === null) return;
    if (ctx.state === 'suspended') ctx.resume();
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    envelope.gain.setValueAtTime(gain, ctx.currentTime);
    envelope.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
    oscillator.connect(envelope);
    envelope.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + seconds);
  }

  return {
    /** A short ping when a scan lands. */
    scan() { blip(880, 0.18, 'sine', 0.12); },
    /** Two notes when cargo comes aboard. */
    dock() {
      blip(523, 0.12, 'triangle', 0.12);
      setTimeout(() => blip(784, 0.16, 'triangle', 0.12), 110);
    },
    /** A low thud on an asteroid strike. */
    hit() { blip(90, 0.25, 'square', 0.16); },
    /** A rising arpeggio on mission complete. */
    win() {
      [523, 659, 784, 1047].forEach((frequency, index) => {
        setTimeout(() => blip(frequency, 0.22, 'triangle', 0.12), index * 130);
      });
    },
  };
}
