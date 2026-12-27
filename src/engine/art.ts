import type { TreatKind } from '../engine/game.ts';
import { seeded, softShadow, wood, cloudArt } from './environment.ts';
export { drawBackground } from './environment.ts';

export type Ctx = CanvasRenderingContext2D;
const INK = '#603e2b';
const FUR = '#d99048';
const STRIPE = '#a95d30';
const CREAM = '#f6e5c2';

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
  rising?: boolean;
}

const furStrokes=(()=>{
  const r=seeded(73);
  return Array.from({length:150},()=>({x:r()*2-1,y:r()*2-1,a:r(),v:r()}));
})();

function fur(c:Ctx,clip:Path2D,cx:number,cy:number,rx:number,ry:number,count=110):void {
  c.save();c.clip(clip);
  // Layered painted shading around the lower and outer fur.
  ellipse(c,cx+rx*.65,cy+ry*.45,rx*.65,ry*.9,'rgba(151,83,39,.16)');
  ellipse(c,cx-rx*.25,cy-ry*.45,rx*.65,ry*.5,'rgba(255,213,143,.18)');
  for(let i=0;i<count;i++){
    const f=furStrokes[i%furStrokes.length];
    const x=cx+f.x*rx,y=cy+f.y*ry;
    const dir=f.x<0?-1:1;
    const len=2.5+f.v*4.5;
    c.beginPath();c.moveTo(x,y);
    c.quadraticCurveTo(x+dir*len*.4,y+len*.25,x+dir*len,y+len*.8);
    c.strokeStyle=f.a<.3?'rgba(255,211,145,.65)':f.a<.65?'rgba(177,99,44,.40)':'rgba(239,170,94,.65)';
    c.lineWidth=.7+f.v*.9;c.stroke();
  }
  c.restore();
}

function stitched(c:Ctx,d:string,color='rgba(255,239,205,.8)',width=1):void {
  c.save();c.setLineDash([2.2,2.2]);c.lineWidth=width;path(c,d,undefined,color);c.restore();
}

