// Turkey Run — tiny synthesized sounds, no audio files.
// WebAudio oscillators only: a flap whoosh, a corn ding, a hit thud
// and a short escape fanfare. Silent until the first user gesture.

export function createSound() {
  let context = null;
  let muted = false;

  function ensureContext() {
    if (!context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(frequency, duration, type, volume, slideTo) {
    if (muted) return;
    const audio = ensureContext();
    if (!audio) return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audio.currentTime);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, audio.currentTime + duration);
    gain.gain.setValueAtTime(volume, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + duration);
  }

  return {
    unlock() {
      ensureContext();
    },
    setMuted(value) {
      muted = value;
    },
    playEvent(name) {
      if (name === 'flap') tone(420, 0.12, 'sine', 0.12, 720);
      else if (name === 'corn') tone(880, 0.14, 'triangle', 0.14, 1320);
      else if (name === 'hit') tone(140, 0.25, 'sawtooth', 0.16, 60);
      else if (name === 'stumble') tone(220, 0.18, 'square', 0.08, 140);
      else if (name === 'start') {
        tone(523, 0.12, 'triangle', 0.12);
        setTimeout(() => tone(659, 0.12, 'triangle', 0.12), 110);
      } else if (name === 'escaped') {
        [523, 659, 784, 1047].forEach((note, i) => {
          setTimeout(() => tone(note, 0.18, 'triangle', 0.14), i * 130);
        });
      } else if (name === 'caught') {
        tone(330, 0.3, 'sawtooth', 0.12, 110);
      }
    },
  };
}
