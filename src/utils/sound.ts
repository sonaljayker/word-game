let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!audioContext) {
    audioContext = new AudioCtx();
  }
  if (audioContext.state === 'suspended') {
    void audioContext.resume();
  }
  return audioContext;
}

function playTone(
  frequency: number,
  durationMs: number,
  type: OscillatorType = 'sine',
  volume = 0.05,
  delayMs = 0,
): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const startTime = ctx.currentTime + delayMs / 1000;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, startTime);

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      startTime + durationMs / 1000,
    );

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(startTime);
    oscillator.stop(startTime + durationMs / 1000);
  } catch {
    // Ignore audio failures when blocked by browser autoplay policy
  }
}

export function playKeySound(enabled: boolean): void {
  if (!enabled) return;
  playTone(440, 35, 'triangle', 0.03);
}

export function playInvalidSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(210, 90, 'sawtooth', 0.03, 0);
  playTone(170, 110, 'sawtooth', 0.03, 95);
}

export function playWinSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(523.25, 110, 'sine', 0.05, 0);
  playTone(659.25, 110, 'sine', 0.05, 90);
  playTone(783.99, 200, 'sine', 0.06, 180);
}

export function playLossSound(enabled: boolean): void {
  if (!enabled) return;
  playTone(330, 140, 'sine', 0.04, 0);
  playTone(261.63, 220, 'sine', 0.04, 150);
}