export function drawCat(c:Ctx,x:number,y:number,look:CatLook={}):void {
  const t=look.time??0,s=look.scale??1,sq=look.squash??0;
  c.save();c.translate(x,y);c.scale(s*(1+sq),s*(1-sq));
  c.lineWidth=1.9;c.lineJoin='round';c.lineCap='round';

  // Curved, brush-painted tail with tapered fur tufts.
  const wag=Math.sin(t*4.5)*9;
  const tail=new Path2D();
  tail.moveTo(18,-12);
  tail.bezierCurveTo(48,-5,64+wag*.3,-30,57+wag,-57);
  tail.quadraticCurveTo(55+wag,-70,47+wag,-65);
  tail.quadraticCurveTo(51+wag*.7,-48,43+wag*.4,-35);
  tail.bezierCurveTo(36,-23,27,-27,17,-27);
  tail.closePath();
  c.fillStyle=FUR;c.fill(tail);c.strokeStyle=INK;c.stroke(tail);
  fur(c,tail,43, -38,19,29,65);
  c.save();c.clip(tail);
  for(let i=0;i<4;i++){
    const yy=-22-i*12,xx=39+i*4+wag*(i/4);
    c.beginPath();c.moveTo(xx-10,yy-3);c.quadraticCurveTo(xx,yy+3,xx+12,yy-5);
    c.strokeStyle=STRIPE;c.lineWidth=5;c.stroke();
  }
  c.restore();

  if(look.outfit==='cape'){
    const f=Math.sin(t*8)*5;
    c.beginPath();c.moveTo(-23,-48);
    c.quadraticCurveTo(-48,-35,-57-f,-5);
    c.quadraticCurveTo(-30,-12,-20,-3);
    c.quadraticCurveTo(0,-12,20,-3);
    c.quadraticCurveTo(38,-10,51+f,-5);
    c.quadraticCurveTo(40,-35,23,-48);c.closePath();
    c.fillStyle='#b85f50';c.fill();c.strokeStyle=INK;c.stroke();
    path(c,'M -25 -40 Q -35 -22 -43 -12 M 25 -40 Q 34 -22 40 -12',undefined,'#8f493e');
    stitched(c,'M -51 -8 Q -30 -16 -20 -8 Q 0 -16 20 -8 Q 36 -14 46 -8');
    star(c,-37,-20,6,'#efd18b',INK);
  }

  // Pear-shaped body with small fur tufts.
  const body=new Path2D('M -18 -51 C -31 -44 -32 -29 -31 -20 L -35 -17 L -29 -13 C -29 -3 -16 0 0 0 C 17 0 29 -4 30 -14 L 34 -18 L 30 -22 C 32 -36 26 -47 17 -51 Z');
  c.fillStyle=FUR;c.fill(body);c.strokeStyle=INK;c.stroke(body);
  fur(c,body,0,-26,32,28,100);
  c.save();c.clip(body);
  path(c,'M -32 -35 L -20 -31 L -24 -28 L -31 -29 Z M -32 -24 L -21 -22 L -29 -18 Z M 32 -35 L 20 -31 L 24 -28 L 31 -29 Z M 32 -24 L 21 -22 L 29 -18 Z',STRIPE);
  c.restore();
  const belly=new Path2D('M 0 -46 C -12 -43 -18 -31 -17 -19 Q -20 -17 -15 -14 Q -15 -7 -8 -6 Q 0 -2 9 -6 Q 17 -8 16 -15 L 19 -18 Q 16 -20 16 -23 C 16 -35 10 -43 0 -46 Z');
  c.fillStyle=CREAM;c.fill(belly);
  c.save();c.clip(belly);
  for(let i=0;i<18;i++){
    const f=furStrokes[i];
    line(c,[f.x*13,-25+f.y*16,f.x*13+1,-22+f.y*16],'rgba(190,151,102,.35)',.8);
  }
  c.restore();

  if(look.outfit==='sweater'){
    const sw=new Path2D('M -22 -47 Q -34 -30 -28 -10 Q 0 -2 28 -10 Q 34 -30 22 -47 Z');
    c.fillStyle='#9385aa';c.fill(sw);c.strokeStyle=INK;c.stroke(sw);
    c.save();c.clip(sw);
    for(let yy=-44;yy<-8;yy+=4)for(let xx=-28;xx<30;xx+=4){
      line(c,[xx,yy,xx+1.5,yy+2,xx+3,yy],'rgba(65,49,77,.16)',.65);
    }
    for(const [px,py] of [[-16,-35],[0,-38],[16,-34],[-19,-19],[-3,-23],[13,-20],[3,-12]])ellipse(c,px,py,3,3,'#f1dfbd');
    c.restore();
    path(c,'M -28 -12 Q 0 -5 28 -12 L 27 -7 Q 0 -1 -27 -7 Z','#7d6e96',INK);
    for(let xx=-23;xx<=23;xx+=5)line(c,[xx,-10,xx,-6],'#c1afc6',.8);
  }

  const lift=look.airborne?-5+Math.sin(t*9)*3:0;
  for(const side of [-1,1]){
    const fy=-6+(side<0?lift:(look.airborne?1:0));
    ellipse(c,side*17,fy,12.5,7.5,CREAM,INK,side*.12);
    line(c,[side*17-3,fy+1,side*17-3,fy+5],'#a77b52',.9);
    line(c,[side*17+3,fy+1,side*17+3,fy+5],'#a77b52',.9);
  }
  const arm=look.airborne?-17+Math.sin(t*7)*4:Math.sin(t*3)*2;
  for(const side of [-1,1]){
    c.save();c.translate(side*29,-33+arm);
    c.rotate(side*(look.airborne?.65:-.35));
    const a=new Path2D('M -7 -12 Q 0 -19 7 -11 Q 12 0 7 10 Q 0 17 -7 10 Q -12 0 -7 -12 Z');
    // Arms point upward when leaping.
    c.fillStyle=look.outfit==='sweater'?'#9385aa':FUR;c.fill(a);
    c.strokeStyle=INK;c.stroke(a);
    if(look.outfit!=='sweater')fur(c,a,0,0,10,15,20);
    const py=look.airborne?-8:8;
    ellipse(c,0,py,7.5,6.5,CREAM,INK);
    line(c,[-2,py-2,-2,py+2],'#a77b52',.8);
    line(c,[2,py-2,2,py+2],'#a77b52',.8);
    c.restore();
  }

  drawOutfit(c,look.outfit??null,t);

  c.save();
  c.translate(0,-72+Math.sin(t*3)*1.1);
  c.rotate((look.facing??1)*.035+Math.sin(t*2)*.025);
  const twitch=Math.pow(Math.max(0,Math.sin(t*1.7)),18)*.2;
  for(const side of [-1,1]){
    c.save();c.translate(side*24,-17);c.scale(side<0?1:-1,1);
    c.rotate(side<0?-twitch:twitch*.7);
    path(c,'M -13 12 Q -15 -5 -12 -25 Q -10 -30 -5 -25 L 19 -7 Z',FUR,INK);
    path(c,'M -8 4 Q -10 -8 -8 -18 Q -2 -12 9 -5 Q 0 -2 -8 4 Z','#e8ad98');
    path(c,'M -8 4 L -5 -5 L -1 -1 L 2 -6 L 5 -2',undefined,CREAM);
    c.restore();
  }

  const head=new Path2D('M -38 -7 C -43 -34 -19 -34 0 -32 C 23 -35 43 -31 38 -7 L 44 -3 L 39 1 L 46 7 L 37 11 L 40 15 C 29 31 -29 31 -40 15 L -37 11 L -46 7 L -39 1 L -44 -3 Z');
  c.fillStyle=FUR;c.fill(head);
  fur(c,head,0,0,43,31,145);
  c.strokeStyle=INK;c.lineWidth=1.9;c.stroke(head);

  // Connected tabby M marking.
  path(c,'M -17 -29 L -13 -17 L -6 -23 L 0 -16 L 6 -23 L 13 -17 L 17 -29 L 12 -28 L 10 -23 L 5 -28 L 0 -22 L -5 -28 L -10 -23 L -12 -29 Z',STRIPE);
  path(c,'M -39 -5 L -28 -3 L -38 0 Z M -39 5 L -29 5 L -37 9 Z M 39 -5 L 28 -3 L 38 0 Z M 39 5 L 29 5 L 37 9 Z',STRIPE);

  const muzzle=new Path2D('M 0 5 C -8 -1 -20 3 -23 11 Q -27 13 -22 16 Q -24 21 -17 22 C -10 29 -3 26 0 23 C 4 27 12 28 18 22 Q 25 20 22 16 Q 27 12 22 10 C 18 2 8 -1 0 5 Z');
  c.fillStyle=CREAM;c.fill(muzzle);
  ellipse(c,-27,11,6.5,3.8,'rgba(207,119,91,.55)');
  ellipse(c,27,11,6.5,3.8,'rgba(207,119,91,.55)');
  for(const side of [-1,1])for(let i=0;i<3;i++)ellipse(c,side*(12+i*3),13+(i%2)*3,.55,.55,'#a77b52');

  const blink=(t%3.7)>3.52;
  const leap=!!look.airborne&&look.rising!==false&&!look.happy;
  for(const side of [-1,1]){
    const ex=side*15;
    if(look.happy||blink){
      c.beginPath();
      if(look.happy){c.moveTo(ex-7,0);c.quadraticCurveTo(ex,-10,ex+7,0);}
      else{c.moveTo(ex-7,-1);c.quadraticCurveTo(ex,4,ex+7,-1);}
      c.strokeStyle=INK;c.lineWidth=2.5;c.stroke();
      line(c,[ex+side*6,-1,ex+side*9,-3],INK,1.2);
    }else{
      const ey=leap?-3:-2;
      ellipse(c,ex,ey,8.2,leap?10.5:9.5,'#fff4d9',INK);
      ellipse(c,ex+(look.facing??0)*.7,ey-.3,6.5,8.6,'#8d8146');
      ellipse(c,ex+(look.facing??0)*.7,ey-.8,4.4,7.2,'#3f3025');
      ellipse(c,ex-1.8,ey-3.5,2.5,2.9,'#fff9e8');
      ellipse(c,ex+2.3,ey+2.5,1.2,1.3,'#f4dfb0');
      c.beginPath();c.moveTo(ex-8,ey-3);
      c.quadraticCurveTo(ex,ey-14,ex+8,ey-3);
      c.strokeStyle=INK;c.lineWidth=2.1;c.stroke();
      if(leap)line(c,[ex-4,-15,ex+4,-16+(side<0?1:0)],'#8c512e',1.2);
    }
  }
  path(c,'M -4.5 7 Q 0 5 4.5 7 Q 3 11 0 12 Q -3 11 -4.5 7 Z','#b96f5c',INK);
  if(look.airborne||look.happy){
    path(c,'M -6.5 16 Q 0 18 6.5 16 Q 5 25 0 25 Q -5 24 -6.5 16 Z','#70402f',INK);
    ellipse(c,0,22.5,3.2,1.8,'#d9917c');
  }
  c.lineWidth=1.3;
  path(c,'M 0 12 L 0 16 M -8 15 Q -5 20 0 16 Q 5 20 8 15',undefined,INK);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++){
      const flutter=Math.sin(t*6+i*1.4+side)*1.3;
      c.beginPath();c.moveTo(side*29,14+i*3);
      c.quadraticCurveTo(side*41,11+i*4+flutter,side*(52-i*2),9+i*7+flutter);
      c.strokeStyle='#684832';c.lineWidth=1.05;c.stroke();
    }
  }
  c.lineWidth=1.8;
  drawHat(c,look.hat??null);
  c.restore();c.restore();
}

