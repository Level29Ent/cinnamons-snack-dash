export type Sound = 'bounce' | 'pillow' | 'trampoline' | 'flutter' | 'collect' | 'pop' | 'meow' | 'purr' | 'squeak' | 'victory' | 'unlock' | 'soft';

export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  enabled: boolean;

  constructor(enabled = true) { this.enabled = enabled; }

  unlock(): void {
    if (!this.enabled) return;
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = .32;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
    } catch {
      // Audio is optional on devices without Web Audio support.
    }
  }

  setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (this.master && this.ctx) this.master.gain.setTargetAtTime(enabled ? .32 : 0, this.ctx.currentTime, .015);
    if (enabled) this.unlock();
  }

  private tone(freq: number, duration: number, options: {
    delay?: number; end?: number; type?: OscillatorType; volume?: number; vibrato?: number;
  } = {}): void {
    if (!this.enabled || !this.ctx || !this.master) return;
    const c = this.ctx;
    const start = c.currentTime + (options.delay ?? 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = options.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, start);
    if (options.end) osc.frequency.exponentialRampToValueAtTime(options.end, start + duration);
    const volume = options.volume ?? .16;
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + Math.min(.025, duration / 4));
    gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
    osc.connect(gain); gain.connect(this.master);
    let lfo: OscillatorNode | null = null;
    if (options.vibrato) {
      lfo = c.createOscillator();
      const depth = c.createGain();
      lfo.frequency.value = options.vibrato;
      depth.gain.value = options.vibrato > 20 ? volume * .65 : freq * .035;
      if (options.vibrato > 20) {
        lfo.connect(depth); depth.connect(gain.gain);
      } else {
        lfo.connect(depth); depth.connect(osc.frequency);
      }
      lfo.start(start); lfo.stop(start + duration + .03);
    }
    osc.start(start);
    osc.stop(start + duration + .04);
    osc.onended = () => { osc.disconnect(); gain.disconnect(); lfo?.disconnect(); };
  }

  private marimba(freq: number, delay = 0, volume = .16): void {
    this.tone(freq, .45, { delay, volume });
    this.tone(freq * 3, .13, { delay, volume: volume * .22 });
    this.tone(freq * 4.01, .08, { delay, volume: volume * .1 });
  }

  play(sound: Sound, combo = 0): void {
    if (!this.enabled) return;
    this.unlock();
    switch (sound) {
      case 'bounce': this.tone(210,.16,{end:340,volume:.055}); break;
      case 'pillow':
        this.tone(170,.32,{end:480,volume:.13,vibrato:12}); break;
      case 'trampoline':
        this.tone(180,.48,{end:720,volume:.14,vibrato:14});
        [784,988,1175].forEach((f,i)=>this.marimba(f,.08+i*.07,.08)); break;
      case 'flutter': this.tone(330,.18,{end:620,volume:.09}); break;
      case 'collect': {
        const notes=[523.25,587.33,659.25,783.99,880,1046.5,1174.66,1318.51];
        const f=notes[Math.max(0,combo-1)%notes.length];
        this.marimba(f,0,.13);
        this.tone(f*2,.25,{delay:.055,volume:.045});
        break;
      }
      case 'pop':
        this.tone(650,.1,{end:180,volume:.2});
        this.tone(1100,.16,{delay:.04,volume:.05}); break;
      case 'meow':
        this.tone(480,.16,{end:760,type:'triangle',volume:.1,vibrato:7});
        this.tone(760,.32,{delay:.13,end:430,type:'triangle',volume:.1,vibrato:7}); break;
      case 'purr':
        this.tone(115,.85,{type:'triangle',volume:.09,vibrato:27});
        this.tone(230,.7,{delay:.05,volume:.035,vibrato:27}); break;
      case 'squeak':
        this.tone(850,.12,{end:1250,volume:.1});
        this.tone(1200,.16,{delay:.12,end:800,volume:.09}); break;
      case 'unlock':
        [523.25,659.25,783.99,1046.5].forEach((f,i)=>this.marimba(f,i*.09)); break;
      case 'victory':
        [523.25,659.25,783.99,659.25,880,1046.5].forEach((f,i)=>this.marimba(f,i*.12,.17));
        [523.25,659.25,783.99,1046.5].forEach(f=>this.marimba(f,.82,.1)); break;
      case 'soft': this.tone(300,.2,{end:260,volume:.07}); break;
    }
  }
}
