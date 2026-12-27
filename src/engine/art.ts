import { RAINBOW, type TreatKind } from '../engine/game.ts';

export type Ctx = CanvasRenderingContext2D;
const INK = '#895035';
const FUR = '#e99b50';
const STRIPE = '#bd6936';
const CREAM = '#fff1d6';

export function ellipse(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string | CanvasGradient, stroke?: string, rot = 0): void {
  c.beginPath();
  c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), rot, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
  if (stroke) { c.strokeStyle = stroke; c.stroke(); }
}
export function rect(c: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient, stroke?: string): void {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
  if (stroke) { c.strokeStyle = stroke; c.stroke(); }
}
function path(c: Ctx, d: string, fill?: string | CanvasGradient, stroke?: string): void {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.stroke(p); }
}
function line(c: Ctx, points: number[], color: string, width = 2): void {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.stroke();
}
export function star(c: Ctx, x: number, y: number, r: number, fill: string, stroke?: string, rot = -Math.PI / 2): void {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = rot + i * Math.PI / 5;
    const rr = i % 2 ? r * .48 : r;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  if (stroke) { c.strokeStyle = stroke; c.stroke(); }
}
export function heart(c: Ctx, x: number, y: number, s: number, fill = '#ff7f9f'): void {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  c.beginPath();
  c.moveTo(0, 8);
  c.bezierCurveTo(-18, -3, -9, -16, 0, -7);
  c.bezierCurveTo(9, -16, 18, -3, 0, 8);
  c.fillStyle = fill;
  c.fill();
  c.restore();
}

export interface CatLook {
  hat?: string | null;
  outfit?: string | null;
  time?: number;
  squash?: number;
  airborne?: boolean;
  happy?: boolean;
  facing?: number;
  scale?: number;
}

