export class ParentGate {
  a = 8;
  b = 7;
  entry = '';
  unlocked = false;
  message = '';
  private rng: () => number;

  constructor(rng: () => number = Math.random) {
    this.rng = rng;
    this.reset();
  }

  reset(): void {
    this.unlocked = false;
    this.entry = '';
    this.message = '';
    this.newQuestion();
  }

  private newQuestion(): void {
    this.a = 6 + Math.min(6, Math.floor(this.rng() * 7));
    this.b = 6 + Math.min(3, Math.floor(this.rng() * 4));
  }

  digit(value: string): void {
    if (this.unlocked || !/^[0-9]$/.test(value)) return;
    if (this.entry.length < 3) this.entry += value;
    this.message = '';
  }

  backspace(): void { if (!this.unlocked) this.entry = this.entry.slice(0, -1); }
  clear(): void { if (!this.unlocked) this.entry = ''; }

  submit(): boolean {
    if (this.unlocked) return true;
    if (this.entry.length > 0 && Number(this.entry) === this.a * this.b) {
      this.unlocked = true;
      this.entry = '';
      this.message = '';
      return true;
    }
    this.unlocked = false;
    this.entry = '';
    this.newQuestion();
    this.message = 'Not quite. Please try this new question.';
    return false;
  }
}
