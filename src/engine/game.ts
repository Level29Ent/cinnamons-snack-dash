export const WIDTH = 400;
export const HEIGHT = 650;
export const GRAVITY = 1000;
export const ROUND_SECONDS = 60;
export type PlatformKind = 'counter' | 'pillow' | 'trampoline';
export type TreatKind = 'fish' | 'salmon' | 'milk' | 'catnip' | 'bubble';
export type Mode = 'dash' | 'free';

export const BOUNCE: Record<PlatformKind, number> = {
  counter: 510,
  pillow: 625,
  trampoline: 760,
};
export const REWARDS: Record<TreatKind, { stars: number; points: number }> = {
  fish: { stars: 1, points: 10 },
  salmon: { stars: 1, points: 15 },
  milk: { stars: 2, points: 20 },
  catnip: { stars: 3, points: 30 },
  bubble: { stars: 2, points: 20 },
};

export interface Platform {
  id: number;
  kind: PlatformKind;
  x: number;
  y: number;
  w: number;
  wobble: number;
}
export interface Collectible {
  id: number;
  kind: TreatKind;
  x: number;
  y: number;
  baseY: number;
  phase: number;
  respawn: number;
}
export interface Particle {
  x: number; y: number; vx: number; vy: number;
  life: number; maxLife: number; size: number; color: string;
  kind: 'confetti' | 'heart' | 'spark' | 'ring';
  rotation: number;
}
export interface FloatText {
  x: number; y: number; text: string; life: number; color: string;
}
export type GameEvent =
  | { type: 'bounce'; platform: PlatformKind }
  | { type: 'flutter' }
  | { type: 'collect'; kind: TreatKind; stars: number; combo: number }
  | { type: 'rescue' }
  | { type: 'finish'; stars: number };

export interface Cat {
  x: number; y: number; vx: number; vy: number;
  targetX: number;
  facing: number;
  squash: number;
  canFlutter: boolean;
  rainbow: number;
  lastPlatform: number;
}

export const RAINBOW = ['#ff8fab', '#ffc66b', '#ffe66d', '#8fe0b0', '#83d4f5', '#b9a2f5'];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function createPlatforms(): Platform[] {
  return [
    { id: 0, kind: 'counter', x: 35, y: 585, w: 330, wobble: 0 },
    { id: 1, kind: 'pillow', x: 12, y: 470, w: 150, wobble: 0 },
    { id: 2, kind: 'counter', x: 238, y: 470, w: 150, wobble: 0 },
    { id: 3, kind: 'trampoline', x: 126, y: 360, w: 148, wobble: 0 },
    { id: 4, kind: 'counter', x: 12, y: 245, w: 148, wobble: 0 },
    { id: 5, kind: 'pillow', x: 240, y: 245, w: 148, wobble: 0 },
  ];
}

export class Game {
  mode: Mode;
  cat: Cat;
  platforms = createPlatforms();
  collectibles: Collectible[] = [];
  particles: Particle[] = [];
  texts: FloatText[] = [];
  events: GameEvent[] = [];
  elapsed = 0;
  score = 0;
  stars = 0;
  collected = 0;
  bubbles = 0;
  combo = 0;
  bestCombo = 0;
  comboTime = 0;
  paused = false;
  finished = false;
  rescueTime = 0;
  private rng: () => number;
  private nextId = 1;

  constructor(mode: Mode = 'dash', rng: () => number = Math.random) {
    this.mode = mode;
    this.rng = rng;
    this.cat = {
      x: 200, y: 585, vx: 0, vy: -BOUNCE.counter, targetX: 200,
      facing: 1, squash: -0.12, canFlutter: true, rainbow: 0, lastPlatform: 0,
    };
    const initial: [TreatKind, number, number][] = [
      ['fish', 200, 455],
      ['bubble', 92, 365],
      ['salmon', 312, 365],
      ['milk', 200, 260],
      ['bubble', 300, 145],
      ['catnip', 88, 145],
      ['fish', 310, 525],
      ['bubble', 85, 525],
    ];
    for (const [kind, x, y] of initial) {
      this.collectibles.push({ id: this.nextId++, kind, x, y, baseY: y, phase: this.rng() * 6, respawn: 0 });
    }
  }

  get remaining(): number {
    return this.mode === 'dash' ? Math.max(0, ROUND_SECONDS - this.elapsed) : Infinity;
  }

  private get active(): boolean { return !this.paused && !this.finished; }

  moveTo(x: number): void {
    if (!this.active) return;
    this.cat.targetX = clamp(x, 28, WIDTH - 28);
    if (Math.abs(this.cat.targetX - this.cat.x) > 4) this.cat.facing = this.cat.targetX > this.cat.x ? 1 : -1;
  }