export function drawHat(c:Ctx,hat:string|null):void {
  c.save();c.lineWidth=1.8;c.lineJoin='round';c.lineCap='round';
  switch(hat){
    case 'chef':
      path(c,'M -20 -25 C -39 -29 -34 -49 -20 -47 C -17 -64 12 -65 16 -49 C 36 -52 39 -29 21 -25 Z','#f4e9ce',INK);
      path(c,'M -17 -46 Q -12 -39 -13 -32 M -3 -52 Q -2 -42 -3 -32 M 12 -48 Q 8 -39 9 -32 M 23 -40 Q 18 -35 17 -31',undefined,'#cbb99a');
      rect(c,-21,-32,42,12,3,'#fff4d9',INK);
      stitched(c,'M -17 -29 L 17 -29 L 17 -23 L -17 -23 Z','#b69e7b');
      break;
    case 'party':
      path(c,'M -21 -25 L 2 -69 L 23 -25 Q 0 -17 -21 -25 Z','#c98279',INK);
      c.save();c.clip(new Path2D('M -21 -25 L 2 -69 L 23 -25 Q 0 -17 -21 -25 Z'));
      path(c,'M -25 -39 L 25 -48 L 25 -42 L -25 -32 Z M -20 -54 L 20 -61 L 20 -55 L -20 -48 Z','#e8cf96');
      for(let i=0;i<6;i++)ellipse(c,-12+i*5,-27-(i%2)*3,1.3,1.3,'#f5e5c1');
      c.restore();
      stitched(c,'M -18 -25 Q 0 -20 20 -25');
      for(let i=0;i<8;i++){const a=i*Math.PI/4;line(c,[2,-70,2+Math.cos(a)*6,-70+Math.sin(a)*6],'#c4a15b',2.5);}
      ellipse(c,2,-70,4,4,'#e5c77e',INK);
      break;
    case 'pirate':
      path(c,'M -35 -17 Q -34 -43 0 -43 Q 33 -43 35 -17 Q 0 -27 -35 -17 Z','#526d78',INK);
      path(c,'M 32 -23 L 53 -31 L 47 -15 L 55 -8 L 32 -13 Z','#526d78',INK);
      for(const [x,y] of [[-20,-27],[-5,-34],[12,-32],[24,-24]])ellipse(c,x,y,2.2,2.2,'#f0dfb9');
      stitched(c,'M -31 -20 Q 0 -30 31 -20');
      star(c,0,-29,5,'#e5c77e');
      ellipse(c,32,-19,4,4,'#405d67',INK);
      break;
    case 'crown':
      path(c,'M -25 -25 L -29 -51 L -13 -40 L 0 -59 L 14 -40 L 29 -51 L 25 -25 Z','#dcb45e',INK);
      path(c,'M -23 -32 L -24 -44 L -13 -35 M 0 -51 L 0 -44 M 23 -44 L 22 -33',undefined,'#f5dfa0');
      rect(c,-25,-31,50,8,2,'#c69b45',INK);
      stitched(c,'M -21 -27 L 21 -27');
      ellipse(c,0,-39,4,5,'#ad6254',INK);
      ellipse(c,-15,-35,2.8,2.8,'#789c91',INK);
      ellipse(c,15,-35,2.8,2.8,'#789c91',INK);
      for(const [x,y] of [[-29,-51],[0,-59],[29,-51]])ellipse(c,x,y,2.5,2.5,'#f1d99e',INK);
      break;
    case 'bunny':
      for(const side of [-1,1]){
        c.save();c.translate(side*14,-51);c.rotate(side*.16);
        ellipse(c,0,0,9,25,'#f1e4c8',INK);
        ellipse(c,0,0,4.5,17,'#dfaa9b');
        stitched(c,'M -6 -10 Q -7 10 -3 20','#bba585');
        c.restore();
      }
      c.beginPath();c.arc(0,-8,29,Math.PI*1.15,Math.PI*1.85);
      c.strokeStyle=INK;c.lineWidth=7;c.stroke();
      c.strokeStyle='#c58e80';c.lineWidth=4.5;c.stroke();
      break;
    case 'space':
      line(c,[0,-45,0,-57],INK,2.5);
      ellipse(c,0,-59,5,5,'#c5826b',INK);
      ellipse(c,0,-2,49,46,'rgba(190,211,190,.16)','#806b4e');
      c.lineWidth=3;
      ellipse(c,0,-2,47,44,'rgba(0,0,0,0)','rgba(225,204,158,.8)');
      c.beginPath();c.arc(0,-2,41,Math.PI*1.08,Math.PI*1.43);
      c.strokeStyle='rgba(255,250,230,.9)';c.lineWidth=3.5;c.stroke();
      rect(c,-27,32,54,10,4,'#d8c49b',INK);
      for(const x of [-19,-10,10,19])ellipse(c,x,37,1.5,1.5,'#806b4e');
      ellipse(c,0,37,3,3,'#ad6d55',INK);
      break;
  }
  c.restore();
}