export function drawCat(c: Ctx, x: number, y: number, look: CatLook = {}): void {
  const t = look.time ?? 0;
  const s = look.scale ?? 1;
  const sq = look.squash ?? 0;
  c.save();
  c.translate(x, y);
  c.scale(s * (1 + sq), s * (1 - sq));
  c.lineWidth = 2.6;
  c.lineJoin = 'round';
  c.lineCap = 'round';

  // Wagging striped tail.
  const wag = Math.sin(t * 5) * 10;
  c.beginPath();
  c.moveTo(20, -17);
  c.bezierCurveTo(57, -10, 65 + wag * .3, -42, 52 + wag, -66);
  c.strokeStyle = INK; c.lineWidth = 19; c.stroke();
  c.strokeStyle = FUR; c.lineWidth = 14; c.stroke();
  line(c, [43, -20, 49, -29], STRIPE, 5);
  line(c, [53 + wag * .4, -39, 62 + wag * .4, -39], STRIPE, 5);
  line(c, [49 + wag * .8, -54, 59 + wag * .8, -51], STRIPE, 5);
  c.lineWidth = 2.6;

  if (look.outfit === 'cape') {
    const f = Math.sin(t * 8) * 5;
    c.beginPath();
    c.moveTo(-23, -48);
    c.quadraticCurveTo(-48, -35, -57 - f, -5);
    c.quadraticCurveTo(-30, -12, -20, -3);
    c.quadraticCurveTo(0, -12, 20, -3);
    c.quadraticCurveTo(38, -10, 51 + f, -5);
    c.quadraticCurveTo(40, -35, 23, -48);
    c.closePath();
    c.fillStyle = '#ef5d70'; c.fill();
    c.strokeStyle = '#a83e50'; c.stroke();
    star(c, -39, -18, 7, '#ffe37c');
  }

  // Body and little feet.
  ellipse(c, 0, -29, 29, 29, FUR, INK);
  ellipse(c, 0, -25, 18, 21, CREAM);
  line(c, [-27, -34, -19, -31], STRIPE, 4);
  line(c, [27, -34, 19, -31], STRIPE, 4);
  c.lineWidth = 2.6;

  if (look.outfit === 'sweater') {
    c.beginPath();
    c.moveTo(-22, -47);
    c.quadraticCurveTo(-34, -30, -28, -10);
    c.quadraticCurveTo(0, -2, 28, -10);
    c.quadraticCurveTo(34, -30, 22, -47);
    c.closePath();
    c.fillStyle = '#a98be5'; c.fill();
    c.strokeStyle = '#7255ad'; c.stroke();
    for (const [px, py] of [[-16,-35],[0,-38],[16,-34],[-19,-19],[-3,-23],[13,-20],[3,-12]]) ellipse(c,px,py,3.3,3.3,'#fff7ed');
    line(c, [-26,-11,26,-11], '#f8dfff', 4);
    c.lineWidth = 2.6;
  }

  const lift = look.airborne ? -5 + Math.sin(t * 9) * 3 : 0;
  ellipse(c, -17, -6 + lift, 13, 8, CREAM, INK, -.12);
  ellipse(c, 17, -6 + (look.airborne ? 1 : 0), 13, 8, CREAM, INK, .12);

  const arm = look.airborne ? -17 + Math.sin(t * 7) * 4 : Math.sin(t * 3) * 2;
  ellipse(c, -29, -32 + arm, 10, 16, look.outfit === 'sweater' ? '#a98be5' : FUR, INK, look.airborne ? -.65 : .35);
  ellipse(c, 29, -34 + arm, 10, 16, look.outfit === 'sweater' ? '#a98be5' : FUR, INK, look.airborne ? .65 : -.35);
  if (look.outfit === 'sweater') {
    ellipse(c, -32, -39 + arm, 7, 6, CREAM);
    ellipse(c, 32, -41 + arm, 7, 6, CREAM);
  }

  drawOutfit(c, look.outfit ?? null, t);

  // Head bobs slightly.
  c.save();
  c.translate(0, -72 + Math.sin(t * 3) * 1.1);
  c.rotate((look.facing ?? 1) * .035 + Math.sin(t * 2) * .025);
  const twitch = Math.pow(Math.max(0, Math.sin(t * 1.7)), 18) * .2;
  c.save();
  c.translate(-24, -17); c.rotate(-twitch);
  path(c, 'M -13 12 L -12 -25 Q -10 -30 -5 -25 L 19 -7 Z', FUR, INK);
  path(c, 'M -8 3 L -8 -17 L 8 -5 Z', '#ffb6b0');
  c.restore();
  c.save();
  c.translate(24, -17); c.rotate(twitch * .7);
  path(c, 'M 13 12 L 12 -25 Q 10 -30 5 -25 L -19 -7 Z', FUR, INK);
  path(c, 'M 8 3 L 8 -17 L -8 -5 Z', '#ffb6b0');
  c.restore();

  c.beginPath();
  c.moveTo(-39, -5);
  c.bezierCurveTo(-43, -35, 43, -35, 39, -5);
  c.quadraticCurveTo(43, 5, 45, 8);
  c.lineTo(37, 12);
  c.bezierCurveTo(32, 34, -32, 34, -37, 12);
  c.lineTo(-45, 8);
  c.quadraticCurveTo(-42, 3, -39, -5);
  c.closePath();
  c.fillStyle = FUR; c.fill();
  c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke();

  path(c, 'M -12 -28 L -8 -16 M 0 -30 L 0 -17 M 12 -28 L 8 -16', undefined, STRIPE);
  line(c, [-39,-5,-29,-3], STRIPE, 4);
  line(c, [-38,5,-30,5], STRIPE, 3.5);
  line(c, [39,-5,29,-3], STRIPE, 4);
  line(c, [38,5,30,5], STRIPE, 3.5);

  ellipse(c, -9, 13, 14, 11, CREAM);
  ellipse(c, 9, 13, 14, 11, CREAM);
  ellipse(c, -26, 10, 7, 4.5, '#f58d83');
  ellipse(c, 26, 10, 7, 4.5, '#f58d83');

  const blink = (t % 3.7) > 3.53;
  for (const side of [-1, 1]) {
    const ex = side * 15;
    if (look.happy || blink) {
      c.beginPath();
      if (look.happy) {
        c.moveTo(ex - 6, 0);
        c.quadraticCurveTo(ex, -10, ex + 6, 0);
      } else {
        c.moveTo(ex - 6, -1);
        c.quadraticCurveTo(ex, 4, ex + 6, -1);
      }
      c.strokeStyle = '#593727'; c.lineWidth = 3; c.stroke();
    } else {
      ellipse(c, ex, -2, 7.5, 10, '#fffdf4');
      ellipse(c, ex + (look.facing ?? 0) * .8, -1.5, 5.8, 8.5, '#49352b');
      ellipse(c, ex - 1.5, -4.5, 2.5, 3, '#ffffff');
      ellipse(c, ex + 2, 1.5, 1.2, 1.4, '#d9b58c');
    }
  }
  path(c, 'M -4.5 7 Q 0 5 4.5 7 Q 3 11 0 12 Q -3 11 -4.5 7 Z', '#d96f70');
  if (look.airborne || look.happy) {
    path(c, 'M -7 16 Q 0 18 7 16 Q 5 26 0 26 Q -5 25 -7 16 Z', '#8d443c');
    ellipse(c, 0, 23, 3.3, 2, '#ff9e9b');
  }
  path(c, 'M 0 12 L 0 16 M -8 15 Q -5 20 0 16 Q 5 20 8 15', undefined, INK);
  line(c, [-32,15,-51,11], INK, 1.7);
  line(c, [-32,20,-49,23], INK, 1.7);
  line(c, [32,15,51,11], INK, 1.7);
  line(c, [32,20,49,23], INK, 1.7);
  c.lineWidth = 2.4;
  drawHat(c, look.hat ?? null);
  c.restore();
  c.restore();
}

