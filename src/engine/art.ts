import type { TreatKind } from './game.ts';
import { drawRoomStage, softShadow, lighten, darken, type Bleed, type Ctx } from './environment.ts';
export type { Ctx };

export interface CatPose {
  x: number;
  y: number;
  scale?: number;
  facing?: number;
  sx?: number;
  sy?: number;
  hat?: string | null;
  outfit?: string | null;
  mood?: 'normal' | 'happy' | 'purr' | 'excited' | 'giggle' | 'chew';
  t?: number;
  tilt?: number;
  lookX?: number;
  lookY?: number;
  blink?: number;
  chewPhase?: number;
  pawWave?: number;
}

export function ellipse(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, stroke?: string): void {
  c.beginPath();
  c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.stroke();
  }
}

export function rect(c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string): void {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.stroke();
  }
}

export function star(c: Ctx, x: number, y: number, r: number, color: string): void {
  c.save();
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.44 : r;
    c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  c.closePath();
  const g = c.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.1, x, y, r);
  g.addColorStop(0, '#fffdf0');
  g.addColorStop(0.45, color);
  g.addColorStop(1, darken(color, 34));
  c.fillStyle = g;
  c.fill();
  c.restore();
}

export function heart(c: Ctx, x: number, y: number, s: number, color: string): void {
  c.save();
  c.translate(x, y);
  c.beginPath();
  c.moveTo(0, s * 0.36);
  c.bezierCurveTo(-s, -s * 0.28, -s * 0.62, -s * 1.15, 0, -s * 0.42);
  c.bezierCurveTo(s * 0.62, -s * 1.15, s, -s * 0.28, 0, s * 0.36);
  c.closePath();
  const g = c.createRadialGradient(-s * 0.25, -s * 0.45, s * 0.08, 0, 0, s);
  g.addColorStop(0, '#ffe4ea');
  g.addColorStop(0.4, color);
  g.addColorStop(1, darken(color, 32));
  c.fillStyle = g;
  c.fill();
  // Glossy specular dot on heart
  c.beginPath();
  c.ellipse(-s * 0.3, -s * 0.46, s * 0.16, s * 0.1, -0.5, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255,255,255,.72)';
  c.fill();
  c.restore();
}

export function cloud(c: Ctx, x: number, y: number, s = 1): void {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  softShadow(c, 0, 14, 34, 8, 0.18);
  const g = c.createLinearGradient(0, -18, 0, 14);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.65, '#f2f7ff');
  g.addColorStop(1, '#d3e1f2');
  c.fillStyle = g;
  c.beginPath();
  c.arc(-18, 2, 13, 0, Math.PI * 2);
  c.arc(0, -5, 18, 0, Math.PI * 2);
  c.arc(19, 2, 13, 0, Math.PI * 2);
  c.arc(0, 6, 16, 0, Math.PI * 2);
  c.fill();
  c.restore();
}

export function drawBackground(
  c: Ctx,
  theme: string,
  w: number,
  h: number,
  t: number,
  bleed?: Bleed,
  mode: 'home' | 'game' = 'home',
  bowlPulse = 0,
): void {
  drawRoomStage(c, theme, w, h, t, bleed, mode, bowlPulse);
}

/**
 * Pixar / Outfit7 My Talking Tom-style 3D-shaded volumetric Cinnamon!
 * Designed around an upright expressive body with local coordinates centered at (0, 0)
 * where feet rest near y = +72 and head top is near y = -76.
 */
