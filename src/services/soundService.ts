/**
 * Simple sound synthesizer using Web Audio API
 */
class SoundService {
  private ctx: AudioContext | null = null;

  private bgm: HTMLAudioElement | null = null;

  private init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private synthBGMInterval: number | null = null;

  playBGM() {
    // Stop any existing BGM
    this.stopBGM();
    
    // We'll use the synthesized version as the primary "created" music
    this.playRushESynth();
    
    // Optional: Try to load the MP3 in the background, but synth is our "creation"
    /*
    if (!this.bgm) {
      this.bgm = new Audio('https://archive.org/download/rush-e_202201/Rush%20E.mp3');
      this.bgm.loop = true;
      this.bgm.volume = 0.2;
    }
    */
  }

  private playRushESynth() {
    if (this.synthBGMInterval) return;
    this.init();
    if (!this.ctx) return;

    const tempo = 145;
    const stepDuration = 60 / tempo / 4; // 16th note

    let step = 0;
    this.synthBGMInterval = window.setInterval(() => {
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      // --- BASS LINE (Driving rhythm) ---
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'sawtooth';
      
      // Bass pattern: E1 or E2
      const bassFreq = step % 8 < 4 ? 41.20 : 82.41; // E1 or E2
      bassOsc.frequency.setValueAtTime(bassFreq, now);
      
      bassGain.gain.setValueAtTime(0.08, now);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + stepDuration * 0.9);
      
      bassOsc.connect(bassGain);
      bassGain.connect(this.ctx.destination);
      bassOsc.start(now);
      bassOsc.stop(now + stepDuration);

      // --- LEAD MELODY (Rush E style) ---
      // Dense notes on every step or every other step
      if (step % 1 === 0) {
        const leadOsc = this.ctx.createOscillator();
        const leadGain = this.ctx.createGain();
        leadOsc.type = 'square';

        // Melody pattern centered around E4 (329.63)
        let freq = 329.63; // E4
        const pattern = step % 32;
        
        if (pattern === 14 || pattern === 30) freq = 349.23; // F4
        if (pattern === 15 || pattern === 31) freq = 392.00; // G4
        if (pattern > 16 && pattern < 24) freq = 659.25; // E5 (Octave jump)
        
        leadOsc.frequency.setValueAtTime(freq, now);
        
        // Add a bit of detune for "electronic" feel
        leadOsc.detune.setValueAtTime(Math.sin(step) * 10, now);

        leadGain.gain.setValueAtTime(0.04, now);
        leadGain.gain.exponentialRampToValueAtTime(0.001, now + stepDuration * 0.7);

        leadOsc.connect(leadGain);
        leadGain.connect(this.ctx.destination);
        leadOsc.start(now);
        leadOsc.stop(now + stepDuration);
      }

      // --- PERCUSSION (Simple Hi-Hat) ---
      if (step % 2 === 0) {
        const noiseBuffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.05, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < noiseBuffer.length; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'highpass';
        filter.frequency.setValueAtTime(5000, now);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(step % 4 === 0 ? 0.03 : 0.01, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);
        noise.start(now);
      }

      step++;
    }, stepDuration * 1000);
  }

  stopBGM() {
    if (this.bgm) {
      this.bgm.pause();
      this.bgm.currentTime = 0;
    }
    if (this.synthBGMInterval) {
      clearInterval(this.synthBGMInterval);
      this.synthBGMInterval = null;
    }
  }

  pauseBGM() {
    if (this.bgm) {
      this.bgm.pause();
    }
    if (this.synthBGMInterval) {
      clearInterval(this.synthBGMInterval);
      this.synthBGMInterval = null;
    }
  }

  resumeBGM() {
    if (this.bgm && this.bgm.readyState >= 2) {
      this.bgm.play().catch(() => this.playRushESynth());
    } else {
      this.playRushESynth();
    }
  }

  playShoot() {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(800, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.005, this.ctx.currentTime + 0.1);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.1);
  }

  playExplosion(isPlayer = false) {
    this.init();
    if (!this.ctx) return;

    const bufferSize = this.ctx.sampleRate * (isPlayer ? 0.5 : 0.2);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isPlayer ? 400 : 800, this.ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + (isPlayer ? 0.5 : 0.2));

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(isPlayer ? 0.3 : 0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + (isPlayer ? 0.5 : 0.2));

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);

    noise.start();
  }

  playUltimateReady() {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(440, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, this.ctx.currentTime + 0.2);

    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.3);
  }

  playUltimateRelease() {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(100, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(50, this.ctx.currentTime + 3);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.05, this.ctx.currentTime + 3);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 3);
  }

  playPowerUp() {
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(400, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1200, this.ctx.currentTime + 0.1);

    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.2);
  }
}

export const soundService = new SoundService();