export function drawHat(c: Ctx, hat: string | null): void {
  c.save();
  c.lineWidth = 2.3;
  c.lineJoin = 'round';
  c.lineCap = 'round';
  switch (hat) {
    case 'chef':
      c.beginPath();
      c.moveTo(-20,-25);
      c.bezierCurveTo(-39,-29,-34,-49,-20,-47);
      c.bezierCurveTo(-17,-64,12,-65,16,-49);
      c.bezierCurveTo(36,-52,39,-29,21,-25);
      c.closePath();
      c.fillStyle='#fffdf5'; c.fill(); c.strokeStyle='#a78b77'; c.stroke();
      rect(c,-21,-32,42,12,4,'#fffdf5','#a78b77');
      line(c,[-9,-43,-9,-34],'#e8dccb',2);
      line(c,[9,-43,9,-34],'#e8dccb',2);
      break;
    case 'party':
      path(c,'M -21 -25 L 2 -69 L 23 -25 Q 0 -17 -21 -25 Z','#f58bb5','#b95785');
      path(c,'M -12 -43 L 13 -47 M -17 -33 L 19 -35',undefined,'#fff1b5');
      ellipse(c,2,-70,6,6,'#ffe16c','#d5a93e');
      break;
    case 'pirate':
      path(c,'M -35 -17 Q -34 -43 0 -43 Q 33 -43 35 -17 Q 0 -27 -35 -17 Z','#5266a8','#394779');
      path(c,'M 32 -23 L 53 -31 L 47 -15 L 55 -8 L 32 -13 Z','#5266a8','#394779');
      for(const [x,y] of [[-20,-27],[-5,-34],[12,-32],[24,-24]]) ellipse(c,x,y,2.5,2.5,'#fff5df');
      star(c,0,-29,6,'#ffe17a');
      break;
    case 'crown':
      path(c,'M -25 -25 L -29 -51 L -13 -40 L 0 -59 L 14 -40 L 29 -51 L 25 -25 Z','#ffd34f','#c9952e');
      rect(c,-25,-31,50,8,3,'#f6bb38','#c9952e');
      ellipse(c,0,-39,4,5,'#ef7195');
      ellipse(c,-15,-35,2.8,2.8,'#6ec9d6');
      ellipse(c,15,-35,2.8,2.8,'#8bcb83');
      break;
    case 'bunny':
      ellipse(c,-14,-51,9,25,'#fffaf4','#b69a9c',-.16);
      ellipse(c,14,-51,9,25,'#fffaf4','#b69a9c',.16);
      ellipse(c,-14,-51,4.5,17,'#ffb8cb',undefined,-.16);
      ellipse(c,14,-51,4.5,17,'#ffb8cb',undefined,.16);
      c.beginPath(); c.arc(0,-8,29,Math.PI*1.15,Math.PI*1.85);
      c.strokeStyle='#f29bb9'; c.lineWidth=6; c.stroke();
      break;
    case 'space':
      line(c,[0,-45,0,-57],'#7186b5',3);
      ellipse(c,0,-59,5,5,'#ff8f9f','#7186b5');
      ellipse(c,0,-2,49,46,'rgba(174,230,255,.18)','#6f9fc6');
      c.beginPath(); c.arc(0,-2,42,Math.PI*1.08,Math.PI*1.43);
      c.strokeStyle='rgba(255,255,255,.95)'; c.lineWidth=5; c.stroke();
      rect(c,-27,32,54,10,5,'#eef6ff','#6f9fc6');
      ellipse(c,0,37,3,3,'#ff8f9f');
      break;
  }
  c.restore();
}