export function drawCat(c: Ctx, p: CatPose): void {
  const t = p.t ?? 0;
  const scale = p.scale ?? 1;
  const mood = p.mood ?? 'normal';
  const breath = Math.sin(t * 2.5) * 0.022;
  const sx = (p.sx ?? 1) * (1 - breath * 0.45);
  const sy = (p.sy ?? 1) * (1 + breath);
  const tilt = (p.tilt ?? 0) + Math.sin(t * 1.35) * 0.025;
  const lookX = Math.max(-1, Math.min(1, p.lookX ?? 0));
  const lookY = Math.max(-1, Math.min(1, p.lookY ?? 0));
  const chew = p.chewPhase ?? 0;
  const pawWave = p.pawWave ?? 0;
  const earTwitch = Math.pow(Math.max(0, Math.sin(t * 1.9 + 0.6)), 14) * 0.16;

  c.save();
  c.translate(p.x, p.y);
  c.scale(scale, scale);

  // Grounded multi-layer ambient occlusion floor shadow under Cinnamon's paws
  softShadow(c, 0, 74, 44 * sx, 13, 0.34);

  c.scale(sx, sy);
  c.rotate(tilt);

  // 1. Superhero Cape (behind body if equipped)
  if (p.outfit === 'cape') {
    c.save();
    const flutter = Math.sin(t * 4.5) * 4;
    c.beginPath();
    c.moveTo(-24, 6);
    c.quadraticCurveTo(-52, 34, -46 + flutter, 68);
    c.quadraticCurveTo(0, 58, 46 + flutter, 68);
    c.quadraticCurveTo(52, 34, 24, 6);
    c.closePath();
    const cg = c.createLinearGradient(-46, 8, 46, 68);
    cg.addColorStop(0, '#c23a4b');
    cg.addColorStop(0.5, '#e6495c');
    cg.addColorStop(1, '#8c1f30');
    c.fillStyle = cg;
    c.fill();
    c.strokeStyle = '#ffd66b';
    c.lineWidth = 2.2;
    c.stroke();
    c.restore();
  }

  // 2. Fluffy 3D-shaded Swaying Tail
  c.save();
  const tailWag = Math.sin(t * 3.1) * 14 + (mood === 'happy' || mood === 'giggle' ? Math.sin(t * 9) * 10 : 0);
  c.beginPath();
  c.moveTo(22, 46);
  c.bezierCurveTo(56, 42, 66 + tailWag * 0.5, 4, 48 + tailWag, -10);
  c.lineCap = 'round';
  // Shadow underside of tail
  c.strokeStyle = '#9c4514';
  c.lineWidth = 19;
  c.stroke();
  // Main warm cinnamon fur
  const tailG = c.createLinearGradient(22, 46, 56 + tailWag, -12);
  tailG.addColorStop(0, '#d96e20');
  tailG.addColorStop(0.55, '#f2953d');
  tailG.addColorStop(1, '#ffc37a');
  c.strokeStyle = tailG;
  c.lineWidth = 15.5;
  c.stroke();
  // Soft tabby rings directly along the cubic Bezier tail curve
  const p0 = [22, 46], p1 = [56, 42], p2 = [66 + tailWag * 0.5, 4], p3 = [48 + tailWag, -10];
  for (const u of [0.32, 0.54, 0.74]) {
    const mu = 1 - u;
    const tx = mu * mu * mu * p0[0] + 3 * mu * mu * u * p1[0] + 3 * mu * u * u * p2[0] + u * u * u * p3[0];
    const ty = mu * mu * mu * p0[1] + 3 * mu * mu * u * p1[1] + 3 * mu * u * u * p2[1] + u * u * u * p3[1];
    const dx = 3 * mu * mu * (p1[0] - p0[0]) + 6 * mu * u * (p2[0] - p1[0]) + 3 * u * u * (p3[0] - p2[0]);
    const dy = 3 * mu * mu * (p1[1] - p0[1]) + 6 * mu * u * (p2[1] - p1[1]) + 3 * u * u * (p3[1] - p2[1]);
    const ang = Math.atan2(dy, dx) + Math.PI / 2;
    c.beginPath();
    c.ellipse(tx, ty, 6.8, 3.1, ang, 0, Math.PI * 2);
    c.fillStyle = 'rgba(128,48,10,.44)';
    c.fill();
  }
  // Cream tail tip
  c.beginPath();
  c.arc(48 + tailWag, -10, 7.5, 0, Math.PI * 2);
  const tipG = c.createRadialGradient(46 + tailWag, -12, 1, 48 + tailWag, -10, 8);
  tipG.addColorStop(0, '#fffbf2');
  tipG.addColorStop(1, '#e8cda5');
  c.fillStyle = tipG;
  c.fill();
  c.restore();

  // 3. Hind Paws (rounded 3D standing feet resting on the rug)
  for (const side of [-1, 1]) {
    const fx = side * 19;
    const fy = 66;
    const fg = c.createRadialGradient(fx - 4, fy - 5, 2, fx, fy, 18);
    fg.addColorStop(0, '#fffcf5');
    fg.addColorStop(0.55, '#f2d9b8');
    fg.addColorStop(1, '#c79f73');
    c.beginPath();
    c.ellipse(fx, fy, 15.5, 9.5, side * 0.08, 0, Math.PI * 2);
    c.fillStyle = fg;
    c.fill();
    c.strokeStyle = 'rgba(105,52,20,.26)';
    c.lineWidth = 1.1;
    c.stroke();
    // Subtle toe creases
    c.strokeStyle = 'rgba(138,84,48,.35)';
    c.lineWidth = 1.2;
    for (const dx of [-4, 4]) {
      c.beginPath();
      c.moveTo(fx + dx, fy + 2);
      c.lineTo(fx + dx * 1.1, fy + 8);
      c.stroke();
    }
  }

  // 4. Sculpted 3D Torso / Upright Pet Body
  c.save();
  c.beginPath();
  c.moveTo(-30, 12);
  c.bezierCurveTo(-38, 36, -36, 66, 0, 68);
  c.bezierCurveTo(36, 66, 38, 36, 30, 12);
  c.bezierCurveTo(22, -2, -22, -2, -30, 12);
  c.closePath();

  const bodyG = c.createRadialGradient(-14, 18, 6, 2, 34, 52);
  bodyG.addColorStop(0, '#ffbd6e');
  bodyG.addColorStop(0.38, '#f08a34');
  bodyG.addColorStop(0.78, '#c95c17');
  bodyG.addColorStop(1, '#85360b');
  c.fillStyle = bodyG;
  c.fill();

  // Soft golden sunlight rim along left side of body
  c.save();
  c.clip();
  c.beginPath();
  c.ellipse(-28, 30, 10, 32, 0.12, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255,240,196,.24)';
  c.fill();

  // Soft cream 3D belly patch
  const bellyG = c.createRadialGradient(-5, 34, 4, 0, 40, 29);
  bellyG.addColorStop(0, '#fffdf7');
  bellyG.addColorStop(0.6, '#f8e3c4');
  bellyG.addColorStop(1, '#dec096');
  c.beginPath();
  c.ellipse(0, 41, 21, 24, 0, 0, Math.PI * 2);
  c.fillStyle = bellyG;
  c.fill();

  // Subtle ambient occlusion shadow directly beneath the chin/head onto chest
  const chinAO = c.createRadialGradient(0, 8, 4, 0, 11, 28);
  chinAO.addColorStop(0, 'rgba(92,36,8,.34)');
  chinAO.addColorStop(1, 'rgba(92,36,8,0)');
  c.fillStyle = chinAO;
  c.fillRect(-35, -2, 70, 30);

  // Outfit on torso (Sweater)
  if (p.outfit === 'sweater') {
    const swG = c.createLinearGradient(-34, 14, 34, 62);
    swG.addColorStop(0, '#f27999');
    swG.addColorStop(0.5, '#e0587c');
    swG.addColorStop(1, '#a83355');
    c.fillStyle = swG;
    c.fillRect(-38, 12, 76, 48);
    // Cute polka dots
    c.fillStyle = 'rgba(255,246,222,.8)';
    for (const [dx, dy] of [[-16, 26], [0, 24], [16, 26], [-20, 42], [-6, 40], [8, 42], [20, 40], [-12, 54], [12, 54]]) {
      c.beginPath();
      c.arc(dx, dy, 3.6, 0, Math.PI * 2);
      c.fill();
    }
    // Knit hem
    c.fillStyle = '#fff3d6';
    c.fillRect(-38, 55, 76, 6);
  }
  c.restore();
  c.restore();

  // 5. Front Arms & Cute 3D Paws (lively bounce/wave when giggling or eating!)
  const armLift = (mood === 'giggle' || mood === 'excited') ? -14 - Math.sin(t * 14) * 5 : pawWave * -16;
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 24, 24);
    c.rotate(side * (0.28 + armLift * 0.03));
    // Upper arm
    const ag = c.createRadialGradient(-3, -2, 2, 0, 12, 22);
    ag.addColorStop(0, '#ffb666');
    ag.addColorStop(0.5, '#e87e2a');
    ag.addColorStop(1, '#a64810');
    c.beginPath();
    c.ellipse(0, 12, 9.5, 17, 0, 0, Math.PI * 2);
    c.fillStyle = ag;
    c.fill();
    // Cream mitt paw
    const pg = c.createRadialGradient(-2, 24, 1.5, 0, 26, 11);
    pg.addColorStop(0, '#fffdf8');
    pg.addColorStop(0.65, '#f2d9b8');
    pg.addColorStop(1, '#cfa87c');
    c.beginPath();
    c.ellipse(0, 26, 9, 8.2, 0, 0, Math.PI * 2);
    c.fillStyle = pg;
    c.fill();
    c.restore();
  }

  // 6. Neck Outfits (Bowtie, Scarf, Bandana, Starry Collar)
  drawNeckOutfit(c, p.outfit ?? null, t);

  // 7. Big Expressive Talking-Tom 3D Head!
  c.save();
  const headBob = Math.sin(t * 2.5 - 0.5) * 1.6 + (mood === 'chew' ? Math.sin(chew * Math.PI * 6) * 2.2 : 0);
  c.translate(0, -24 + headBob);

  // 7a. Sculpted 3D Cat Ears (with warm inner pink depth & ear twitch)
  for (const side of [-1, 1]) {
    c.save();
    c.translate(side * 27, -28);
    c.rotate(side * (0.28 + (side === 1 ? earTwitch : 0)));
    // Outer ear fur
    c.beginPath();
    c.moveTo(-16, 16);
    c.quadraticCurveTo(-18, -22, 0, -34);
    c.quadraticCurveTo(18, -22, 16, 16);
    c.closePath();
    const eg = c.createLinearGradient(-14, -30, 14, 16);
    eg.addColorStop(0, '#ffbd6e');
    eg.addColorStop(0.45, '#e87f2b');
    eg.addColorStop(1, '#9e4410');
    c.fillStyle = eg;
    c.fill();

    // Soft inner pink ear concave gradient
    c.beginPath();
    c.moveTo(-9, 10);
    c.quadraticCurveTo(-10, -14, 0, -23);
    c.quadraticCurveTo(10, -14, 9, 10);
    c.closePath();
    const ig = c.createRadialGradient(0, -4, 1, 0, -2, 18);
    ig.addColorStop(0, '#ff9aa8');
    ig.addColorStop(0.65, '#e87285');
    ig.addColorStop(1, '#b84a5c');
    c.fillStyle = ig;
    c.fill();

    // Cute cream ear-tuft fluff
    c.beginPath();
    c.ellipse(-side * 4, 5, 5, 3, side * 0.4, 0, Math.PI * 2);
    c.fillStyle = '#fff3de';
    c.fill();
    c.restore();
  }

  // 7b. Main Volumetric 3D Head Sphere + Plump Cheeks
  const cheekPuff = mood === 'chew' ? 1 + Math.abs(Math.sin(chew * Math.PI * 6)) * 0.08 : 1;
  c.save();
  c.scale(cheekPuff, 1);
  c.beginPath();
  c.moveTo(-42, -4);
  c.bezierCurveTo(-45, -36, -24, -46, 0, -46);
  c.bezierCurveTo(24, -46, 45, -36, 42, -4);
  c.bezierCurveTo(46, 18, 28, 34, 0, 34);
  c.bezierCurveTo(-28, 34, -46, 18, -42, -4);
  c.closePath();

  const headG = c.createRadialGradient(-16, -22, 6, 2, -2, 56);
  headG.addColorStop(0, '#ffc77d');
  headG.addColorStop(0.36, '#f29038');
  headG.addColorStop(0.76, '#cc6019');
  headG.addColorStop(1, '#8c390c');
  c.fillStyle = headG;
  c.fill();

  // Clip head details inside head silhouette
  c.save();
  c.clip();
  // Golden rim light along upper-left crown
  c.beginPath();
  c.ellipse(-20, -34, 24, 12, -0.35, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255,244,210,.28)';
  c.fill();

  // Soft tabby forehead "M" stripes
  c.strokeStyle = 'rgba(138,52,12,.48)';
  c.lineCap = 'round';
  c.lineWidth = 4.5;
  for (const [sx0, sy0, sx1, sy1] of [
    [0, -44, 0, -29],
    [-11, -43, -7, -30],
    [11, -43, 7, -30],
  ]) {
    c.beginPath();
    c.moveTo(sx0, sy0);
    c.lineTo(sx1, sy1);
    c.stroke();
  }
  // Soft cheek tabby stripes
  c.lineWidth = 3.6;
  for (const side of [-1, 1]) {
    for (const dy of [-2, 6]) {
      c.beginPath();
      c.moveTo(side * 44, dy);
      c.lineTo(side * 30, dy + 2);
      c.stroke();
    }
  }
  // Soft warm cream lower face / chin highlight
  const muzzleGlow = c.createRadialGradient(0, 14, 2, 0, 15, 28);
  muzzleGlow.addColorStop(0, '#fffbf2');
  muzzleGlow.addColorStop(0.62, '#fae2c0');
  muzzleGlow.addColorStop(1, 'rgba(242,144,56,0)');
  c.fillStyle = muzzleGlow;
  c.beginPath();
  c.ellipse(0, 16, 28, 20, 0, 0, Math.PI * 2);
  c.fill();
  c.restore();
  c.restore();

  // 7c. Big Glossy Pixar / Talking Tom 3D Eyes (with smooth pointer tracking + blinking!)
  const autoBlink = (p.blink ?? 0) > 0.5 || Math.sin(t * 0.85) > 0.975;
  const squint = mood === 'purr' || mood === 'happy';
  for (const side of [-1, 1]) {
    const ex = side * 16.5;
    const ey = -7;
    if (squint) {
      // Adorable joyful crescent squint
      c.beginPath();
      c.arc(ex, ey + 5, 11, Math.PI * 1.12, Math.PI * 1.88);
      c.strokeStyle = '#5c2c12';
      c.lineWidth = 4.2;
      c.lineCap = 'round';
      c.stroke();
    } else if (autoBlink) {
      c.beginPath();
      c.arc(ex, ey + 2, 11, Math.PI * 0.12, Math.PI * 0.88);
      c.strokeStyle = '#5c2c12';
      c.lineWidth = 3.5;
      c.lineCap = 'round';
      c.stroke();
    } else {
      // Soft eye-socket ambient occlusion
      c.beginPath();
      c.ellipse(ex, ey, 14.5, 15.8, 0, 0, Math.PI * 2);
      c.fillStyle = 'rgba(110,45,10,.26)';
      c.fill();

      // Glossy 3D sclera
      const scG = c.createRadialGradient(ex - 2, ey - 3, 2, ex, ey, 15);
      scG.addColorStop(0, '#ffffff');
      scG.addColorStop(0.75, '#f5f2eb');
      scG.addColorStop(1, '#d9cfc2');
      c.beginPath();
      c.ellipse(ex, ey, 13, 14.5, 0, 0, Math.PI * 2);
      c.fillStyle = scG;
      c.fill();

      // Clip iris & pupil inside eye
      c.save();
      c.beginPath();
      c.ellipse(ex, ey, 12.6, 14, 0, 0, Math.PI * 2);
      c.clip();

      const px = ex + lookX * 4.2;
      const py = ey + lookY * 3.8;
      const irisR = mood === 'excited' ? 10.6 : 9.6;

      // Rich emerald-amber Talking Tom iris
      const irG = c.createRadialGradient(px, py + 3, 1.5, px, py, irisR);
      irG.addColorStop(0, '#78d66b');
      irG.addColorStop(0.55, '#3aa357');
      irG.addColorStop(0.88, '#1e6b3a');
      irG.addColorStop(1, '#123d23');
      c.beginPath();
      c.arc(px, py, irisR, 0, Math.PI * 2);
      c.fillStyle = irG;
      c.fill();

      // Glowing lower iris subsurface crescent
      c.beginPath();
      c.ellipse(px, py + 4.5, irisR * 0.65, irisR * 0.32, 0, 0, Math.PI * 2);
      c.fillStyle = 'rgba(186,255,148,.48)';
      c.fill();

      // Deep glossy pupil
      const pupilR = mood === 'excited' ? 6.4 : 5.4;
      c.beginPath();
      c.arc(px, py, pupilR, 0, Math.PI * 2);
      c.fillStyle = '#14171a';
      c.fill();

      // Upper eyelid soft drop shadow
      const lidG = c.createLinearGradient(ex, ey - 15, ex, ey - 3);
      lidG.addColorStop(0, 'rgba(62,28,10,.34)');
      lidG.addColorStop(1, 'rgba(62,28,10,0)');
      c.fillStyle = lidG;
      c.fillRect(ex - 15, ey - 15, 30, 12);

      // Dual crisp Pixar specular catchlights!
      c.beginPath();
      c.ellipse(px - 3.6, py - 4.4, 3.6, 2.8, -0.35, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,255,255,.96)';
      c.fill();
      c.beginPath();
      c.arc(px + 3.4, py + 3.6, 1.5, 0, Math.PI * 2);
      c.fillStyle = 'rgba(255,255,255,.85)';
      c.fill();
      c.restore();

      // Subtle upper lash line
      c.beginPath();
      c.arc(ex, ey + 1, 13.4, Math.PI * 1.15, Math.PI * 1.85);
      c.strokeStyle = '#522610';
      c.lineWidth = 2.4;
      c.lineCap = 'round';
      c.stroke();
    }
  }

  // Soft rosy blush glow on cheeks when happy/purring/chewing
  const blushAlpha = (mood === 'purr' || mood === 'happy' || mood === 'giggle' || mood === 'chew') ? 0.38 : 0.18;
  for (const side of [-1, 1]) {
    const bg = c.createRadialGradient(side * 27, 8, 1, side * 27, 8, 11);
    bg.addColorStop(0, 'rgba(255,112,126,' + blushAlpha + ')');
    bg.addColorStop(1, 'rgba(255,112,126,0)');
    c.fillStyle = bg;
    c.beginPath();
    c.arc(side * 27, 8, 11, 0, Math.PI * 2);
    c.fill();
  }

  // 7d. Plump 3D Muzzle Cushions, Glossy Pink Nose & Expressive Mouth
  for (const side of [-1, 1]) {
    const mg = c.createRadialGradient(side * 7 - 2, 10, 1, side * 7, 13, 11);
    mg.addColorStop(0, '#ffffff');
    mg.addColorStop(0.7, '#fae6cb');
    mg.addColorStop(1, '#dfc099');
    c.beginPath();
    c.ellipse(side * 7.2, 13, 9.5, 7.6, 0, 0, Math.PI * 2);
    c.fillStyle = mg;
    c.fill();
  }

  // Mouth animation (chew / giggle / excited / warm smile)
  if (mood === 'chew') {
    const open = Math.abs(Math.sin(chew * Math.PI * 6));
    c.beginPath();
    c.ellipse(0, 19.5, 7.5 + open * 2.5, 3 + open * 5.5, 0, 0, Math.PI * 2);
    c.fillStyle = '#7a252e';
    c.fill();
    if (open > 0.25) {
      c.beginPath();
      c.ellipse(0, 22, 5.2, 3, 0, 0, Math.PI * 2);
      c.fillStyle = '#f2798f';
      c.fill();
    }
  } else if (mood === 'giggle' || mood === 'happy') {
    // Big cheerful open laugh with pink tongue
    c.beginPath();
    c.moveTo(-10, 15);
    c.quadraticCurveTo(0, 31, 10, 15);
    c.quadraticCurveTo(0, 19, -10, 15);
    c.closePath();
    c.fillStyle = '#7a252e';
    c.fill();
    c.beginPath();
    c.ellipse(0, 22.5, 5.8, 3.6, 0, 0, Math.PI * 2);
    c.fillStyle = '#ff8599';
    c.fill();
  } else if (mood === 'excited') {
    c.beginPath();
    c.ellipse(0, 20, 5.5, 6.2, 0, 0, Math.PI * 2);
    c.fillStyle = '#7a252e';
    c.fill();
    c.beginPath();
    c.ellipse(0, 22.5, 3.6, 2.2, 0, 0, Math.PI * 2);
    c.fillStyle = '#ff8599';
    c.fill();
  } else {
    // Classic sweet ":3" cat smile
    c.strokeStyle = '#5c2c12';
    c.lineWidth = 2.3;
    c.lineCap = 'round';
    c.beginPath();
    c.arc(-5.5, 14.5, 5.5, 0.15, Math.PI * 0.85);
    c.stroke();
    c.beginPath();
    c.arc(5.5, 14.5, 5.5, 0.15, Math.PI * 0.85);
    c.stroke();
  }

  // Glossy 3D coral-pink button nose
  const ng = c.createRadialGradient(-2, 4.5, 0.8, 0, 7, 7);
  ng.addColorStop(0, '#ffb8c4');
  ng.addColorStop(0.45, '#ef6a7d');
  ng.addColorStop(1, '#a83447');
  c.beginPath();
  c.moveTo(-6, 5.5);
  c.quadraticCurveTo(0, 3, 6, 5.5);
  c.quadraticCurveTo(5, 11.5, 0, 12.2);
  c.quadraticCurveTo(-5, 11.5, -6, 5.5);
  c.closePath();
  c.fillStyle = ng;
  c.fill();
  // Specular nose highlight
  c.beginPath();
  c.ellipse(-1.8, 6.4, 2.2, 1.1, -0.3, 0, Math.PI * 2);
  c.fillStyle = 'rgba(255,255,255,.85)';
  c.fill();

  // Delicate whiskers
  c.strokeStyle = 'rgba(110,60,30,.55)';
  c.lineWidth = 1.4;
  c.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const wy = 9 + i * 3.8;
      const wBend = (i - 1) * 3.5;
      c.beginPath();
      c.moveTo(side * 15, wy);
      c.quadraticCurveTo(side * 30, wy - 1 + wBend * 0.3, side * 44, wy + wBend);
      c.stroke();
    }
  }

  // 7e. Equipped Hat (rendered in 3D volumetric style on top of Cinnamon's head!)
  drawHat(c, p.hat ?? null);

  c.restore(); // end head
  c.restore(); // end cat
}

