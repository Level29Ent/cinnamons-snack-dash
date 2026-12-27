import { Game, WIDTH, HEIGHT, type Platform, type Particle, type FloatText, type TreatKind } from './game.ts';
import { drawBackground, drawCat, drawTreat, drawToy, star, heart, cloud, type Ctx } from './art.ts';
import type { SaveData } from '../closet.ts';
import { wood, fabricPillow, softShadow, petBowlPos, lighten, darken } from './environment.ts';

export const ROOM_W = 420;
export const ROOM_H = 760;

export function viewTransform(cw: number, ch: number, width: number, height: number) {
  const scale = Math.min(cw / width, ch / height);
  return { scale, ox: (cw - width * scale) / 2, oy: (ch - height * scale) / 2 };
}

export function canvasPoint(canvas: HTMLCanvasElement, clientX: number, clientY: number, width: number, height: number) {
  const r = canvas.getBoundingClientRect();
  const v = viewTransform(r.width, r.height, width, height);
  return { x: (clientX - r.left - v.ox) / v.scale, y: (clientY - r.top - v.oy) / v.scale };
}

export function fitCanvas(canvas: HTMLCanvasElement, width: number, height: number): Ctx | null {
  const bounds = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  const pw = Math.max(1, Math.round((bounds.width || width) * dpr));
  const ph = Math.max(1, Math.round((bounds.height || height) * dpr));
  if (canvas.width !== pw || canvas.height !== ph) {
    canvas.width = pw;
    canvas.height = ph;
  }
  const c = canvas.getContext('2d');
  if (!c) return null;
  const v = viewTransform(pw, ph, width, height);
  c.setTransform(v.scale, 0, 0, v.scale, v.ox, v.oy);
  return c;
}

function sceneBackground(
  c: Ctx,
  theme: string,
  w: number,
  h: number,
  t: number,
  mode: 'home' | 'game' = 'home',
  bowlPulse = 0,
): void {
  const m = c.getTransform();
  const l = Math.max(0, m.e / m.a);
  const top = Math.max(0, m.f / m.d);
  drawBackground(c, theme, w, h, t, { l, t: top, r: l, b: top }, mode, bowlPulse);
}

function drawPlatform(c: Ctx, p: Platform, theme: string): void {
  c.save();
  c.translate(p.x + p.w / 2, p.y);
  const wobble = Math.sin(p.wobble * Math.PI * 2) * p.wobble;
  const w = p.w;
  softShadow(c, 0, 44, w * 0.48, 7, 0.25);

  if (p.kind === 'counter') {
    const cab = theme === 'fort' ? '#6b6094' : theme === 'rainbow' ? '#df837d' : theme === 'garden' ? '#7b9c68' : '#5e9482';
    const g = c.createLinearGradient(0, 8, 0, 44);
    g.addColorStop(0, lighten(cab, 14));
    g.addColorStop(1, darken(cab, 24));
    c.beginPath();
    c.roundRect(-w / 2 + 6, 8, w - 12, 36, 5);
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = 'rgba(54,32,16,.42)';
    c.lineWidth = 1.4;
    c.stroke();

    const doors = w > 200 ? 4 : 2;
    const dw = (w - 28) / doors;
    for (let i = 0; i < doors; i++) {
      const dx = -w / 2 + 14 + i * dw;
      c.beginPath();
      c.roundRect(dx + 2, 14, dw - 4, 24, 3);
      c.strokeStyle = 'rgba(255,244,224,.34)';
      c.lineWidth = 1.2;
      c.stroke();
      const kg = c.createRadialGradient(dx + dw / 2 - 1, 24, 0.5, dx + dw / 2, 25, 3.6);
      kg.addColorStop(0, '#fff7cc');
      kg.addColorStop(1, '#b57e28');
      c.beginPath();
      c.arc(dx + dw / 2, 25, 3.2, 0, Math.PI * 2);
      c.fillStyle = kg;
      c.fill();
    }
    wood(c, -w / 2, -2, w, 14, '#d99852', p.id + 3, 5);
  } else if (p.kind === 'pillow') {
    c.scale(1 + wobble * 0.06, 1 - wobble * 0.22);
    fabricPillow(c, 0, 12, w, 34, p.id === 5 ? '#9d8ec7' : '#e38074');
  } else {
    const yy = wobble * 6;
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(side * (w / 2 - 18), 10);
      c.lineTo(side * (w / 2 - 10), 35);
      c.strokeStyle = '#754621';
      c.lineWidth = 7;
      c.lineCap = 'round';
      c.stroke();
      c.strokeStyle = '#d49a5a';
      c.lineWidth = 4;
      c.stroke();
    }
    wood(c, -w / 2 + 15, 25, w - 30, 6, '#b57d44', 17, 3);
    c.beginPath();
    c.ellipse(0, 7 + yy, w / 2, 13, 0, 0, Math.PI * 2);
    c.fillStyle = '#a86932';
    c.fill();
    const matG = c.createRadialGradient(-8, yy, 4, 0, 4 + yy, w / 2);
    matG.addColorStop(0, '#fff2c2');
    matG.addColorStop(0.7, '#f0b85b');
    matG.addColorStop(1, '#c97e32');
    c.beginPath();
    c.ellipse(0, 4 + yy, w / 2, 12, 0, 0, Math.PI * 2);
    c.fillStyle = matG;
    c.fill();
    c.beginPath();
    c.ellipse(0, 4 + yy, w / 2 - 10, 8, 0, 0, Math.PI * 2);
    c.fillStyle = '#5eb89e';
    c.fill();
    star(c, 0, 4 + yy, 6, '#ffe678');
  }
  c.restore();
}

