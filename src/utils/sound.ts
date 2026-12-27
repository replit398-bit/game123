let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  frequency: number,
  duration = 0.08,
  type: OscillatorType = 'sine',
  volume = 0.06,
  muted = false
) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sfx = {
  click: (muted = false) => playTone(520, 0.05, 'triangle', 0.04, muted),
  score: (muted = false) => {
    playTone(587.33, 0.07, 'sine', 0.05, muted);
    setTimeout(() => playTone(880, 0.09, 'sine', 0.05, muted), 55);
  },
  pop: (muted = false) => playTone(420, 0.06, 'sine', 0.05, muted),
  hit: (muted = false) => playTone(200, 0.09, 'square', 0.03, muted),
  win: (muted = false) => {
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.14, 'triangle', 0.05, muted), i * 80);
    });
  },
  gameOver: (muted = false) => {
    [320, 260, 195].forEach((freq, i) => {
      setTimeout(() => playTone(freq, 0.14, 'sawtooth', 0.03, muted), i * 95);
    });
  },
  simon: (index: number, muted = false) => {
    const freqs = [329.63, 440, 554.37, 659.25];
    playTone(freqs[index % 4], 0.24, 'sine', 0.07, muted);
  },
};