function drawNeckOutfit(c: Ctx, outfit: string | null, t: number): void {
  if (!outfit || outfit === 'cape' || outfit === 'sweater') return;
  c.save();
  if (outfit === 'bowtie') {
    const g = c.createLinearGradient(-16, 6, 16, 20);
    g.addColorStop(0, '#ff6b78');
    g.addColorStop(0.5, '#d9384a');
    g.addColorStop(1, '#941a29');
    c.fillStyle = g;
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, 13);
      c.lineTo(side * 18, 5);
      c.quadraticCurveTo(side * 22, 13, side * 18, 21);
      c.closePath();
      c.fill();
    }
    const knot = c.createRadialGradient(-1, 11, 1, 0, 13, 6);
    knot.addColorStop(0, '#ff9aa3');
    knot.addColorStop(1, '#941a29');
    c.beginPath();
    c.arc(0, 13, 5.5, 0, Math.PI * 2);
    c.fillStyle = knot;
    c.fill();
  } else if (outfit === 'scarf') {
    const cols = ['#ef5b6b', '#f7b948', '#5ec78c', '#57a8f2'];
    c.beginPath();
    c.roundRect(-25, 5, 50, 13, 6);
    const sg = c.createLinearGradient(-25, 5, 25, 18);
    cols.forEach((col, i) => sg.addColorStop(i / (cols.length - 1), col));
    c.fillStyle = sg;
    c.fill();
    // Hanging scarf tail
    c.save();
    c.translate(14, 15);
    c.rotate(Math.sin(t * 3) * 0.08);
    c.beginPath();
    c.roundRect(-6, 0, 13, 24, 5);
    c.fillStyle = '#57a8f2';
    c.fill();
    c.fillStyle = '#f7b948';
    c.fillRect(-6, 8, 13, 5);
    c.fillStyle = '#ef5b6b';
    c.fillRect(-6, 16, 13, 4);
    c.restore();
  } else if (outfit === 'bandana') {
    c.beginPath();
    c.moveTo(-24, 7);
    c.lineTo(24, 7);
    c.lineTo(0, 34);
    c.closePath();
    const bg = c.createLinearGradient(0, 7, 0, 34);
    bg.addColorStop(0, '#4fa3e8');
    bg.addColorStop(1, '#2668ad');
    c.fillStyle = bg;
    c.fill();
    c.fillStyle = '#ffffff';
    for (const [dx, dy] of [[-9, 13], [0, 13], [9, 13], [-4, 21], [4, 21], [0, 27]]) {
      c.beginPath();
      c.arc(dx, dy, 2.3, 0, Math.PI * 2);
      c.fill();
    }
  } else if (outfit === 'collar') {
    c.beginPath();
    c.roundRect(-24, 7, 48, 9, 4);
    const cg = c.createLinearGradient(0, 7, 0, 16);
    cg.addColorStop(0, '#8d6ce8');
    cg.addColorStop(1, '#4c3296');
    c.fillStyle = cg;
    c.fill();
    // Golden bell charm
    const bell = c.createRadialGradient(-2, 19, 1, 0, 21, 7);
    bell.addColorStop(0, '#fff9c4');
    bell.addColorStop(0.55, '#f5c242');
    bell.addColorStop(1, '#a67414');
    c.beginPath();
    c.arc(0, 21, 6.5, 0, Math.PI * 2);
    c.fillStyle = bell;
    c.fill();
    star(c, 0, 21, 3.6, '#fff8cf');
  }
  c.restore();
}