export function drawOutfit(c: Ctx, outfit: string | null, t = 0): void {
  c.save();
  c.lineWidth=2; c.lineJoin='round'; c.lineCap='round';
  switch(outfit) {
    case 'bowtie':
      path(c,'M 0 -40 L -19 -49 Q -23 -39 -19 -30 Z M 0 -40 L 19 -49 Q 23 -39 19 -30 Z','#ef5360','#b83b4b');
      ellipse(c,0,-40,5,5.5,'#ff7380','#b83b4b');
      break;
    case 'cape':
      path(c,'M -23 -44 Q 0 -34 23 -44',undefined,'#e95768');
      ellipse(c,0,-38,6,6,'#ffda62','#c99c35');
      break;
    case 'scarf': {
      const wave=Math.sin(t*5)*3;
      rect(c,12+wave,-39,13,32,4,'#f6a1b5');
      for(let i=0;i<4;i++) rect(c,12+wave,-36+i*7,13,5,1,RAINBOW[i+1]);
      for(let i=0;i<6;i++) {
        const x=-27+i*9;
        rect(c,x,-46+Math.sin(i/5*Math.PI)*5,10,12,3,RAINBOW[i]);
      }
      break;
    }
    case 'bandana':
      path(c,'M -26 -45 Q 0 -39 26 -45 L 0 -15 Z','#55b9c5','#368f9e');
      for(const [x,y] of [[-13,-40],[0,-39],[13,-40],[-6,-31],[7,-31],[0,-23]]) ellipse(c,x,y,2.3,2.3,'#fffdf5');
      break;
    case 'collar':
      c.beginPath(); c.moveTo(-24,-44); c.quadraticCurveTo(0,-32,24,-44);
      c.strokeStyle='#6557b5'; c.lineWidth=8; c.stroke();
      c.lineWidth=1.5;
      star(c,0,-30,10,'#ffdc61','#c69a32');
      star(c,-15,-40,3.5,'#fff5c4');
      star(c,15,-40,3.5,'#fff5c4');
      break;
  }
  c.restore();
}

export function drawBubble(c: Ctx, x: number, y: number, r: number, t: number, phase = 0): void {
  c.save();
  const g=c.createRadialGradient(x-r*.3,y-r*.35,r*.1,x,y,r);
  g.addColorStop(0,'rgba(255,255,255,.12)');
  g.addColorStop(.65,'rgba(190,235,255,.16)');
  g.addColorStop(.85,'rgba(255,177,222,.43)');
  g.addColorStop(1,'rgba(151,218,255,.8)');
  ellipse(c,x,y,r,r,g);
  c.lineWidth=2.5;
  for(let i=0;i<6;i++) {
    c.beginPath();
    c.arc(x,y,r, i*Math.PI/3+t*.35+phase, (i+1)*Math.PI/3+t*.35+phase);
    c.strokeStyle=RAINBOW[i]; c.stroke();
  }
  c.beginPath(); c.arc(x,y,r*.72,Math.PI*1.08,Math.PI*1.43);
  c.strokeStyle='#ffffff'; c.lineWidth=4; c.lineCap='round'; c.stroke();
  ellipse(c,x+r*.4,y+r*.43,r*.1,r*.1,'rgba(255,255,255,.9)');
  star(c,x+r*.05,y,r*.32,'rgba(255,255,255,.9)');
  c.restore();
}

