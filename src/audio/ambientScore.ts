/**
 * Self-contained Web Audio engine that plays:
 * 1) A warm, organic, motivational wellness background score (no external URLs)
 * 2) The server-generated Gemini TTS Portuguese narration WAV buffer
 * Both route into a master gain and an optional MediaStreamAudioDestinationNode
 * so exported .webm/.mp4 videos include synchronized narration + music.
 */

const CHORD_PROGRESSION: number[][] = [
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [220.0, 261.63, 329.63, 392.0],  // Am7
  [146.83, 220.0, 261.63, 349.23], // Dm9-feel
  [196.0, 246.94, 293.66, 392.0],  // G6/G
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [164.81, 196.0, 246.94, 329.63], // Em7
  [146.83, 220.0, 261.63, 329.63], // Dm7
  [130.81, 196.0, 246.94, 329.63], // Cmaj7 (warm resolving ending)
];

const ARPEGGIO_NOTES: number[] = [
  523.25, 659.25, 587.33, 440.0,
  523.25, 698.46, 659.25, 523.25,
];

export class CommercialAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private voiceGain: GainNode | null = null;
  private recordDest: MediaStreamAudioDestinationNode | null = null;
  private voiceBuffer: AudioBuffer | null = null;
  private activeVoiceSource: AudioBufferSourceNode | null = null;
  private scheduledMusicNodes: AudioScheduledSourceNode[] = [];
  private isMuted = false;
  private musicLevel = 0.24;
  private voiceLevel = 1.0;

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 1;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicLevel;

      this.voiceGain = this.ctx.createGain();
      this.voiceGain.gain.value = this.voiceLevel;

      this.musicGain.connect(this.masterGain);
      this.voiceGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public getRecordStream(): MediaStream {
    const ctx = this.ensureContext();
    if (!this.recordDest && this.masterGain) {
      this.recordDest = ctx.createMediaStreamDestination();
      this.masterGain.connect(this.recordDest);
    }
    return this.recordDest!.stream;
  }

  public async loadVoiceBase64(base64: string): Promise<number> {
    const ctx = this.ensureContext();
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const decoded = await ctx.decodeAudioData(bytes.buffer.slice(0));
    this.voiceBuffer = decoded;
    return decoded.duration;
  }

  public clearVoice(): void {
    this.stopVoice();
    this.voiceBuffer = null;
  }

  public getVoiceDuration(): number {
    return this.voiceBuffer?.duration ?? 0;
  }

  public hasVoice(): boolean {
    return Boolean(this.voiceBuffer);
  }

  public setMuted(muted: boolean): void {
    this.isMuted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.04);
    }
  }

  public setMusicLevel(level: number): void {
    this.musicLevel = Math.max(0, Math.min(1, level));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicLevel, this.ctx.currentTime, 0.08);
    }
  }

  public setVoiceLevel(level: number): void {
    this.voiceLevel = Math.max(0, Math.min(1.2, level));
    if (this.voiceGain && this.ctx) {
      this.voiceGain.gain.setTargetAtTime(this.voiceLevel, this.ctx.currentTime, 0.05);
    }
  }

  public start(fromSec: number, totalDurationSec = 30.0): void {
    this.stop();
    const ctx = this.ensureContext();
    const now = ctx.currentTime + 0.02;
    const remaining = Math.max(0.2, totalDurationSec - fromSec);

    // 1. Schedule ambient wellness chords
    const chordDuration = totalDurationSec / CHORD_PROGRESSION.length;
    if (this.musicGain) {
      const targetMusicGain = this.voiceBuffer ? this.musicLevel * 0.65 : this.musicLevel;
      this.musicGain.gain.setValueAtTime(Math.max(0.0001, targetMusicGain * 0.25), now);
      this.musicGain.gain.linearRampToValueAtTime(targetMusicGain, now + 0.5);

      // Gentle swell during outro after voiceover ends
      const voiceEnd = this.voiceBuffer ? 0.35 + this.voiceBuffer.duration : 24.5;
      if (voiceEnd > fromSec && voiceEnd < totalDurationSec - 1.5) {
        const swellAt = now + (voiceEnd - fromSec);
        this.musicGain.gain.setTargetAtTime(this.musicLevel * 1.15, swellAt, 0.6);
      }

      // Smooth master music fade out at end of spot
      const fadeStart = now + Math.max(0.1, remaining - 2.2);
      this.musicGain.gain.setValueAtTime(
        Math.max(0.0001, this.musicLevel),
        fadeStart
      );
      this.musicGain.gain.linearRampToValueAtTime(0.0001, now + remaining);

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 1150;
      filter.Q.value = 0.7;
      filter.connect(this.musicGain);

      CHORD_PROGRESSION.forEach((notes, chordIdx) => {
        const cStart = chordIdx * chordDuration;
        const cEnd = cStart + chordDuration + 0.4;
        if (cEnd <= fromSec) return;

        const playStart = Math.max(0, cStart - fromSec);
        const dur = Math.max(0.2, cEnd - Math.max(fromSec, cStart));

        notes.forEach((freq, noteIdx) => {
          const osc = ctx.createOscillator();
          const noteGain = ctx.createGain();
          osc.type = noteIdx === 0 ? "sine" : "triangle";
          osc.frequency.value = freq;
          osc.detune.value = (noteIdx - 1.5) * 4; // subtle warm chorus feel

          const peak = noteIdx === 0 ? 0.14 : 0.045;
          noteGain.gain.setValueAtTime(0.0001, now + playStart);
          noteGain.gain.linearRampToValueAtTime(peak, now + playStart + Math.min(0.85, dur * 0.35));
          noteGain.gain.linearRampToValueAtTime(0.0001, now + playStart + dur);

          osc.connect(noteGain);
          noteGain.connect(filter);
          osc.start(now + playStart);
          osc.stop(now + playStart + dur + 0.05);
          this.scheduledMusicNodes.push(osc);
        });

        // Soft organic bell chime pulse every half-chord
        const arpFreq = ARPEGGIO_NOTES[chordIdx % ARPEGGIO_NOTES.length];
        const chimeOffset = cStart + 0.6;
        if (chimeOffset > fromSec && chimeOffset < totalDurationSec - 1.2) {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.value = arpFreq;
          const t = now + (chimeOffset - fromSec);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime(0.032, t + 0.04);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
          osc.connect(g);
          g.connect(filter);
          osc.start(t);
          osc.stop(t + 2.5);
          this.scheduledMusicNodes.push(osc);
        }
      });
    }

    // 2. Schedule Gemini TTS Portuguese narration WAV aligned to 0.35s intro breath
    if (this.voiceBuffer && this.voiceGain) {
      const voiceStartOffset = 0.35;
      const voiceEndOffset = voiceStartOffset + this.voiceBuffer.duration;
      if (fromSec < voiceEndOffset) {
        const src = ctx.createBufferSource();
        src.buffer = this.voiceBuffer;
        src.connect(this.voiceGain);

        if (fromSec < voiceStartOffset) {
          src.start(now + (voiceStartOffset - fromSec), 0);
        } else {
          const bufOffset = fromSec - voiceStartOffset;
          src.start(now, bufOffset);
        }
        this.activeVoiceSource = src;
      }
    }
  }

  private stopVoice(): void {
    if (this.activeVoiceSource) {
      try {
        this.activeVoiceSource.stop();
        this.activeVoiceSource.disconnect();
      } catch {
        // already stopped
      }
      this.activeVoiceSource = null;
    }
  }

  public stop(): void {
    this.stopVoice();
    for (const node of this.scheduledMusicNodes) {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // already stopped
      }
    }
    this.scheduledMusicNodes = [];
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
      this.musicGain = null;
      this.voiceGain = null;
      this.recordDest = null;
    }
  }
}