function drawHat(c: Ctx, hat: string | null): void {
  if (!hat) return;
  c.save();
  if (hat === 'chef') {
    const cg = c.createRadialGradient(-8, -62, 4, 0, -56, 30);
    cg.addColorStop(0, '#ffffff');
    cg.addColorStop(0.75, '#f0ece4');
    cg.addColorStop(1, '#cfc8bc');
    c.fillStyle = cg;
    c.beginPath();
    c.arc(-13, -58, 13, 0, Math.PI * 2);
    c.arc(0, -64, 15, 0, Math.PI * 2);
    c.arc(13, -58, 13, 0, Math.PI * 2);
    c.fill();
    rect(c, -20, -52, 40, 14, 5, '#ffffff', 'rgba(130,115,96,.38)');
  } else if (hat === 'party') {
    c.beginPath();
    c.moveTo(-19, -38);
    c.lineTo(0, -82);
    c.lineTo(19, -38);
    c.closePath();
    const pg = c.createLinearGradient(-18, -38, 18, -76);
    pg.addColorStop(0, '#ff6b9d');
    pg.addColorStop(0.5, '#ffbe55');
    pg.addColorStop(1, '#63c5ff');
    c.fillStyle = pg;
    c.fill();
    c.beginPath();
    c.arc(0, -82, 7.5, 0, Math.PI * 2);
    c.fillStyle = '#fff380';
    c.fill();
  } else if (hat === 'pirate') {
    c.beginPath();
    c.moveTo(-34, -36);
    c.quadraticCurveTo(0, -66, 34, -36);
    c.quadraticCurveTo(0, -30, -34, -36);
    c.closePath();
    const bg = c.createLinearGradient(0, -60, 0, -32);
    bg.addColorStop(0, '#3a4b6e');
    bg.addColorStop(1, '#1d273d');
    c.fillStyle = bg;
    c.fill();
    star(c, 0, -45, 7, '#ffd75e');
  } else if (hat === 'crown') {
    c.beginPath();
    c.moveTo(-22, -38);
    c.lineTo(-26, -64);
    c.lineTo(-10, -50);
    c.lineTo(0, -70);
    c.lineTo(10, -50);
    c.lineTo(26, -64);
    c.lineTo(22, -38);
    c.closePath();
    const g = c.createLinearGradient(-22, -68, 22, -38);
    g.addColorStop(0, '#fff4a3');
    g.addColorStop(0.5, '#f5ba31');
    g.addColorStop(1, '#b57810');
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = 'rgba(128,74,10,.45)';
    c.lineWidth = 1.4;
    c.stroke();
    // Crown gems
    for (const [gx, col] of [[-11, '#ef5466'], [0, '#4bb4f5'], [11, '#58c97e']] as const) {
      c.beginPath();
      c.arc(gx, -46, 3.6, 0, Math.PI * 2);
      c.fillStyle = col;
      c.fill();
    }
  } else if (hat === 'bunny') {
    for (const side of [-1, 1]) {
      c.save();
      c.translate(side * 15, -42);
      c.rotate(side * 0.16);
      c.beginPath();
      c.ellipse(0, -22, 9, 25, 0, 0, Math.PI * 2);
      c.fillStyle = '#fffaf5';
      c.fill();
      c.strokeStyle = 'rgba(160,130,120,.35)';
      c.lineWidth = 1.2;
      c.stroke();
      c.beginPath();
      c.ellipse(0, -21, 4.5, 17, 0, 0, Math.PI * 2);
      c.fillStyle = '#ffa6bc';
      c.fill();
      c.restore();
    }
  } else if (hat === 'space') {
    // Glossy translucent 3D astronaut bubble helmet
    const hg = c.createRadialGradient(-18, -22, 8, 0, -4, 56);
    hg.addColorStop(0, 'rgba(255,255,255,.35)');
    hg.addColorStop(0.6, 'rgba(156,228,255,.16)');
    hg.addColorStop(1, 'rgba(92,175,235,.42)');
    c.beginPath();
    c.arc(0, -4, 53, 0, Math.PI * 2);
    c.fillStyle = hg;
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.72)';
    c.lineWidth = 2.6;
    c.stroke();
    // Specular arc on visor
    c.beginPath();
    c.ellipse(-22, -26, 12, 6, -0.6, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,.55)';
    c.fill();
  }
  c.restore();
}