export function drawTreat(c: Ctx, kind: TreatKind, x: number, y: number, t = 0, scale = 1): void {
  if(kind==='bubble'){drawBubble(c,x,y,24*scale,t);return;}
  c.save(); c.translate(x,y); c.scale(scale,scale);
  c.rotate(Math.sin(t*2+x)* .1);
  c.lineJoin='round'; c.lineCap='round'; c.lineWidth=2;
  ellipse(c,0,0,25,25,'rgba(255,255,255,.32)');
  switch(kind) {
    case 'fish':
      path(c,'M 9 0 L 23 -13 Q 26 0 23 13 Z','#f5bd48','#c58b2d');
      ellipse(c,-4,0,19,13,'#ffd35e','#c58b2d');
      ellipse(c,-13,-3,2.4,2.8,'#85502b');
      for(const [px,py] of [[-3,-5],[4,2],[-5,5],[9,-4]]) ellipse(c,px,py,1.4,1.4,'#dba13b');
      break;
    case 'salmon':
      c.rotate(-.35);
      rect(c,-19,-13,38,27,10,'#ff9b85','#d66f60');
      path(c,'M -10 -11 Q -4 0 -11 11 M 1 -12 Q 8 0 0 12 M 12 -10 Q 18 0 11 11',undefined,'#ffe0c6');
      break;
    case 'milk':
      path(c,'M -13 -10 L -8 -21 L 12 -21 L 16 -10 L 16 20 L -13 20 Z','#fffdf5','#6e9fb8');
      path(c,'M -13 -10 L -8 -21 L 12 -21 L 16 -10 Z','#8ed2ed','#6e9fb8');
      rect(c,-8,-25,20,5,1,'#b6e5f5','#6e9fb8');
      rect(c,-12,1,27,14,0,'#b8e5f5');
      heart(c,1,7,.55,'#ff8fa9');
      break;
    case 'catnip':
      ellipse(c,12,-16,7,12,'#7bcb83','#4d9e61',.8);
      star(c,0,0,22,'#c6b0f5','#9276cc');
      ellipse(c,-5,-1,1.8,2.5,'#665080');
      ellipse(c,5,-1,1.8,2.5,'#665080');
      path(c,'M -4 5 Q 0 10 4 5',undefined,'#665080');
      break;
  }
  c.restore();
}