  flutter(desiredHeight?: number): boolean {
    if (!this.active || !this.cat.canFlutter) return false;
    const c = this.cat;
    c.canFlutter = false;
    const height = clamp(desiredHeight ?? 125, 70, 190);
    const available = Math.max(0, c.y - 120);
    const v = -Math.sqrt(2 * GRAVITY * Math.min(height, available));
    if (v < c.vy) c.vy = v;
    c.squash = -0.18;
    this.burst(c.x, c.y - 8, 7, 'spark');
    this.events.push({ type: 'flutter' });
    return true;
  }

  tap(x: number, y: number): void {
    if (!this.active) return;
    const bubble = this.collectibles.find(i =>
      i.respawn <= 0 && i.kind === 'bubble' && Math.hypot(i.x - x, i.y - y) <= 34);
    if (bubble) this.collect(bubble);
    this.moveTo(x);
    const c = this.cat;
    // A tap above Cinnamon gives one gentle extra flutter.
    if (!bubble && y < c.y - 95) {
      this.flutter(c.y - (y + 35));
    }
  }

  swipe(dx: number, dy: number): void {
    if (!this.active) return;
    if (Math.abs(dx) >= Math.abs(dy)) {
      this.stepSide(dx < 0 ? -1 : 1);
    } else if (dy < 0) {
      this.flutter(170);
    } else {
      // Swiping down lets Cinnamon drift gently; she never loses anything.
      this.cat.targetX = this.cat.x;
      this.cat.vx = 0;
    }
  }

  stepSide(direction: -1 | 1): void {
    if (!this.active) return;
    this.moveTo(this.cat.x + direction * 125);
  }

  update(dt: number): void {
    if (!this.active || dt <= 0 || !Number.isFinite(dt)) return;
    let remaining = Math.min(dt, 0.25);
    while (remaining > 1e-9 && !this.finished) {
      const step = Math.min(remaining, 1 / 120);
      this.tick(step);
      remaining -= step;
    }
  }