export function drawParticles(c: Ctx, particles: Particle[], texts: FloatText[] = []): void {
  for (const pt of particles) {
    const a = Math.max(0, Math.min(1, pt.life / Math.max(0.01, pt.maxLife)));
    c.save();
    c.globalAlpha = a;
    if (pt.kind === 'spark') star(c, pt.x, pt.y, pt.size, pt.color);
    else if (pt.kind === 'heart') heart(c, pt.x, pt.y, pt.size, pt.color);
    else if (pt.kind === 'ring') {
      c.beginPath();
      c.arc(pt.x, pt.y, pt.size * (1.8 - a), 0, Math.PI * 2);
      c.strokeStyle = pt.color;
      c.lineWidth = 2.8;
      c.stroke();
    } else {
      c.translate(pt.x, pt.y);
      c.rotate(pt.rotation);
      c.fillStyle = pt.color;
      c.fillRect(-pt.size * 0.6, -pt.size * 0.35, pt.size * 1.2, pt.size * 0.7);
    }
    c.restore();
  }
  for (const tx of texts) {
    c.save();
    c.globalAlpha = Math.max(0, Math.min(1, tx.life));
    c.font = '900 21px "Nunito", "Trebuchet MS", system-ui, sans-serif';
    c.textAlign = 'center';
    c.lineWidth = 4.5;
    c.strokeStyle = 'rgba(66,30,10,.7)';
    c.strokeText(tx.text, tx.x, tx.y);
    c.fillStyle = tx.color;
    c.fillText(tx.text, tx.x, tx.y);
    c.restore();
  }
}

export function renderGame(canvas: HTMLCanvasElement, game: Game, save: SaveData): void {
  const c = fitCanvas(canvas, WIDTH, HEIGHT);
  if (!c) return;
  sceneBackground(c, save.theme, WIDTH, HEIGHT, game.elapsed, 'game');
  for (const p of game.platforms) drawPlatform(c, p, save.theme);
  for (const tr of game.collectibles) {
    if (tr.respawn <= 0) {
      const r = tr.kind === 'bubble' ? 22 : 18;
      drawTreat(c, tr.kind, tr.x, tr.y, r, game.elapsed);
    }
  }
  if (game.rescueTime > 0) cloud(c, game.cat.x, game.cat.y + 42, 1.35);

  const lookX = Math.max(-1, Math.min(1, game.cat.vx / 260));
  const lookY = Math.max(-1, Math.min(1, game.cat.vy / 520));
  const sx = 1 - game.cat.squash;
  const sy = 1 + game.cat.squash;
  drawCat(c, {
    x: game.cat.x,
    y: game.cat.y - 36,
    scale: 0.64,
    facing: game.cat.facing,
    sx,
    sy,
    hat: save.hat,
    outfit: save.outfit,
    mood: game.cat.rainbow > 0 ? 'happy' : game.cat.vy < -180 ? 'excited' : 'normal',
    t: game.elapsed,
    tilt: game.cat.vx * 0.00042,
    lookX,
    lookY,
  });
  drawParticles(c, game.particles, game.texts);
}

interface TossedSnack {
  kind: TreatKind;
  sx: number;
  sy: number;
  t: number;
  dur: number;
}

const TOY_SLOTS: { x: number; y: number }[] = [
  { x: 342, y: 586 },
  { x: 76, y: 514 },
  { x: 346, y: 510 },
  { x: 312, y: 626 },
  { x: 108, y: 626 },
];

export class RoomScene {
  time = 0;
  purr = 0;
  giggle = 0;
  chew = 0;
  bounce = 0;
  bowlPulse = 0;
  pointerX = ROOM_W * 0.5;
  pointerY = ROOM_H * 0.44;
  private lookX = 0;
  private lookY = 0;
  toyPulse: Record<string, number> = {};
  particles: Particle[] = [];
  texts: FloatText[] = [];
  snacks: TossedSnack[] = [];
  private snackToggle = 0;