export function drawOutfit(c:Ctx,outfit:string|null,t=0):void {
  c.save();c.lineWidth=1.6;c.lineJoin='round';c.lineCap='round';
  switch(outfit){
    case 'bowtie':
      path(c,'M 0 -40 L -19 -49 Q -23 -39 -19 -30 Z M 0 -40 L 19 -49 Q 23 -39 19 -30 Z','#b65e4e',INK);
      path(c,'M -4 -40 L -17 -44 M -4 -39 L -16 -34 M 4 -40 L 17 -44 M 4 -39 L 16 -34',undefined,'#8e493c');
      stitched(c,'M -18 -46 L -18 -33 M 18 -46 L 18 -33');
      ellipse(c,0,-40,4.5,5,'#c97960',INK);
      break;
    case 'cape':
      path(c,'M -23 -44 Q 0 -34 23 -44',undefined,INK);
      path(c,'M -22 -44 Q 0 -35 22 -44',undefined,'#b65e4e');
      ellipse(c,0,-38,6,6,'#dfbd70',INK);
      star(c,0,-38,3,'#fff0c5');
      break;
    case 'scarf':{
      const wave=Math.sin(t*5)*3;
      const colors=['#bd806b','#d2ad67','#c9bd86','#8fa17a','#83a19c','#a394ad'];
      rect(c,12+wave,-39,13,32,2,colors[0],INK);
      for(let i=0;i<4;i++){
        rect(c,13+wave,-36+i*7,11,5,0,colors[i+1]);
        line(c,[14+wave,-34+i*7,23+wave,-34+i*7],'rgba(95,65,45,.25)',.7);
      }
      for(let i=0;i<4;i++)line(c,[13+wave+i*3,-7,13+wave+i*3,-3],INK,1);
      for(let i=0;i<6;i++){
        const x=-27+i*9,y=-46+Math.sin(i/5*Math.PI)*5;
        rect(c,x,y,10,12,2,colors[i],INK);
        line(c,[x+3,y+3,x+5,y+6,x+7,y+3],'rgba(255,240,210,.65)',.8);
        line(c,[x+3,y+7,x+5,y+10,x+7,y+7],'rgba(255,240,210,.65)',.8);
      }
      break;
    }
    case 'bandana':
      path(c,'M -26 -45 Q 0 -39 26 -45 L 0 -15 Z','#709b91',INK);
      for(const [x,y] of [[-13,-40],[0,-39],[13,-40],[-6,-31],[7,-31],[0,-23]])ellipse(c,x,y,2,2,'#f1e2bf');
      stitched(c,'M -20 -42 L 0 -20 L 20 -42');
      break;
    case 'collar':
      c.beginPath();c.moveTo(-24,-44);c.quadraticCurveTo(0,-32,24,-44);
      c.strokeStyle=INK;c.lineWidth=9;c.stroke();
      c.strokeStyle='#75688f';c.lineWidth=6;c.stroke();
      stitched(c,'M -21 -44 Q 0 -35 21 -44');
      star(c,0,-30,10,'#dfbd70',INK);
      ellipse(c,0,-30,2,2,'#fff0c5');
      star(c,-15,-40,3,'#f1dfb8');star(c,15,-40,3,'#f1dfb8');
      break;
  }
  c.restore();
}

