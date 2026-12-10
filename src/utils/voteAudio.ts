export interface FanfareNote {
  freq: number;
  startSec: number;
  durationSec: number;
  gain: number;
  type: OscillatorType;
}

export const VOTE_MUSIC_DURATION_MS = 3000;

/**
 * Returns a deterministic 3.0-second celebratory EVM + Indian pentatonic chime schedule.
 */
export function getVoteFanfareNotes(): FanfareNote[] {
  return [
    // Initial crisp EVM confirmation beep
    { freq: 1760, startSec: 0.0, durationSec: 0.22, gain: 0.14, type: 'sine' },
    // Rising civic celebration phrase (C5 - E5 - G5 - A5 - C6)
    { freq: 523.25, startSec: 0.28, durationSec: 0.35, gain: 0.16, type: 'triangle' },
    { freq: 659.25, startSec: 0.58, durationSec: 0.35, gain: 0.16, type: 'triangle' },
    { freq: 783.99, startSec: 0.88, durationSec: 0.35, gain: 0.17, type: 'triangle' },
    { freq: 880.0, startSec: 1.18, durationSec: 0.35, gain: 0.16, type: 'triangle' },
    { freq: 1046.5, startSec: 1.48, durationSec: 0.55, gain: 0.19, type: 'triangle' },
    // Warm resolving harmonic chord sustaining through 3.0s
    { freq: 523.25, startSec: 2.05, durationSec: 0.95, gain: 0.1, type: 'sine' },
    { freq: 659.25, startSec: 2.05, durationSec: 0.95, gain: 0.1, type: 'sine' },
    { freq: 783.99, startSec: 2.05, durationSec: 0.95, gain: 0.11, type: 'sine' },
    { freq: 1046.5, startSec: 2.1, durationSec: 0.9, gain: 0.14, type: 'triangle' },
  ];
}

/**
 * Plays a 3-second official electronic ballot confirmation melody via Web Audio API.
 * Must be triggered from a user interaction (Vote button click or Enter key).
 */
export function playVoteConfirmationMusic(): boolean {
  if (typeof window === 'undefined') return false;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

  if (!AudioCtx) return false;

  try {
    const ctx = new AudioCtx();
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.85, ctx.currentTime);
    master.connect(ctx.destination);

    const now = ctx.currentTime;
    const notes = getVoteFanfareNotes();

    notes.forEach((note) => {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = note.type;
      osc.frequency.setValueAtTime(note.freq, now + note.startSec);

      const start = now + note.startSec;
      const end = start + note.durationSec;

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(note.gain, start + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, end);

      osc.connect(env);
      env.connect(master);

      osc.start(start);
      osc.stop(end + 0.02);
    });

    window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, VOTE_MUSIC_DURATION_MS + 350);

    return true;
  } catch {
    return false;
  }
}
