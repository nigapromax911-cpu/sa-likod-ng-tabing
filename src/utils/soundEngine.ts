import type { AmbientSoundType, AudioSettings, CharacterId, SfxCue } from '../types';

class VisualNovelAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private ambientStop: (() => void) | null = null;
  private musicTimer: number | null = null;
  private currentAmbient: AmbientSoundType = 'none';
  private cloudQuotaExceeded = false;
  private staticHostFallback = false;
  private cloudStatusNotice = '';
  private settings: AudioSettings = {
    audioUnlocked: false,
    muted: false,
    musicEnabled: true,
    musicVolume: 0.42,
    sfxEnabled: true,
    sfxVolume: 0.72,
    voiceEnabled: true,
  };

  private currentVoiceAudio: HTMLAudioElement | null = null;
  private voiceUrlCache = new Map<string, string>();
  private abortController: AbortController | null = null;

  public getCloudVoiceStatus() {
    return {
      quotaExceeded: this.cloudQuotaExceeded,
      notice: this.cloudStatusNotice,
    };
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlockAndConfigure(next: AudioSettings) {
    this.settings = next;
    if (!next.audioUnlocked) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const sfxVol = next.muted || !next.sfxEnabled ? 0 : next.sfxVolume;
    const musVol = next.muted || !next.musicEnabled ? 0 : next.musicVolume;

    if (this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(sfxVol, ctx.currentTime, 0.05);
    }
    if (this.musicGain) {
      this.musicGain.gain.setTargetAtTime(musVol, ctx.currentTime, 0.15);
    }
    if (this.currentVoiceAudio) {
      this.currentVoiceAudio.volume = next.muted ? 0 : next.sfxVolume;
    }

    if (next.musicEnabled && !next.muted) {
      this.startBackgroundScore();
    } else {
      this.stopBackgroundScore();
    }
  }

  private startBackgroundScore() {
    if (this.musicTimer !== null) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    const motif = [293.66, 349.23, 440.0, 523.25, 440.0, 329.63, 293.66, 261.63];
    let step = 0;

    const playNote = () => {
      if (!this.ctx || !this.musicGain || this.settings.muted || !this.settings.musicEnabled) {
        return;
      }
      const now = this.ctx.currentTime;
      const freq = motif[step % motif.length];
      step += 1;

      const osc = this.ctx.createOscillator();
      const sub = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const env = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq * 0.5, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(920, now);

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.06, now + 0.35);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(env);
      env.connect(this.musicGain);

      osc.start(now);
      sub.start(now);
      osc.stop(now + 3.3);
      sub.stop(now + 3.3);
    };

    playNote();
    this.musicTimer = window.setInterval(playNote, 2400);
  }

  private stopBackgroundScore() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public setAmbient(type: AmbientSoundType) {
    if (!this.settings.audioUnlocked || this.settings.muted || !this.settings.musicEnabled) {
      this.stopAmbient();
      return;
    }
    if (type === this.currentAmbient && this.ambientStop) return;
    this.stopAmbient();
    if (type === 'none') return;

    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (last + 0.025 * white) / 1.025;
      last = data[i];
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = type === 'rain' ? 'bandpass' : 'lowpass';
    filter.frequency.value =
      type === 'rain' ? 950 : type === 'wind' ? 380 : type === 'printshop' ? 520 : 280;
    filter.Q.value = type === 'rain' ? 0.65 : 1.0;

    const gain = ctx.createGain();
    const targetGain = type === 'rain' ? 0.14 : type === 'wind' ? 0.12 : 0.07;
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 1.0);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start();

    this.currentAmbient = type;
    this.ambientStop = () => {
      try {
        gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
        setTimeout(() => {
          try {
            src.stop();
            src.disconnect();
          } catch {
            // ignore
          }
        }, 350);
      } catch {
        // ignore
      }
    };
  }

  public stopAmbient() {
    if (this.ambientStop) {
      this.ambientStop();
      this.ambientStop = null;
    }
    this.currentAmbient = 'none';
  }

  public playDialogueTick(characterId: CharacterId) {
    if (!this.settings.audioUnlocked || this.settings.muted || !this.settings.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const pitchMap: Record<CharacterId, number> = {
      bonifacio: 145,
      gregoria: 290,
      jacinto: 225,
      arellano: 165,
      diwa: 205,
      plata: 175,
      archivist: 190,
      narrator: 168,
    };

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime((pitchMap[characterId] ?? 180) + (Math.random() * 12 - 6), now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.028, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.05);
  }

  public playSfx(cue: SfxCue) {
    if (!this.settings.audioUnlocked || this.settings.muted || !this.settings.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    switch (cue) {
      case 'curtainMove':
        this.noiseBurst(ctx, 0.65, 220, 680, 0.14, now);
        break;
      case 'windGust':
        this.noiseBurst(ctx, 0.85, 180, 540, 0.1, now);
        break;
      case 'pageTurn':
        this.noiseBurst(ctx, 0.18, 950, 2600, 0.09, now);
        break;
      case 'quillScratch':
        this.noiseBurst(ctx, 0.12, 2200, 4800, 0.05, now);
        this.noiseBurst(ctx, 0.09, 2500, 5000, 0.04, now + 0.14);
        break;
      case 'footsteps':
        this.tone(ctx, 90, 'triangle', 0.11, 0.09, now, 55);
        this.tone(ctx, 84, 'triangle', 0.09, 0.09, now + 0.28, 52);
        break;
      case 'doorCreak':
        this.tone(ctx, 180, 'sawtooth', 0.04, 0.45, now, 125);
        break;
      case 'pressStamp':
        this.tone(ctx, 88, 'triangle', 0.16, 0.18, now, 42);
        this.noiseBurst(ctx, 0.09, 450, 1400, 0.11, now + 0.02);
        break;
      case 'chestUnlock':
        this.tone(ctx, 240, 'triangle', 0.12, 0.12, now, 310);
        this.tone(ctx, 523.25, 'sine', 0.09, 0.45, now + 0.09);
        this.tone(ctx, 659.25, 'sine', 0.07, 0.5, now + 0.15);
        break;
      case 'chestClose':
        this.tone(ctx, 140, 'triangle', 0.12, 0.14, now, 65);
        break;
      case 'choiceHover':
        this.tone(ctx, 430, 'sine', 0.025, 0.04, now);
        break;
      case 'choiceSelect':
        this.tone(ctx, 330, 'triangle', 0.07, 0.14, now);
        this.tone(ctx, 495, 'sine', 0.06, 0.22, now + 0.05);
        break;
      case 'dramaticStinger':
        this.tone(ctx, 110, 'sawtooth', 0.05, 0.9, now);
        this.tone(ctx, 164.81, 'triangle', 0.06, 0.95, now + 0.03);
        this.tone(ctx, 220, 'sine', 0.05, 1.05, now + 0.06);
        break;
      case 'flashbackShimmer':
        this.tone(ctx, 587.33, 'sine', 0.06, 0.65, now, 440);
        this.tone(ctx, 880, 'sine', 0.04, 0.75, now + 0.08, 659.25);
        break;
      case 'bellToll':
        this.tone(ctx, 196, 'sine', 0.11, 1.5, now);
        this.tone(ctx, 392, 'sine', 0.05, 1.1, now);
        this.tone(ctx, 587.33, 'sine', 0.025, 0.7, now);
        break;
    }
  }

  private tone(
    ctx: AudioContext,
    freq: number,
    type: OscillatorType,
    peakGain: number,
    duration: number,
    startTime: number,
    endFreq?: number
  ) {
    if (!this.sfxGain) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private noiseBurst(
    ctx: AudioContext,
    duration: number,
    lowHz: number,
    highHz: number,
    peakGain: number,
    startTime: number
  ) {
    if (!this.sfxGain) return;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(lowHz, startTime);
    filter.frequency.exponentialRampToValueAtTime(highHz, startTime + duration);
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + duration * 0.25);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(startTime);
    src.stop(startTime + duration + 0.02);
  }

  public stopVoice() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    if (this.currentVoiceAudio) {
      this.currentVoiceAudio.pause();
      this.currentVoiceAudio.currentTime = 0;
      this.currentVoiceAudio = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public async speakBeat(params: {
    text: string;
    characterId: CharacterId;
    voiceStyle?: string;
    onStart?: () => void;
    onEnd?: () => void;
  }): Promise<void> {
    this.stopVoice();
    if (
      !this.settings.audioUnlocked ||
      this.settings.muted ||
      !this.settings.voiceEnabled
    ) {
      params.onEnd?.();
      return;
    }

    const { text, characterId, voiceStyle, onStart, onEnd } = params;
    const cacheKey = `${characterId}:${text}`;
    const cachedUrl = this.voiceUrlCache.get(cacheKey);
    if (cachedUrl) {
      await this.playAudioUrl(cachedUrl, onStart, onEnd);
      return;
    }

    if (this.cloudQuotaExceeded || this.staticHostFallback) {
      this.speakBrowserFallback(text, characterId, onStart, onEnd);
      return;
    }

    const controller = new AbortController();
    this.abortController = controller;

    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          characterId,
          styleOverride: voiceStyle,
        }),
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      const contentType = res.headers.get('content-type') || '';
      if (res.status === 404 || res.status === 405 || !contentType.includes('application/json')) {
        this.staticHostFallback = true;
      } else if (res.ok) {
        const data = (await res.json()) as {
          audioBase64?: string | null;
          mimeType?: string;
          quotaExceeded?: boolean;
          message?: string;
        };

        if (data.quotaExceeded) {
          this.cloudQuotaExceeded = true;
          this.cloudStatusNotice =
            data.message ||
            'Daily free-tier cloud voice quota reached; using built-in browser voices.';
        }

        if (data.audioBase64) {
          const byteChars = atob(data.audioBase64);
          const bytes = new Uint8Array(byteChars.length);
          for (let i = 0; i < byteChars.length; i++) {
            bytes[i] = byteChars.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
          const url = URL.createObjectURL(blob);
          this.voiceUrlCache.set(cacheKey, url);
          if (!controller.signal.aborted) {
            await this.playAudioUrl(url, onStart, onEnd);
          }
          return;
        }
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
    }

    if (!controller.signal.aborted) {
      this.speakBrowserFallback(text, characterId, onStart, onEnd);
    }
  }

  private playAudioUrl(url: string, onStart?: () => void, onEnd?: () => void): Promise<void> {
    return new Promise((resolve) => {
      const audio = new Audio(url);
      audio.volume = this.settings.muted ? 0 : this.settings.sfxVolume;
      this.currentVoiceAudio = audio;
      audio.onplay = () => onStart?.();
      audio.onended = () => {
        if (this.currentVoiceAudio === audio) this.currentVoiceAudio = null;
        onEnd?.();
        resolve();
      };
      audio.onerror = () => {
        if (this.currentVoiceAudio === audio) this.currentVoiceAudio = null;
        onEnd?.();
        resolve();
      };
      audio.play().catch(() => {
        onEnd?.();
        resolve();
      });
    });
  }

  private speakBrowserFallback(
    text: string,
    characterId: CharacterId,
    onStart?: () => void,
    onEnd?: () => void
  ) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onEnd?.();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.volume = this.settings.muted ? 0 : this.settings.sfxVolume;
    utterance.rate = characterId === 'archivist' ? 0.94 : 0.96;
    utterance.pitch =
      characterId === 'gregoria'
        ? 1.15
        : characterId === 'bonifacio'
          ? 0.85
          : characterId === 'jacinto'
            ? 1.05
            : 0.95;
    utterance.onstart = () => onStart?.();
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
  }
}

export const soundEngine = new VisualNovelAudioEngine();