  private tick(dt: number): void {
    this.elapsed += dt;
    const c = this.cat;
    const prevY = c.y;
    const dx = c.targetX - c.x;
    const desired = Math.abs(dx) < 1 ? 0 : Math.sign(dx) * Math.min(340, Math.abs(dx) * 7);
    c.vx += (desired - c.vx) * Math.min(1, dt * 16);
    if (Math.abs(dx) < 1 && Math.abs(c.vx) < 8) {
      c.x = c.targetX;
      c.vx = 0;
    } else {
      c.x += c.vx * dt;
    }
    if (c.x < 28 || c.x > WIDTH - 28) {
      c.x = clamp(c.x, 28, WIDTH - 28);
      c.targetX = c.x;
      c.vx = 0;
    }
    c.vy = Math.min(c.vy + GRAVITY * dt, 850);
    c.y += c.vy * dt;
    c.squash *= Math.exp(-dt * 7);
    c.rainbow = Math.max(0, c.rainbow - dt);
    this.rescueTime = Math.max(0, this.rescueTime - dt);

    if (c.vy > 0) {
      for (const p of this.platforms) {
        if (prevY <= p.y && c.y >= p.y && c.x >= p.x - 16 && c.x <= p.x + p.w + 16) {
          this.land(p);
          break;
        }
      }
    }
    if (c.y > HEIGHT + 25) this.rescue();

    if (c.rainbow > 0 && this.rng() < dt * 40) {
      this.particles.push({
        x: c.x + (this.rng() - .5) * 30, y: c.y - 25,
        vx: (this.rng() - .5) * 30, vy: 30, life: .55, maxLife: .55,
        size: 5, color: RAINBOW[Math.floor(this.rng() * RAINBOW.length)],
        kind: 'spark', rotation: 0,
      });
    }

    if (this.comboTime > 0) {
      this.comboTime -= dt;
      if (this.comboTime <= 0) { this.comboTime = 0; this.combo = 0; }
    }
    for (const p of this.platforms) p.wobble = Math.max(0, p.wobble - dt * 2.8);

    for (const item of this.collectibles) {
      if (item.respawn > 0) {
        item.respawn -= dt;
        if (item.respawn <= 0) this.respawn(item);
        continue;
      }
      item.y = item.baseY + Math.sin(this.elapsed * 2.6 + item.phase) * 6;
      const cx = c.x, cy = c.y - 43;
      if (Math.hypot(item.x - cx, (item.y - cy) * .85) < 48) this.collect(item);
    }

    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind !== 'heart') p.vy += 300 * dt;
      p.rotation += dt * 7;
    }
    this.particles = this.particles.filter(p => p.life > 0);
    for (const t of this.texts) { t.life -= dt; t.y -= 38 * dt; }
    this.texts = this.texts.filter(t => t.life > 0);

    if (this.mode === 'dash' && this.elapsed >= ROUND_SECONDS) {
      this.elapsed = ROUND_SECONDS;
      this.finished = true;
      this.stars += 5;
      this.score += 50;
      this.events.push({ type: 'finish', stars: 5 });
    }
  }

  land(p: Platform): void {
    const c = this.cat;
    c.y = p.y;
    const available = Math.max(45, p.y - 125);
    const maxV = Math.sqrt(2 * GRAVITY * available);
    c.vy = -Math.min(BOUNCE[p.kind], maxV);
    c.squash = p.kind === 'counter' ? .16 : .25;
    c.canFlutter = true;
    c.lastPlatform = p.id;
    p.wobble = 1;
    if (p.kind === 'trampoline') {
      c.rainbow = 1.5;
      this.burst(c.x, p.y, 20, 'confetti');
    } else if (p.kind === 'pillow') {
      this.burst(c.x, p.y, 8, 'spark');
    }
    this.events.push({ type: 'bounce', platform: p.kind });
  }

  rescue(): void {
    const c = this.cat;
    c.x = clamp(c.x, 75, WIDTH - 75);
    c.y = HEIGHT - 20;
    c.vy = -680;
    c.targetX = WIDTH / 2;
    c.canFlutter = true;
    c.squash = .2;
    this.rescueTime = 1;
    this.texts.push({ x: c.x, y: HEIGHT - 120, text: 'Cloud cuddle!', life: 1.2, color: '#7654a8' });
    this.events.push({ type: 'rescue' });
  }

  collect(item: Collectible): boolean {
    if (!this.active || item.respawn > 0) return false;
    const reward = REWARDS[item.kind];
    this.combo++;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.comboTime = 4;
    const bonus = this.combo % 5 === 0 ? 2 : 0;
    const stars = reward.stars + bonus;
    this.stars += stars;
    this.score += reward.points + Math.min(this.combo - 1, 10) * 2 + bonus * 10;
    this.collected++;
    if (item.kind === 'bubble') this.bubbles++;
    item.respawn = .8;
    this.burst(item.x, item.y, item.kind === 'bubble' ? 26 : 9, item.kind === 'bubble' ? 'confetti' : 'spark');
    if (item.kind === 'bubble') {
      this.particles.push({ x: item.x, y: item.y, vx: 0, vy: 0, life: .35, maxLife: .35, size: 25, color: '#ffffff', kind: 'ring', rotation: 0 });
    }
    this.texts.push({
      x: item.x, y: Math.max(25, Math.min(item.y - 35, this.cat.y - 125)),
      text: bonus ? `+${stars} ★  Combo!` : `+${stars} ★`,
      life: .95, color: bonus ? '#b34c91' : '#8b5422',
    });
    this.events.push({ type: 'collect', kind: item.kind, stars, combo: this.combo });
    return true;
  }

  private respawn(item: Collectible): void {
    const roll = this.rng();
    item.kind = roll < .27 ? 'bubble' : roll < .52 ? 'fish' : roll < .73 ? 'salmon' : roll < .9 ? 'milk' : 'catnip';
    let bestX = 200, bestY = 300, bestDistance = -1;
    for (let attempt = 0; attempt < 8; attempt++) {
      const p = this.platforms[Math.floor(this.rng() * this.platforms.length) % this.platforms.length];
      const x = clamp(p.x + 25 + this.rng() * (p.w - 50), 35, WIDTH - 35);
      const y = clamp(p.y - 55 - this.rng() * 65, 85, HEIGHT - 65);
      let distance = Infinity;
      for (const other of this.collectibles) {
        if (other !== item && other.respawn <= 0) distance = Math.min(distance, Math.hypot(other.x - x, other.y - y));
      }
      if (distance > bestDistance) { bestDistance = distance; bestX = x; bestY = y; }
    }
    item.x = bestX;
    item.y = item.baseY = bestY;
    item.phase = this.rng() * Math.PI * 2;
    item.respawn = 0;
  }

  burst(x: number, y: number, n: number, kind: Particle['kind']): void {
    for (let i = 0; i < n; i++) {
      const angle = this.rng() * Math.PI * 2;
      const speed = 50 + this.rng() * 150;
      const life = .45 + this.rng() * .5;
      this.particles.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 70,
        life, maxLife: life, size: 3 + this.rng() * 4,
        color: RAINBOW[Math.floor(this.rng() * RAINBOW.length)],
        kind, rotation: this.rng() * 6,
      });
    }
    if (this.particles.length > 220) this.particles.splice(0, this.particles.length - 220);
  }

  drainEvents(): GameEvent[] {
    const e = this.events;
    this.events = [];
    return e;
  }
}