export function drawTreat(c: Ctx, kind: TreatKind, x: number, y: number, r: number, t: number): void {
  c.save();
  c.translate(x, y);
  const bob = Math.sin(t * 4.5 + x * 0.05) * 2.2;
  c.translate(0, bob);

  if (kind === 'fish') {
    // Gleaming 3D golden fish snack
    const g = c.createRadialGradient(-r * 0.25, -r * 0.3, 2, 0, 0, r * 1.1);
    g.addColorStop(0, '#fff3a8');
    g.addColorStop(0.5, '#f2a43a');
    g.addColorStop(1, '#b56014');
    // Tail fin
    c.beginPath();
    c.moveTo(r * 0.55, 0);
    c.lineTo(r * 1.15, -r * 0.55);
    c.lineTo(r * 1.15, r * 0.55);
    c.closePath();
    c.fillStyle = '#d97a22';
    c.fill();
    // Body
    c.beginPath();
    c.ellipse(-r * 0.1, 0, r * 0.85, r * 0.54, 0, 0, Math.PI * 2);
    c.fillStyle = g;
    c.fill();
    // Gloss highlight
    c.beginPath();
    c.ellipse(-r * 0.25, -r * 0.22, r * 0.42, r * 0.16, -0.15, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,.6)';
    c.fill();
    // Cute eye
    c.beginPath();
    c.arc(-r * 0.48, -r * 0.08, r * 0.12, 0, Math.PI * 2);
    c.fillStyle = '#3b2010';
    c.fill();
  } else if (kind === 'salmon') {
    // Glossy 3D salmon nigiri treat
    const g = c.createLinearGradient(-r, -r * 0.6, r, r * 0.6);
    g.addColorStop(0, '#ff9c78');
    g.addColorStop(0.5, '#f06848');
    g.addColorStop(1, '#bd3e26');
    c.beginPath();
    c.roundRect(-r * 0.9, -r * 0.52, r * 1.8, r * 1.04, r * 0.44);
    c.fillStyle = g;
    c.fill();
    // Marbling stripes
    c.strokeStyle = 'rgba(255,234,218,.78)';
    c.lineWidth = 2.4;
    for (const dx of [-r * 0.42, 0, r * 0.42]) {
      c.beginPath();
      c.moveTo(dx - 3, -r * 0.42);
      c.lineTo(dx + 3, r * 0.42);
      c.stroke();
    }
    // Glossy highlight
    c.beginPath();
    c.ellipse(-r * 0.2, -r * 0.25, r * 0.55, r * 0.14, 0, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,.45)';
    c.fill();
  } else if (kind === 'milk') {
    // Glossy 3D glass milk bottle
    const bg = c.createLinearGradient(-r * 0.55, 0, r * 0.55, 0);
    bg.addColorStop(0, '#e3edf5');
    bg.addColorStop(0.35, '#ffffff');
    bg.addColorStop(1, '#bfd3e3');
    c.beginPath();
    c.roundRect(-r * 0.56, -r * 0.35, r * 1.12, r * 1.15, r * 0.28);
    c.fillStyle = bg;
    c.fill();
    rect(c, -r * 0.36, -r * 0.78, r * 0.72, r * 0.48, 4, '#ffffff');
    rect(c, -r * 0.42, -r * 0.92, r * 0.84, r * 0.22, 4, '#5ba9e8');
    heart(c, 0, r * 0.28, r * 0.34, '#f06b7e');
  } else if (kind === 'catnip') {
    // Radiant golden 3D star treat
    const glow = c.createRadialGradient(0, 0, 2, 0, 0, r * 1.3);
    glow.addColorStop(0, 'rgba(255,244,158,.75)');
    glow.addColorStop(1, 'rgba(255,244,158,0)');
    c.fillStyle = glow;
    c.beginPath();
    c.arc(0, 0, r * 1.3, 0, Math.PI * 2);
    c.fill();
    star(c, 0, 0, r * 1.05, '#ffd447');
  } else {
    // Iridescent 3D soap bubble
    const bg = c.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r);
    bg.addColorStop(0, 'rgba(255,255,255,.78)');
    bg.addColorStop(0.45, 'rgba(176,228,255,.26)');
    bg.addColorStop(0.8, 'rgba(255,178,224,.36)');
    bg.addColorStop(1, 'rgba(148,214,255,.68)');
    c.beginPath();
    c.arc(0, 0, r, 0, Math.PI * 2);
    c.fillStyle = bg;
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.82)';
    c.lineWidth = 1.6;
    c.stroke();
    c.beginPath();
    c.ellipse(-r * 0.36, -r * 0.36, r * 0.28, r * 0.16, -0.6, 0, Math.PI * 2);
    c.fillStyle = 'rgba(255,255,255,.9)';
    c.fill();
  }
  c.restore();
}