  setPointer(x: number, y: number): void {
    this.pointerX = x;
    this.pointerY = y;
  }

  update(dt: number): void {
    this.time += dt;
    this.purr = Math.max(0, this.purr - dt);
    this.giggle = Math.max(0, this.giggle - dt);
    this.chew = Math.max(0, this.chew - dt);
    this.bounce = Math.max(0, this.bounce - dt * 2.4);
    this.bowlPulse = Math.max(0, this.bowlPulse - dt * 2.2);

    let targetX = this.pointerX;
    let targetY = this.pointerY;
    if (this.snacks.length > 0) {
      const pos = this.snackPos(this.snacks[0]);
      targetX = pos.x;
      targetY = pos.y;
    }
    const cx = ROOM_W * 0.5;
    const cy = ROOM_H * 0.45;
    const desiredLX = Math.max(-1, Math.min(1, (targetX - cx) / 170));
    const desiredLY = Math.max(-1, Math.min(1, (targetY - cy) / 210));
    this.lookX += (desiredLX - this.lookX) * Math.min(1, dt * 8);
    this.lookY += (desiredLY - this.lookY) * Math.min(1, dt * 8);

    for (let i = this.snacks.length - 1; i >= 0; i--) {
      const s = this.snacks[i];
      s.t += dt;
      if (s.t >= s.dur) {
        this.snacks.splice(i, 1);
        this.chew = 1.65;
        this.bounce = 0.9;
        for (let k = 0; k < 14; k++) {
          const ang = (k / 14) * Math.PI * 2 + Math.random() * 0.3;
          const spd = 48 + Math.random() * 90;
          this.particles.push({
            x: cx + (Math.random() - 0.5) * 24,
            y: cy + 28,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 35,
            size: k % 3 === 0 ? 11 : 7,
            color: k % 3 === 0 ? '#ffd859' : k % 2 ? '#ff8fa3' : '#f7b267',
            kind: k % 3 === 0 ? 'spark' : 'confetti',
            life: 0.75 + Math.random() * 0.35,
            maxLife: 1.1,
            rotation: Math.random() * 6,
          });
        }
        this.texts.push({ x: cx, y: cy - 86, text: 'Yum! ♥', life: 1.15, color: '#fff7d6' });
      }
    }

    for (const id of Object.keys(this.toyPulse)) {
      this.toyPulse[id] = Math.max(0, this.toyPulse[id] - dt * 2.2);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === 'confetti') {
        p.vy += 180 * dt;
        p.rotation += 4 * dt;
      }
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const tx = this.texts[i];
      tx.life -= dt;
      tx.y -= 42 * dt;
      if (tx.life <= 0) this.texts.splice(i, 1);
    }
  }

  private snackPos(s: TossedSnack): { x: number; y: number } {
    const p = Math.min(1, s.t / s.dur);
    const tx = ROOM_W * 0.5;
    const ty = ROOM_H * 0.48;
    const x = s.sx + (tx - s.sx) * p;
    const y = s.sy + (ty - s.sy) * p - Math.sin(p * Math.PI) * 155;
    return { x, y };
  }

  feed(fromBowl = false): void {
    const kinds: TreatKind[] = ['fish', 'salmon', 'milk', 'catnip'];
    const kind = kinds[this.snackToggle++ % kinds.length];
    const bowl = petBowlPos(ROOM_W, ROOM_H);
    this.bowlPulse = 1;
    this.snacks.push({
      kind,
      sx: fromBowl ? bowl.x : ROOM_W * 0.5 + (Math.random() - 0.5) * 90,
      sy: fromBowl ? bowl.y - 10 : ROOM_H - 95,
      t: 0,
      dur: 0.48,
    });
  }

  interact(target: string | null = null, zone: 'head' | 'belly' = 'head'): void {
    const cx = ROOM_W * 0.5;
    const cy = ROOM_H * 0.48;
    if (target) {
      this.toyPulse[target] = 1;
      this.bounce = 0.7;
      this.giggle = 1.1;
      for (let i = 0; i < 8; i++) {
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 90,
          y: cy - 30 + (Math.random() - 0.5) * 60,
          vx: (Math.random() - 0.5) * 65,
          vy: -45 - Math.random() * 55,
          size: 9 + Math.random() * 5,
          color: i % 2 ? '#ffd859' : '#ff8ca1',
          kind: i % 2 ? 'spark' : 'heart',
          life: 1.0,
          maxLife: 1.0,
          rotation: 0,
        });
      }
      return;
    }

    if (zone === 'belly') {
      this.giggle = 1.35;
      this.bounce = 1;
      for (let i = 0; i < 10; i++) {
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 110,
          y: cy + 20 + (Math.random() - 0.5) * 50,
          vx: (Math.random() - 0.5) * 80,
          vy: -60 - Math.random() * 70,
          size: 10 + Math.random() * 5,
          color: i % 2 ? '#ffe066' : '#7ae0b8',
          kind: 'spark',
          life: 1.0,
          maxLife: 1.0,
          rotation: 0,
        });
      }
    } else {
      this.purr = 1.6;
      this.bounce = 0.55;
      for (let i = 0; i < 9; i++) {
        this.particles.push({
          x: cx + (Math.random() - 0.5) * 120,
          y: cy - 60 + (Math.random() - 0.5) * 40,
          vx: (Math.random() - 0.5) * 42,
          vy: -48 - Math.random() * 48,
          size: 11 + Math.random() * 6,
          color: i % 2 ? '#ff6e8a' : '#ff9eb2',
          kind: 'heart',
          life: 1.15,
          maxLife: 1.15,
          rotation: 0,
        });
      }
    }
  }

  hit(x: number, y: number, save: SaveData): { kind: 'cat'; zone: 'head' | 'belly' } | { kind: 'bowl' } | { kind: 'toy'; id: string } | null {
    const bowl = petBowlPos(ROOM_W, ROOM_H);
    if (Math.hypot(x - bowl.x, y - bowl.y) < 46) return { kind: 'bowl' };
    for (let i = 0; i < save.toys.length; i++) {
      const slot = TOY_SLOTS[i % TOY_SLOTS.length];
      if (Math.hypot(x - slot.x, y - slot.y) < 40) return { kind: 'toy', id: save.toys[i] };
    }
    const cx = ROOM_W * 0.5;
    const cy = ROOM_H * 0.565;
    if (Math.hypot((x - cx) * 0.9, (y - (cy - 55)) * 0.9) < 88) return { kind: 'cat', zone: 'head' };
    if (Math.hypot((x - cx) * 0.95, (y - (cy + 50)) * 0.85) < 88) return { kind: 'cat', zone: 'belly' };
    return null;
  }

  render(canvas: HTMLCanvasElement, save: SaveData, compact = false): void {
    const c = fitCanvas(canvas, ROOM_W, ROOM_H);
    if (!c) return;
    sceneBackground(c, save.theme, ROOM_W, ROOM_H, this.time, 'home', this.bowlPulse);

    for (let i = 0; i < save.toys.length; i++) {
      const id = save.toys[i];
      const slot = TOY_SLOTS[i % TOY_SLOTS.length];
      drawToy(c, id, slot.x, slot.y, 1.05, this.toyPulse[id] ?? 0);
    }

    const hop = Math.sin(this.bounce * Math.PI) * 26;
    const stretch = Math.sin(this.bounce * Math.PI) * 0.08;
    const mood = this.snacks.length > 0
      ? 'excited'
      : this.chew > 0
        ? 'chew'
        : this.giggle > 0
          ? 'giggle'
          : this.purr > 0
            ? 'purr'
            : 'normal';

    const catY = (compact ? ROOM_H * 0.36 : ROOM_H * 0.565) - hop;
    const catScale = compact ? 1.48 : 1.98;
    drawCat(c, {
      x: ROOM_W * 0.5,
      y: catY,
      scale: catScale,
      sx: 1 - stretch * 0.65,
      sy: 1 + stretch,
      hat: save.hat,
      outfit: save.outfit,
      mood,
      t: this.time,
      tilt: this.purr > 0 ? Math.sin(this.time * 9) * 0.07 : this.giggle > 0 ? Math.sin(this.time * 16) * 0.09 : 0,
      lookX: this.lookX,
      lookY: this.lookY,
      chewPhase: this.chew > 0 ? 1.65 - this.chew : 0,
      pawWave: this.giggle > 0 ? Math.abs(Math.sin(this.time * 14)) : 0,
    });

    for (const s of this.snacks) {
      const pos = this.snackPos(s);
      const prog = Math.min(1, s.t / s.dur);
      drawTreat(c, s.kind, pos.x, pos.y, 24 * (1 - prog * 0.25), this.time);
    }

    drawParticles(c, this.particles, this.texts);
  }
}

export function drawItem(canvas: HTMLCanvasElement, category: string, id: string): void {
  const c = fitCanvas(canvas, 120, 104);
  if (!c) return;
  c.clearRect(0, 0, 120, 104);
  if (category === 'hat') {
    drawCat(c, { x: 60, y: 74, scale: 0.62, hat: id, mood: 'happy' });
  } else if (category === 'outfit') {
    drawCat(c, { x: 60, y: 54, scale: 0.66, outfit: id, mood: 'normal' });
  } else if (category === 'toy') {
    drawToy(c, id, 60, 56, 1.35, 0);
  } else {
    drawBackground(c, id, 120, 104, 0, undefined, 'home');
  }
}