export function drawToy(c: Ctx, id: string, x: number, y: number, t = 0, active = 0, scale = 1): void {
  c.save(); c.translate(x,y);
  const bounce=active>0 ? Math.sin(active*Math.PI*3)*active : 0;
  c.translate(0,-Math.abs(bounce)*15);
  c.rotate(bounce*.16);
  c.scale(scale,scale);
  c.lineWidth=2.3; c.lineJoin='round'; c.lineCap='round';
  ellipse(c,0,2,29,6,'rgba(100,65,45,.12)');
  switch(id) {
    case 'yarn':
      path(c,'M 10 -2 Q 38 8 43 -3 Q 46 -12 32 -10',undefined,'#df719b');
      ellipse(c,0,-21,22,22,'#f58fb2','#c95f8c');
      path(c,'M -17 -34 Q 15 -35 19 -10 M -21 -22 Q 4 -26 12 -2 M -13 -6 Q -8 -30 8 -40 M -5 -42 Q 25 -24 0 0 M -20 -15 Q 7 -8 21 -24',undefined,'#ffd0df');
      break;
    case 'feather':
      c.rotate(Math.sin(t*3)*.08+bounce*.4);
      line(c,[-18,0,8,-55],'#b77b4e',5);
      path(c,'M 8 -55 Q 24 -68 18 -78',undefined,'#b77b4e');
      c.save(); c.translate(18,-65); c.rotate(.35);
      path(c,'M 0 20 Q -24 0 -4 -25 Q 24 -12 0 20 Z','#8ed9d0','#4faaa4');
      line(c,[0,25,-2,-20],'#fff7df',2);
      c.restore();
      ellipse(c,5,-48,8,15,'#f6a6c5','#d77b9f',-.6);
      break;
    case 'box':
      path(c,'M -29 -34 L -42 -47 L -13 -49 L 0 -35 L 17 -50 L 42 -43 L 29 -31 Z','#e9b77c','#ad7847');
      path(c,'M -29 -34 L 29 -34 L 27 0 L -27 0 Z','#dca66b','#ad7847');
      path(c,'M -29 -34 L -43 -27 L -29 -17 M 29 -34 L 43 -27 L 29 -17','#f0c68f','#ad7847');
      heart(c,0,-17,.8,'#fff0d2');
      break;
    case 'mouse':
      path(c,'M -20 -8 Q -43 -3 -37 -20',undefined,'#a58c9e');
      ellipse(c,-3,-30,12,12,'#c8b8dc','#9583ad');
      ellipse(c,13,-29,11,11,'#c8b8dc','#9583ad');
      ellipse(c,-3,-30,6,6,'#f5b6ca');
      ellipse(c,13,-29,5,5,'#f5b6ca');
      ellipse(c,0,-15,25,15,'#c8b8dc','#9583ad');
      ellipse(c,12,-17,2.3,3,'#59465e');
      ellipse(c,25,-12,4,3.5,'#ef8fa7');
      break;
    case 'tree':
      rect(c,-31,-10,64,12,5,'#a9c99a','#729b70');
      rect(c,-10,-83,20,75,4,'#f0d6ac','#b99568');
      for(let i=0;i<7;i++) line(c,[-8,-18-i*9,8,-22-i*9],'#cda978',2);
      rect(c,5,-48,34,12,5,'#f4b4c5','#c9859b');
      rect(c,-34,-91,65,14,7,'#b9a4e8','#8d78bf');
      line(c,[25,-78,25,-59],'#a58a72',1.5);
      ellipse(c,25,-55,5,6,'#ffdc70');
      break;
  }
  c.restore();
}