export function drawToy(c: Ctx, id: string, x: number, y: number, s = 1, pulse = 0): void {
  c.save();
  c.translate(x, y);
  const bounce = Math.sin(pulse * Math.PI) * 8;
  c.translate(0, -bounce);
  c.scale(s, s);
  softShadow(c, 0, 18 + bounce, 20, 7, 0.26);

  if (id === 'yarn') {
    const g = c.createRadialGradient(-6, -6, 2, 0, 0, 20);
    g.addColorStop(0, '#ff9eb8');
    g.addColorStop(0.55, '#e85d82');
    g.addColorStop(1, '#9e2a4b');
    c.beginPath();
    c.arc(0, 0, 19, 0, Math.PI * 2);
    c.fillStyle = g;
    c.fill();
    c.strokeStyle = 'rgba(255,228,236,.52)';
    c.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      c.beginPath();
      c.arc(i * 4, 0, 15, -1.1, 1.1);
      c.stroke();
    }
    // Loose yarn strand
    c.beginPath();
    c.moveTo(15, 11);
    c.quadraticCurveTo(28, 18, 34, 9);
    c.strokeStyle = '#e85d82';
    c.lineWidth = 3;
    c.lineCap = 'round';
    c.stroke();
  } else if (id === 'feather') {
    c.strokeStyle = '#b57b42';
    c.lineWidth = 3.5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-16, 16);
    c.lineTo(14, -14);
    c.stroke();
    const fg = c.createLinearGradient(6, -16, 24, -26);
    fg.addColorStop(0, '#58c9b0');
    fg.addColorStop(1, '#f7d154');
    c.fillStyle = fg;
    c.beginPath();
    c.ellipse(16, -16, 12, 6, -0.6, 0, Math.PI * 2);
    c.fill();
  } else if (id === 'box') {
    // 3D cardboard play box
    c.fillStyle = '#cf975b';
    c.beginPath();
    c.roundRect(-22, -10, 44, 28, 4);
    c.fill();
    c.fillStyle = '#e8b67b';
    c.beginPath();
    c.moveTo(-22, -10);
    c.lineTo(-14, -20);
    c.lineTo(14, -20);
    c.lineTo(22, -10);
    c.closePath();
    c.fill();
    c.fillStyle = '#8c5a2b';
    c.fillRect(-14, -16, 28, 6);
  } else if (id === 'mouse') {
    const mg = c.createRadialGradient(-4, -3, 2, 0, 2, 16);
    mg.addColorStop(0, '#e3d9f5');
    mg.addColorStop(0.6, '#b19cd9');
    mg.addColorStop(1, '#755fa3');
    c.beginPath();
    c.ellipse(0, 4, 16, 11, 0, 0, Math.PI * 2);
    c.fillStyle = mg;
    c.fill();
    c.beginPath();
    c.arc(-8, -6, 6, 0, Math.PI * 2);
    c.arc(2, -7, 6, 0, Math.PI * 2);
    c.fillStyle = '#f2a2b8';
    c.fill();
    c.beginPath();
    c.arc(-14, 3, 2.5, 0, Math.PI * 2);
    c.fillStyle = '#ef6a7d';
    c.fill();
  } else {
    // Mini 3D cat tree
    c.fillStyle = '#c9935b';
    c.fillRect(-6, -20, 12, 36);
    rect(c, -20, 10, 40, 10, 4, '#8db580');
    rect(c, -18, -24, 36, 10, 4, '#a6cc99');
  }
  c.restore();
}
