export type Sound =
  | 'bounce' | 'pillow' | 'trampoline' | 'flutter' | 'collect'
  | 'pop' | 'meow' | 'purr' | 'squeak' | 'unlock' | 'victory' | 'soft'
  | 'chomp' | 'giggle';

type ToneOpts = { end?: number; type?: OscillatorType; delay?: number; volume?: number; vibrato?: number };

export class AudioEngine {
  private ctx: AudioContext | null = null;
  enabled: boolean;

  constructor(enabled = true) {
    this.enabled = enabled;
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
  }

  unlock(): void {
    if (!this.enabled || typeof window === 'undefined') return;
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    if (!this.ctx) {
      try { this.ctx = new Ctor(); } catch { return; }
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
  }

  private tone(freq: number, dur: number, opts: ToneOpts = {}): void {
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime + (opts.delay ?? 0);
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = opts.type ?? 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (opts.end !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.end), now + dur);
    }
    if (opts.vibrato) {
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.setValueAtTime(opts.vibrato, now);
      lfoGain.gain.setValueAtTime(freq * 0.045, now);
      lfo.connect(lfoGain).connect(osc.frequency);
      lfo.start(now);
      lfo.stop(now + dur + 0.02);
    }
    const vol = opts.volume ?? 0.12;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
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
        this.tone(510,.16,{end:790,type:'triangle',volume:.11,vibrato:7});
        this.tone(790,.32,{delay:.13,end:450,type:'triangle',volume:.11,vibrato:7}); break;
      case 'purr':
        this.tone(112,.9,{type:'triangle',volume:.1,vibrato:26});
        this.tone(224,.75,{delay:.05,volume:.04,vibrato:26}); break;
      case 'giggle':
        this.tone(540,.11,{end:780,type:'triangle',volume:.1});
        this.tone(620,.11,{delay:.12,end:900,type:'triangle',volume:.1});
        this.tone(700,.16,{delay:.24,end:1040,type:'triangle',volume:.11}); break;
      case 'chomp':
        this.tone(290,.09,{end:130,type:'triangle',volume:.14});
        this.tone(350,.09,{delay:.14,end:150,type:'triangle',volume:.13});
        this.tone(320,.1,{delay:.28,end:140,type:'triangle',volume:.12});
        this.marimba(659.25,.4,.1);
        this.marimba(880,.5,.11); break;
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