export function drawBackground(c: Ctx, theme: string, w: number, h: number, t: number, ext={l:0,t:0,r:0,b:0}): void {
  c.save();
  const floor=h*.76;
  let wall='#fff0c7', wall2='#fff8e5', ground='#efc99e';
  if(theme==='rainbow'){wall='#ffe5f0';wall2='#fff4fa';ground='#d9c5f2';}
  if(theme==='fort'){wall='#c9c5f2';wall2='#e5dcff';ground='#aaa0d8';}
  if(theme==='garden'){wall='#bcecf5';wall2='#f0fbe0';ground='#b6df9d';}
  const g=c.createLinearGradient(0,0,0,h);
  g.addColorStop(0,wall2);g.addColorStop(1,wall);
  c.fillStyle=g;c.fillRect(-ext.l,-ext.t,w+ext.l+ext.r,h+ext.t+ext.b);
  if(theme==='kitchen' && (ext.l||ext.r||ext.t)){
    c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;
    for(let y=-Math.ceil(ext.t/42)*42;y<floor;y+=42){c.beginPath();c.moveTo(-ext.l,y);c.lineTo(w+ext.r,y);c.stroke();}
    for(let x=-Math.ceil(ext.l/42)*42;x<w+ext.r;x+=42){c.beginPath();c.moveTo(x,-ext.t);c.lineTo(x,floor);c.stroke();}
  }
  if(theme==='fort' && (ext.l||ext.r||ext.t||ext.b)){
    for(let i=0;i<40;i++){
      const x=-ext.l+((i*97+17)%Math.max(1,w+ext.l+ext.r));
      const y=-ext.t+((i*61+15)%Math.max(1,floor+ext.t));
      star(c,x,y,3+i%3,'#f8f1ff');
    }
  }

  if(theme==='kitchen') {
    c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=2;
    for(let y=0;y<floor;y+=42){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
    for(let x=0;x<w;x+=42){c.beginPath();c.moveTo(x,0);c.lineTo(x,floor);c.stroke();}
    const wx=w*.5-88;
    rect(c,wx-9,65,194,174,18,'#fffdf2','#e9c995');
    const sky=c.createLinearGradient(0,74,0,230);sky.addColorStop(0,'#9fe2f2');sky.addColorStop(1,'#d9f7ed');
    rect(c,wx,74,176,156,10,sky);
    ellipse(c,wx+130,111,24,24,'#ffe58a');
    cloud(c,wx+48+Math.sin(t*.2)*8,132,.65);
    ellipse(c,wx+40,222,60,22,'#b7e3ac');
    ellipse(c,wx+125,224,50,28,'#c7e9b5');
    line(c,[wx+88,74,wx+88,230],'#fffdf2',7);
    line(c,[wx,153,wx+176,153],'#fffdf2',7);
    rect(c,wx-17,232,210,13,5,'#fffdf2','#e9c995');
    // Curtains
    path(c,`M ${wx-17} 62 L ${wx+30} 62 Q ${wx+20} 135 ${wx-2} 151 Q ${wx+12} 205 ${wx-18} 235 Z`,'#f6b5a2');
    path(c,`M ${wx+193} 62 L ${wx+146} 62 Q ${wx+156} 135 ${wx+178} 151 Q ${wx+164} 205 ${wx+194} 235 Z`,'#f6b5a2');
    // Side shelves
    rect(c,8,h*.43,85,10,4,'#dca873');
    rect(c,w-94,h*.43,86,10,4,'#dca873');
    jar(c,25,h*.43,'#f5b5a0');jar(c,60,h*.43,'#a9d8c4');
    plant(c,w-48,h*.43,.8);
    // Hanging bunting
    bunting(c,w,18);
  } else if(theme==='rainbow') {
    c.lineWidth=15;
    RAINBOW.forEach((col,i)=>{
      c.beginPath();c.arc(w/2,h*.43,165-i*15,Math.PI,0);
      c.strokeStyle=col;c.globalAlpha=.65;c.stroke();
    });
    c.globalAlpha=1;
    cloud(c,w/2-137,h*.43+5,1.1);cloud(c,w/2+137,h*.43+5,1.1);
    for(let i=0;i<22;i++){
      const x=(i*83+21)%w, y=(i*47+30)%floor;
      ellipse(c,x,y,4,4,'rgba(255,255,255,.8)');
    }
    bunting(c,w,18);
    plant(c,35,floor,1.2);
  } else if(theme==='fort') {
    for(let i=0;i<35;i++){
      const x=(i*97+17)%w,y=(i*61+15)%floor;
      const r=3+(i%3)*1.7+Math.sin(t*2+i);
      star(c,x,y,r,i%3===0?'#fff6c9':'#f8f1ff');
    }
    ellipse(c,w*.72,115,39,39,'#fff2b8');
    ellipse(c,w*.72+17,102,35,35,'#d5cdf5');
    path(c,`M 0 0 L ${w*.5} 35 L 0 ${h*.72} Z`,'#f3b9d0');
    path(c,`M ${w} 0 L ${w*.5} 35 L ${w} ${h*.72} Z`,'#b3dce5');
    path(c,`M 0 0 L ${w*.18} 0 L 0 ${h*.35} Z`,'#f8cfe0');
    c.beginPath();c.moveTo(0,55);c.quadraticCurveTo(w/2,125,w,55);
    c.strokeStyle='#fff7df';c.lineWidth=2;c.stroke();
    for(let i=1;i<9;i++){
      const x=w*i/9, y=55+70*(x/w)*(1-x/w);
      line(c,[x,y,x,y+12],'#fff7df',1.5);
      star(c,x,y+18,8,'#fff2a8');
    }
  } else {
    ellipse(c,w*.78,100,43,43,'#ffe995');
    cloud(c,80+Math.sin(t*.15)*12,110,1.2);
    cloud(c,w-70,220,.8);
    ellipse(c,w*.15,floor, w*.65,150,'#ccebb0');
    ellipse(c,w*.9,floor+10,w*.6,190,'#bfe4a5');
    for(let x=0;x<w;x+=40){
      path(c,`M ${x} ${floor} L ${x} ${floor-100} L ${x+12} ${floor-114} L ${x+24} ${floor-100} L ${x+24} ${floor} Z`,'#fff8e5');
    }
    rect(c,0,floor-78,w,12,3,'#fff8e5');
    rect(c,0,floor-35,w,12,3,'#fff8e5');
    for(let i=0;i<12;i++) flower(c,(i*71+12)%w,floor-8-(i%3)*12,RAINBOW[i%6]);
  }

  c.fillStyle=ground;c.fillRect(-ext.l,floor,w+ext.l+ext.r,h-floor+ext.b);
  if(ext.l||ext.r)rect(c,-ext.l,floor-5,w+ext.l+ext.r,13,0,theme==='garden'?'#9dd18b':'#fff5df');
  rect(c,0,floor-5,w,13,0,theme==='garden'?'#9dd18b':'#fff5df');
  c.strokeStyle='rgba(255,255,255,.3)';c.lineWidth=2;
  if(theme!=='garden'){
    for(let y=floor+35;y<h;y+=38){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}
    for(let row=0;row<6;row++)for(let x=-40;x<w+80;x+=100){
      const xx=x+(row%2)*50, yy=floor+8+row*38;
      c.beginPath();c.moveTo(xx,yy);c.lineTo(xx-15,Math.min(h,yy+38));c.stroke();
    }
  } else {
    for(let i=0;i<9;i++) flower(c,(i*89+25)%w,floor+30+(i*37)%Math.max(40,h-floor-40),RAINBOW[i%6]);
  }
  c.restore();
}

export function cloud(c: Ctx,x:number,y:number,s=1):void {
  c.save();c.translate(x,y);c.scale(s,s);
  ellipse(c,0,0,35,13,'rgba(255,255,255,.92)');
  ellipse(c,-13,-8,15,15,'rgba(255,255,255,.92)');
  ellipse(c,8,-13,21,21,'rgba(255,255,255,.92)');
  ellipse(c,27,-3,15,13,'rgba(255,255,255,.92)');
  c.restore();
}
function jar(c:Ctx,x:number,y:number,color:string):void {
  rect(c,x-11,y-29,23,29,6,color);
  rect(c,x-12,y-33,25,7,2,'#fff8e8');
  heart(c,x,y-14,.4,'#fff8e8');
}
function plant(c:Ctx,x:number,y:number,s:number):void {
  c.save();c.translate(x,y);c.scale(s,s);
  ellipse(c,-10,-30,8,19,'#8fcb91',undefined,-.6);
  ellipse(c,10,-34,8,21,'#75bb85',undefined,.5);
  ellipse(c,0,-40,7,20,'#a4d69b');
  path(c,'M -14 -22 L 14 -22 L 10 0 L -10 0 Z','#edaa87');
  c.restore();
}
function bunting(c:Ctx,w:number,y:number):void {
  c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(w/2,y+45,w,y);
  c.strokeStyle='#e5b98e';c.lineWidth=2;c.stroke();
  for(let i=0;i<10;i++){
    const f=(i+.5)/10,x=w*f,yy=y+90*f*(1-f);
    c.beginPath();c.moveTo(x-11,yy);c.lineTo(x+11,yy);c.lineTo(x,yy+23);c.closePath();
    c.fillStyle=RAINBOW[i%6];c.fill();
  }
}
function flower(c:Ctx,x:number,y:number,color:string):void {
  line(c,[x,y,x,y-17],'#78b875',3);
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    ellipse(c,x+Math.cos(a)*6,y-18+Math.sin(a)*6,5,5,color);
  }
  ellipse(c,x,y-18,3.5,3.5,'#fff2a6');
}