export function drawBubble(c:Ctx,x:number,y:number,r:number,t:number,phase=0):void {
  c.save();c.translate(x,y);
  const wobble=Math.sin(t*2+phase)*.025;c.scale(1+wobble,1-wobble);
  const g=c.createRadialGradient(-r*.2,-r*.2,r*.1,0,0,r);
  g.addColorStop(0,'rgba(255,250,230,.04)');
  g.addColorStop(.65,'rgba(230,226,197,.08)');
  g.addColorStop(.86,'rgba(190,190,168,.18)');
  g.addColorStop(1,'rgba(135,112,125,.58)');
  ellipse(c,0,0,r,r,g);
  const colors=['rgba(190,128,139,.65)','rgba(207,169,105,.65)','rgba(137,165,132,.65)','rgba(117,157,158,.7)','rgba(157,139,174,.65)','rgba(190,128,139,.65)'];
  for(let i=0;i<60;i++){
    const a=i/60*Math.PI*2;
    c.beginPath();c.arc(0,0,r-.5,a,a+Math.PI*2/60+.01);
    const idx=Math.floor(((i/10)+t*.15+phase)%6+6)%6;
    c.strokeStyle=colors[idx];c.lineWidth=2.6;c.stroke();
  }
  c.beginPath();c.arc(0,0,r*.79,Math.PI*1.08,Math.PI*1.43);
  c.strokeStyle='rgba(255,252,235,.95)';c.lineWidth=3;c.lineCap='round';c.stroke();
  c.beginPath();c.arc(0,0,r*.83,Math.PI*.18,Math.PI*.43);
  c.strokeStyle='rgba(255,248,225,.7)';c.lineWidth=1.5;c.stroke();
  ellipse(c,r*.4,-r*.48,r*.09,r*.15,'rgba(255,252,235,.9)',undefined,.7);
  c.beginPath();c.arc(r*.1,r*.1,r*.62,Math.PI*.65,Math.PI*.95);
  c.strokeStyle='rgba(190,145,155,.3)';c.lineWidth=2;c.stroke();
  c.restore();
}

export function drawTreat(c:Ctx,kind:TreatKind,x:number,y:number,t=0,scale=1):void {
  if(kind==='bubble'){drawBubble(c,x,y,24*scale,t);return;}
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.rotate(Math.sin(t*2+x)*.1);
  c.lineJoin='round';c.lineCap='round';c.lineWidth=1.6;
  softShadow(c,1,17,16,4,.12);
  switch(kind){
    case 'fish':{
      const fish=new Path2D('M -23 0 C -19 -15 2 -17 11 -6 L 23 -14 Q 26 0 23 14 L 11 6 C 0 17 -18 14 -23 0 Z');
      c.fillStyle='#d9a34e';c.fill(fish);c.strokeStyle='#80552f';c.stroke(fish);
      c.save();c.clip(fish);
      ellipse(c,-5,-4,16,8,'#e8bc6b');
      path(c,'M 10 -6 Q 5 0 10 7 M -8 -10 Q -4 0 -8 11',undefined,'#b7833c');
      for(let i=0;i<4;i++){
        c.beginPath();c.arc(-2+i*4,-3+(i%2)*6,3,-.3,2.5);
        c.strokeStyle='rgba(137,88,37,.5)';c.lineWidth=.8;c.stroke();
      }
      const r=seeded(8);
      for(let i=0;i<22;i++){
        const xx=-19+r()*40,yy=-10+r()*20;
        ellipse(c,xx,yy,.65+r()*.45,.65,i%3?'#fff0c4':'#a96e32');
      }
      c.restore();
      ellipse(c,-14,-3,2.2,2.5,'#70472b');
      break;
    }
    case 'salmon':{
      const sal=new Path2D('M -18 -8 Q -13 -16 0 -14 Q 17 -15 20 -5 L 18 10 Q 12 16 -2 14 Q -18 15 -20 5 Z');
      c.fillStyle='#ce8060';c.fill(sal);c.strokeStyle='#80503a';c.stroke(sal);
      c.save();c.clip(sal);
      path(c,'M -20 8 Q 0 12 20 5 L 20 16 L -20 16 Z','#a75e46');
      for(let i=0;i<4;i++){
        const xx=-13+i*9;
        c.beginPath();c.moveTo(xx,-14);c.bezierCurveTo(xx+7,-5,xx+3,5,xx-2,12);
        c.strokeStyle='#f2d2ac';c.lineWidth=2.1;c.stroke();
      }
      path(c,'M -12 -9 Q -2 -12 8 -10',undefined,'rgba(255,240,207,.9)');
      c.restore();
      leafHerb(c,2,-13);
      break;
    }
    case 'milk':
      path(c,'M -7 -20 L 7 -20 L 7 -13 Q 15 -8 14 0 L 14 17 Q 13 22 0 22 Q -13 22 -14 17 L -14 0 Q -15 -8 -7 -13 Z','#f5ead0','#756b50');
      path(c,'M -12 -3 L 12 -3 L 12 17 Q 0 21 -12 17 Z','#fff7e2');
      rect(c,-9,-24,18,6,2,'#8c9e83','#756b50');
      line(c,[-7,-15,7,-15],'#b5a888',1.3);
      rect(c,-12,0,24,13,1,'#d9c49b','#a18a64');
      heart(c,0,6,.43,'#ad7258');
      line(c,[-10,-8,-11,-3],'#ffffff',2);
      line(c,[10,-5,10,17],'rgba(255,255,255,.9)',1.5);
      line(c,[-9,18,9,18],'#c4b69a',1);
      break;
    case 'catnip':
      c.save();c.translate(10,-13);c.rotate(.6);
      path(c,'M 0 0 Q -10 -10 0 -18 Q 10 -9 0 0 Z','#879b5c',INK);
      line(c,[0,0,0,-15],'#d2d3a0',1);c.restore();
      star(c,0,0,22,'#a99bb0',INK);
      c.save();c.setLineDash([2,2]);star(c,0,0,16,'#b9abc0','#eee0c2');c.restore();
      ellipse(c,-5,-1,1.6,2.2,INK);ellipse(c,5,-1,1.6,2.2,INK);
      path(c,'M -4 5 Q 0 9 4 5',undefined,INK);
      break;
  }
  c.restore();
}
function leafHerb(c:Ctx,x:number,y:number):void {
  c.save();c.translate(x,y);c.rotate(.8);
  ellipse(c,0,-3,2.5,5,'#7e8e50',undefined,.3);
  ellipse(c,4,-1,2.5,4,'#9ba568',undefined,1);
  c.restore();
}

export function drawToy(c:Ctx,id:string,x:number,y:number,t=0,active=0,scale=1):void {
  c.save();c.translate(x,y);
  const bounce=active>0?Math.sin(active*Math.PI*3)*active:0;
  softShadow(c,0,2,31,6,.25);
  c.translate(0,-Math.abs(bounce)*15);c.rotate(bounce*.16);c.scale(scale,scale);
  c.lineWidth=1.7;c.lineJoin='round';c.lineCap='round';
  switch(id){
    case 'yarn':{
      path(c,'M 10 -2 Q 38 8 43 -3 Q 46 -12 32 -10',undefined,'#a85f57');
      ellipse(c,0,-21,22,22,'#c98b7d',INK);
      c.save();c.beginPath();c.arc(0,-21,21,0,Math.PI*2);c.clip();
      for(let i=0;i<12;i++){
        c.beginPath();c.moveTo(-24+i*3,-43);
        c.bezierCurveTo(-10+i*4,-30,20-i*2,-12,-15+i*4,2);
        c.strokeStyle=i%2?'rgba(255,231,199,.55)':'rgba(133,76,65,.45)';c.lineWidth=1.2;c.stroke();
      }
      for(let i=0;i<6;i++){
        c.beginPath();c.ellipse(-3+i*2,-21,18,7+i*2,-.7+i*.12,0,Math.PI*1.3);
        c.strokeStyle='rgba(244,207,177,.6)';c.lineWidth=1;c.stroke();
      }
      c.restore();break;
    }
    case 'feather':
      c.rotate(Math.sin(t*3)*.08+bounce*.4);
      line(c,[-18,0,8,-55],INK,5);
      line(c,[-18,0,8,-55],'#c49a61',3);
      for(let i=0;i<5;i++)line(c,[-15+i*3,-6-i*6,-11+i*3,-7-i*6],'#8d6540',1.5);
      path(c,'M 8 -55 Q 24 -68 18 -78',undefined,'#8d6540');
      c.save();c.translate(18,-65);c.rotate(.35);
      path(c,'M 0 20 Q -24 0 -4 -25 Q 24 -12 0 20 Z','#83a69a',INK);
      for(let i=0;i<7;i++){
        const yy=-16+i*5;
        line(c,[-1,yy+4,-9+(i===0?3:0),yy-2],'#d4d6b0',.9);
        line(c,[0,yy+4,8,yy-1],'#5e8378',.9);
      }
      line(c,[0,25,-2,-20],'#f1e1bc',1.5);c.restore();
      ellipse(c,5,-48,7,14,'#c58e7c',INK,-.6);
      line(c,[0,-36,10,-59],'#f1e1bc',1);
      break;
    case 'box':
      path(c,'M -29 -34 L -42 -47 L -13 -49 L 0 -35 L 17 -50 L 42 -43 L 29 -31 Z','#d5ae79',INK);
      path(c,'M -29 -34 L 29 -34 L 27 0 L -27 0 Z','#c49b65',INK);
      path(c,'M -29 -34 L -43 -27 L -29 -17 M 29 -34 L 43 -27 L 29 -17','#ddbb89',INK);
      rect(c,-5,-34,10,33,0,'rgba(237,213,169,.65)');
      for(let i=0;i<12;i++)line(c,[-25+i*4,-3,-23+i*4,-5],'rgba(111,77,43,.35)',.8);
      heart(c,-15,-17,.55,'#8f5e43');
      stitched(c,'M 7 -29 L 23 -29 L 22 -5 L 7 -5');
      line(c,[13,-17,21,-17],'#8f5e43',1.2);
      line(c,[17,-21,17,-12],'#8f5e43',1.2);
      break;
    case 'mouse':
      path(c,'M -20 -8 Q -43 -3 -37 -20',undefined,'#806b61');
      ellipse(c,-3,-30,12,12,'#aaa08e',INK);
      ellipse(c,13,-29,11,11,'#aaa08e',INK);
      ellipse(c,-3,-30,6,6,'#d9ad98');
      ellipse(c,13,-29,5,5,'#d9ad98');
      ellipse(c,0,-15,25,15,'#b7ac96',INK);
      stitched(c,'M -20 -15 Q -8 -27 5 -24','#eee0c1');
      for(let i=0;i<8;i++)line(c,[-17+i*4,-12+(i%3)*3,-14+i*4,-11+(i%3)*3],'rgba(91,73,57,.35)',.8);
      ellipse(c,12,-17,2,2.5,INK);
      ellipse(c,25,-12,4,3.5,'#bd8270',INK);
      line(c,[20,-10,34,-8],'#6e5946',.8);
      line(c,[20,-13,33,-16],'#6e5946',.8);
      break;
    case 'tree':
      wood(c,-32,-10,66,12,'#a58b5d',31,3);
      rect(c,-10,-83,20,75,3,'#d6bd91',INK);
      for(let i=0;i<17;i++)line(c,[-9,-14-i*4,9,-17-i*4],i%2?'#a98c60':'#efdbb2',1.5);
      rect(c,5,-48,34,12,3,'#b98c7c',INK);
      stitched(c,'M 8 -42 L 36 -42');
      rect(c,-34,-91,65,14,5,'#9a8ca5',INK);
      stitched(c,'M -29 -84 Q 0 -80 26 -84');
      line(c,[25,-78,25,-59],'#8d704e',1.2);
      ellipse(c,25,-55,5,6,'#d9bb73',INK);
      break;
  }
  c.restore();
}

export function cloud(c:Ctx,x:number,y:number,s=1):void {cloudArt(c,x,y,s);}
