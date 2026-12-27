import type { Ctx } from './art.ts';

const INK='#765039';
export function seeded(seed=17):()=>number {
  let s=seed>>>0;
  return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
}
function el(c:Ctx,x:number,y:number,rx:number,ry:number,fill:string,stroke?:string,rot=0):void {
  c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),rot,0,Math.PI*2);
  c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.stroke();}
}
function box(c:Ctx,x:number,y:number,w:number,h:number,r:number,fill:string,stroke?:string):void {
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
  if(stroke){c.strokeStyle=stroke;c.stroke();}
}
function pth(c:Ctx,d:string,fill?:string,stroke?:string,width=1.5):void {
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p);}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke(p);}
}
function seg(c:Ctx,x1:number,y1:number,x2:number,y2:number,color:string,width=1):void {
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function sparkle(c:Ctx,x:number,y:number,r:number,color:string):void {
  c.beginPath();
  for(let i=0;i<10;i++){
    const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.43:r;
    c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);
  }
  c.closePath();c.fillStyle=color;c.fill();
}

let paper:HTMLCanvasElement|null=null;
function paperPattern(c:Ctx):CanvasPattern|null {
  if(!paper){
    paper=document.createElement('canvas');paper.width=128;paper.height=128;
    const p=paper.getContext('2d');
    if(!p)return null;
    const data=p.createImageData(128,128),r=seeded(91);
    for(let i=0;i<data.data.length;i+=4){
      const dark=r()>.48;
      data.data[i]=dark?105:255;data.data[i+1]=dark?75:246;data.data[i+2]=dark?48:218;
      data.data[i+3]=Math.floor(r()*34);
    }
    p.putImageData(data,0,0);
  }
  return c.createPattern(paper,'repeat');
}

export function softShadow(c:Ctx,x:number,y:number,rx:number,ry:number,alpha=.22):void {
  c.save();
  for(let i=4;i>=1;i--){
    el(c,x,y+i*.6,rx*(1+i*.09),ry*(1+i*.13),'rgba(83,52,32,'+(alpha/5)+')');
  }
  el(c,x,y,rx*.8,ry*.65,'rgba(83,52,32,'+(alpha*.45)+')');
  c.restore();
}

export function wood(c:Ctx,x:number,y:number,w:number,h:number,base='#c99558',seed=1,radius=3):void {
  c.save();
  box(c,x,y,w,h,radius,base,INK);
  c.beginPath();c.roundRect(x,y,w,h,radius);c.clip();
  const r=seeded(seed*31+7);
  for(let i=0;i<Math.max(5,h*.65);i++){
    const yy=y+r()*h,amp=.5+r()*2.2;
    c.beginPath();c.moveTo(x-2,yy);
    for(let xx=x;xx<=x+w+8;xx+=18){
      c.lineTo(xx,yy+Math.sin(xx*.025+i*1.7)*amp);
    }
    c.strokeStyle=i%3===0?'rgba(255,230,174,.30)':'rgba(112,66,32,.20)';
    c.lineWidth=.6+r()*.9;c.stroke();
  }
  const knots=Math.max(1,Math.floor(w/150));
  for(let k=0;k<knots;k++){
    const kx=x+w*(.2+.6*r()),ky=y+h*(.3+.4*r());
    for(let j=3;j>=1;j--){
      c.beginPath();c.ellipse(kx,ky,3+j*3.5,Math.min(h*.4,1+j*1.5),-.04,0,Math.PI*2);
      c.strokeStyle='rgba(105,61,30,.28)';c.lineWidth=.8;c.stroke();
    }
    el(c,kx,ky,2.5,1.3,'rgba(105,61,30,.45)');
  }
  seg(c,x+2,y+1.5,x+w-2,y+1.5,'rgba(255,237,190,.65)',1.5);
  seg(c,x+2,y+h-1.5,x+w-2,y+h-1.5,'rgba(91,53,29,.35)',2);
  c.restore();
}

export function drawRug(c:Ctx,x:number,y:number,rx:number,ry:number,theme='kitchen'):void {
  c.save();
  softShadow(c,x,y+4,rx,ry,.25);
  const colors=theme==='fort'?['#75658f','#d9c4a4','#a98ca9','#e6d6b5','#817da8']:
    theme==='garden'?['#a66f4e','#e5d3a5','#8fa77c','#d8b77c','#eee0bb']:
    theme==='rainbow'?['#b87970','#e8d3aa','#8eafa0','#d9b96f','#a99bb8']:
    ['#ad6d50','#e8d4a8','#8fa58a','#d9a77e','#efe0ba'];
  el(c,x,y,rx,ry,colors[0],INK);
  for(let ring=0;ring<9;ring++){
    const f=1-ring/9.5;
    const ax=rx*f,ay=ry*f;
    c.beginPath();c.ellipse(x,y,ax,ay,0,0,Math.PI*2);
    c.fillStyle=colors[ring%colors.length];c.fill();
    const count=Math.max(24,Math.floor(ax*.85));
    for(let i=0;i<count;i++){
      const a=i/count*Math.PI*2;
      const px=x+Math.cos(a)*ax,py=y+Math.sin(a)*ay;
      const tx=-Math.sin(a),ty=Math.cos(a);
      c.beginPath();
      c.moveTo(px-tx*2-Math.cos(a)*1.8,py-ty*1.2-Math.sin(a)*1.2);
      c.quadraticCurveTo(px+tx*2,py+ty*1.5,px+tx*3+Math.cos(a)*1.8,py+ty*1.8+Math.sin(a)*1.2);
      c.strokeStyle=i%2?'rgba(255,245,215,.48)':'rgba(103,70,46,.22)';
      c.lineWidth=1.15;c.stroke();
    }
  }
  c.restore();
}

export function fabricPillow(c:Ctx,x:number,y:number,w:number,h:number,color:string,rot=0):void {
  c.save();c.translate(x,y);c.rotate(rot);
  const l=-w/2,r=w/2,t=-h/2,b=h/2;
  c.beginPath();
  c.moveTo(l,t);
  c.bezierCurveTo(l+w*.25,t+h*.12,r-w*.25,t+h*.12,r,t);
  c.bezierCurveTo(r-w*.08,t+h*.3,r-w*.08,b-h*.3,r,b);
  c.bezierCurveTo(r-w*.3,b-h*.12,l+w*.3,b-h*.12,l,b);
  c.bezierCurveTo(l+w*.08,b-h*.3,l+w*.08,t+h*.3,l,t);
  c.closePath();
  c.fillStyle=color;c.fill();c.strokeStyle=INK;c.lineWidth=1.8;c.stroke();
  c.save();c.clip();
  const rnd=seeded(Math.round(w*13+h));
  for(let i=0;i<w*h/22;i++){
    const xx=l+rnd()*w,yy=t+rnd()*h;
    seg(c,xx,yy,xx+2.5,yy+(i%2?.5:-.5),i%2?'rgba(255,245,220,.22)':'rgba(90,60,45,.12)',.7);
  }
  c.fillStyle='rgba(92,57,43,.13)';
  c.beginPath();c.moveTo(l,b-h*.25);c.quadraticCurveTo(0,b-h*.05,r,b-h*.3);c.lineTo(r,b+5);c.lineTo(l,b+5);c.fill();
  for(const side of [-1,1]){
    c.beginPath();c.moveTo(side*w*.47,t+2);c.quadraticCurveTo(side*w*.35,t+h*.2,side*w*.28,t+h*.3);
    c.moveTo(side*w*.47,b-2);c.quadraticCurveTo(side*w*.34,b-h*.2,side*w*.25,b-h*.28);
    c.strokeStyle='rgba(100,65,48,.3)';c.lineWidth=1.2;c.stroke();
  }
  c.restore();
  c.save();c.scale(.86,.72);
  c.beginPath();c.moveTo(l+3,t+2);
  c.quadraticCurveTo(0,t+5,r-3,t+2);c.quadraticCurveTo(r-6,0,r-3,b-2);
  c.quadraticCurveTo(0,b-5,l+3,b-2);c.quadraticCurveTo(l+6,0,l+3,t+2);
  c.strokeStyle='rgba(255,240,211,.85)';c.lineWidth=1.3;c.stroke();
  c.setLineDash([3,3]);c.strokeStyle='rgba(100,65,48,.48)';c.lineWidth=.8;c.stroke();
  c.restore();
  const tufts=w>100?[-w*.22,0,w*.22]:[0];
  for(const tx of tufts){
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2+.4;
      seg(c,tx+Math.cos(a)*2,Math.sin(a)*2,tx+Math.cos(a)*7,Math.sin(a)*5,'rgba(100,65,48,.27)',1);
    }
    el(c,tx,0,2.8,2.8,'#f3e2bf',INK);
    el(c,tx-.7,-.5,.55,.55,INK);el(c,tx+.8,.5,.55,.55,INK);
  }
  c.restore();
}

function leaf(c:Ctx,x:number,y:number,len:number,angle:number,color:string):void {
  c.save();c.translate(x,y);c.rotate(angle);
  c.beginPath();c.moveTo(0,0);
  c.quadraticCurveTo(len*.45,-len*.48,len,0);
  c.quadraticCurveTo(len*.45,len*.4,0,0);
  c.fillStyle=color;c.fill();c.strokeStyle='rgba(76,83,49,.65)';c.lineWidth=.8;c.stroke();
  seg(c,1,0,len*.85,0,'rgba(239,231,174,.55)',.8);
  c.restore();
}
function plant(c:Ctx,x:number,y:number,s=1,flowers=false):void {
  c.save();c.translate(x,y);c.scale(s,s);
  softShadow(c,0,1,18,4,.25);
  for(let i=0;i<7;i++){
    const a=-Math.PI/2+(i-3)*.36;
    const ex=Math.cos(a)*(25+i%3*5),ey=-17+Math.sin(a)*(25+i%3*5);
    seg(c,0,-14,ex,ey,'#657b49',1.5);
    leaf(c,ex*.45,-12+(ey+12)*.45,17,a,['#7e9458','#9ba96a','#607e4c','#a8ad70'][i%4]);
    if(flowers&&i%2===0)blossom(c,ex,ey,4.5,i%4===0?'#d99b87':'#e6c77d');
  }
  pth(c,'M -13 -17 L 13 -17 L 10 0 Q 0 3 -10 0 Z','#bd7950',INK,1.4);
  box(c,-15,-21,30,6,2,'#d09364',INK);
  seg(c,-8,-11,-6,-3,'rgba(255,224,176,.5)',2);
  c.restore();
}
function blossom(c:Ctx,x:number,y:number,r:number,color:string):void {
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5;
    el(c,x+Math.cos(a)*r*.65,y+Math.sin(a)*r*.65,r*.65,r*.48,color,undefined,a);
  }
  el(c,x,y,r*.35,r*.35,'#e9c66d');
}
function jar(c:Ctx,x:number,y:number,color:string,s=1):void {
  c.save();c.translate(x,y);c.scale(s,s);c.lineWidth=1.3;
  softShadow(c,0,0,13,3,.2);
  pth(c,'M -9 -27 Q -14 -23 -13 -5 Q -12 0 0 0 Q 12 0 13 -5 Q 14 -23 9 -27 Z',color,INK,1.3);
  box(c,-11,-32,22,6,2,'#e8d5ad',INK);
  box(c,-8,-19,16,12,2,'#f3e5c5');
  el(c,0,-13,3,3,color);
  seg(c,-10,-23,-10,-5,'rgba(255,250,225,.55)',1.5);
  c.restore();
}
function shelf(c:Ctx,x:number,y:number,w:number,seed=1):void {
  softShadow(c,x+w/2,y+12,w*.52,5,.22);
  for(const bx of [x+12,x+w-12]){
    pth(c,'M '+(bx-4)+' '+(y+5)+' L '+(bx+4)+' '+(y+5)+' L '+(bx+3)+' '+(y+22)+' L '+(bx-4)+' '+(y+13)+' Z','#a87545',INK,1.2);
  }
  wood(c,x,y,w,8,'#c18c50',seed,2);
}
function paintedCloud(c:Ctx,x:number,y:number,s=1):void {
  c.save();c.translate(x,y);c.scale(s,s);
  pth(c,'M -35 6 Q -43 -5 -29 -9 Q -25 -24 -10 -19 Q 0 -34 13 -20 Q 29 -23 31 -10 Q 46 -7 39 6 Q 5 12 -35 6 Z','#fff5da');
  pth(c,'M -29 6 Q 0 9 34 3',undefined,'rgba(190,174,132,.3)',3);
  c.restore();
}
export function cloudArt(c:Ctx,x:number,y:number,s=1):void {paintedCloud(c,x,y,s);}

function bunting(c:Ctx,w:number,y:number,colors:string[]):void {
  c.beginPath();c.moveTo(-10,y);c.quadraticCurveTo(w/2,y+38,w+10,y);
  c.strokeStyle='#8b6544';c.lineWidth=1.5;c.stroke();
  const n=Math.max(7,Math.round(w/43));
  for(let i=0;i<n;i++){
    const f=(i+.5)/n,x=w*f,yy=y+76*f*(1-f);
    c.beginPath();c.moveTo(x-11,yy);c.lineTo(x+11,yy+1);c.lineTo(x+1,yy+24);c.closePath();
    c.fillStyle=colors[i%colors.length];c.fill();c.strokeStyle='rgba(102,70,46,.65)';c.lineWidth=1;c.stroke();
    seg(c,x-6,yy+4,x,yy+17,'rgba(255,244,216,.65)',.8);
    el(c,x+3,yy+7,1.3,1.3,'rgba(255,244,216,.8)');
  }
}

function windowArt(c:Ctx,x:number,y:number,w:number,h:number,night=false):void {
  c.save();
  c.shadowColor='rgba(83,53,30,.28)';c.shadowBlur=9;c.shadowOffsetY=5;
  box(c,x-10,y-10,w+20,h+20,5,'#b9844c',INK);
  c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetY=0;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  c.fillStyle=night?'#46516f':'#b9d4c5';c.fillRect(x,y,w,h);
  const r=seeded(12);
  for(let i=0;i<65;i++){
    const xx=x+r()*w,yy=y+r()*h;
    seg(c,xx,yy,xx+8+r()*22,yy-1,night?'rgba(180,177,194,.12)':'rgba(255,247,215,.25)',2+r()*4);
  }
  if(night){
    el(c,x+w*.72,y+h*.27,19,19,'#f1dfaa');
    el(c,x+w*.72+8,y+h*.27-5,17,17,'#46516f');
    for(let i=0;i<15;i++)sparkle(c,x+r()*w,y+r()*h,1+r()*2,'#f3e5bb');
  }else{
    el(c,x+w*.75,y+h*.25,22,22,'#f7e6ad');
    paintedCloud(c,x+w*.3,y+h*.35,.65);
    el(c,x+w*.2,y+h*.95,w*.65,h*.3,'#a8b77e');
    el(c,x+w*.85,y+h,w*.6,h*.35,'#8fa471');
    for(let i=0;i<35;i++){
      const side=i%2?0:1;
      const xx=x+(side?w-r()*w*.25:r()*w*.3);
      const yy=y+h*(.35+r()*.65);
      leaf(c,xx,yy,9+r()*10,r()*6,['#7f965e','#9eab69','#b4b879','#6f8957'][i%4]);
    }
  }
  c.restore();
  c.lineWidth=1.5;
  wood(c,x-10,y-10,10,h+20,'#c99758',3,1);
  wood(c,x+w,y-10,10,h+20,'#c99758',4,1);
  wood(c,x-10,y-10,w+20,10,'#d1a164',5,1);
  wood(c,x+w/2-3,y,6,h,'#e6d1a4',6,1);
  wood(c,x,y+h*.48,w,6,'#e6d1a4',7,1);
  wood(c,x-18,y+h,w+36,11,'#d5a66b',8,2);
  c.restore();
}

function curtains(c:Ctx,x:number,y:number,w:number,h:number,color:string):void {
  for(const side of [-1,1]){
    c.save();c.translate(side<0?x:x+w,y);c.scale(side<0?1:-1,1);
    c.beginPath();c.moveTo(-18,-8);c.lineTo(30,-8);
    c.bezierCurveTo(25,h*.28,12,h*.48,1,h*.57);
    c.bezierCurveTo(9,h*.76,15,h*.91,12,h+5);
    c.lineTo(-20,h+5);c.closePath();
    c.fillStyle=color;c.fill();c.strokeStyle=INK;c.lineWidth=1.4;c.stroke();
    c.save();c.clip();
    for(let i=0;i<5;i++){
      c.beginPath();c.moveTo(-15+i*10,-8);
      c.quadraticCurveTo(-10+i*5,h*.4,-4+i*2,h*.57);
      c.quadraticCurveTo(-12+i*6,h*.8,-16+i*7,h+5);
      c.strokeStyle=i%2?'rgba(255,240,210,.4)':'rgba(100,55,40,.2)';c.lineWidth=3;c.stroke();
    }
    for(let yy=0;yy<h;yy+=12)for(let xx=-16;xx<30;xx+=12){
      el(c,xx+(yy%24?4:0),yy,1.2,1.2,'rgba(255,241,211,.65)');
    }
    c.restore();
    seg(c,-18,h*.57,3,h*.57,'#e8d3a5',4);
    c.restore();
  }
  wood(c,x-25,y-12,w+50,5,'#9e6b40',9,2);
}

function lantern(c:Ctx,x:number,y:number,s=1):void {
  c.save();c.translate(x,y);c.scale(s,s);
  for(let i=5;i>0;i--)el(c,0,0,10+i*7,10+i*7,'rgba(255,220,139,.045)');
  pth(c,'M -7 -15 Q 0 -27 7 -15',undefined,INK,2);
  pth(c,'M -10 -12 L 10 -12 L 13 12 L -13 12 Z','#f2d58e',INK,1.5);
  el(c,0,2,4,7,'#fff4c9');
  seg(c,0,-12,0,12,'#a87843',1);
  box(c,-13,-15,26,5,1,'#8c6340',INK);
  box(c,-15,11,30,5,1,'#8c6340',INK);
  c.restore();
}

function books(c:Ctx,x:number,y:number,count=5):void {
  const colors=['#a96e56','#7e9270','#c4a15d','#8c7d9b','#b98570','#6f8d8a'];
  let xx=x;
  for(let i=0;i<count;i++){
    const w=8+(i*3)%6,h=25+(i*7)%15;
    box(c,xx,y-h,w,h,1,colors[i%colors.length],INK);
    seg(c,xx+2,y-h+5,xx+w-2,y-h+5,'#f0dfb8',1);
    seg(c,xx+2,y-5,xx+w-2,y-5,'#f0dfb8',1);
    xx+=w+2;
  }
}

type Ext={l:number;t:number;r:number;b:number};
const cache=new Map<string,HTMLCanvasElement>();

function paintBackground(c:Ctx,theme:string,w:number,h:number,ext:Ext):void {
  const L=-ext.l,T=-ext.t,R=w+ext.r,B=h+ext.b;
  const floor=h*.76;
  const r=seeded(44);
  c.lineCap='round';c.lineJoin='round';c.lineWidth=1.4;
  const walls:Record<string,string>={kitchen:'#eee0bd',rainbow:'#ead8bd',fort:'#77718f',garden:'#bdd0b5'};
  c.fillStyle=walls[theme]??walls.kitchen;c.fillRect(L,T,R-L,B-T);

  // Broad, irregular watercolor washes.
  for(let i=0;i<180;i++){
    const x=L+r()*(R-L),y=T+r()*(floor-T);
    el(c,x,y,8+r()*40,4+r()*18,i%2?'rgba(255,246,218,.10)':'rgba(125,91,57,.045)',undefined,r()*.5);
  }

  const winW=Math.min(166,w*.43),winH=Math.min(158,h*.34);
  const wx=w/2-winW/2,wy=h<400?43:65;

  if(theme==='kitchen'){
    // Cream ceramic backsplash with hand-painted botanical accent tiles.
    const top=Math.max(T,floor-Math.max(180,h*.48));
    c.fillStyle='#e5d2aa';c.fillRect(L,top,R-L,floor-top);
    let row=0;
    for(let y=top;y<floor;y+=30,row++){
      for(let x=Math.floor(L/42)*42-(row%2)*21;x<R;x+=42){
        const v=r();
        box(c,x+1,y+1,40,28,3,v>.66?'#f5e9ca':v>.33?'#f0e3c1':'#f7edcf','rgba(164,132,91,.28)');
        seg(c,x+4,y+3,x+36,y+3,'rgba(255,250,230,.8)',1);
        seg(c,x+4,y+27,x+37,y+27,'rgba(157,122,80,.2)',1);
        if((row+Math.round(x/42))%5===0){
          leaf(c,x+20,y+20,9,-2.2,'rgba(125,143,99,.55)');
          leaf(c,x+20,y+20,9,-.9,'rgba(125,143,99,.55)');
          blossom(c,x+20,y+12,3,'rgba(181,126,91,.55)');
        }
      }
    }
    // Upper wallpaper sprigs.
    for(let y=T+12;y<top-8;y+=35)for(let x=L+10;x<R;x+=36){
      const xx=x+(Math.round(y/35)%2)*15;
      leaf(c,xx,y,6,-1,'rgba(160,132,87,.25)');
      leaf(c,xx,y,6,-2.2,'rgba(160,132,87,.25)');
    }
    windowArt(c,wx,wy,winW,winH);
    curtains(c,wx-5,wy-3,winW+10,winH+10,'#bd8065');
    jar(c,wx+winW*.2,wy+winH, '#a9b49a',.55);
    plant(c,wx+winW*.78,wy+winH,.48,true);

    const sy=h*.49;
    shelf(c,10,sy,91,2);shelf(c,w-102,sy,92,3);
    jar(c,27,sy,'#c58d70');jar(c,53,sy,'#8fa18a',1.15);jar(c,80,sy,'#c5a65f',.8);
    plant(c,w-28,sy,.85);
    // Copper kettle.
    c.save();c.translate(w-72,sy);
    c.beginPath();c.arc(0,-17,12,Math.PI,0);c.strokeStyle=INK;c.lineWidth=2;c.stroke();
    pth(c,'M -14 -4 Q -17 -22 0 -23 Q 16 -22 14 -3 Q 0 3 -14 -4 Z','#b77c50',INK,1.4);
    pth(c,'M 12 -8 L 23 -17 L 20 -5 L 13 0 Z','#b77c50',INK,1.2);
    seg(c,-8,-17,-9,-5,'rgba(255,225,174,.6)',2);
    c.restore();

    // Hanging wooden spoons and a checkered tea towel.
    const railY=h*.64;
    wood(c,12,railY,78,5,'#a97849',11,1);
    for(let i=0;i<3;i++){
      const x=25+i*23;
      seg(c,x,railY,x,railY+25,'#a87545',3);
      el(c,x,railY+29,5,7,'#c49a61',INK);
    }
    const tx=w-65;
    seg(c,tx-8,railY,tx+40,railY,'#8e623e',4);
    box(c,tx,railY,32,43,1,'#f1e3bf',INK);
    for(let i=0;i<4;i++){
      c.fillStyle='rgba(151,91,65,.28)';c.fillRect(tx+3+i*7,railY+1,3,41);
      c.fillRect(tx+1,railY+4+i*10,30,3);
    }
    bunting(c,w,15,['#b97d61','#c7aa68','#8c9e76','#b49a9c','#d2b58a']);
  }else if(theme==='rainbow'){
    // Warm striped wallpaper and a hand-painted rainbow mural.
    for(let x=Math.floor(L/24)*24;x<R;x+=24){
      c.fillStyle='rgba(255,244,215,.28)';c.fillRect(x,T,11,floor-T);
      for(let y=T+15;y<floor;y+=32)blossom(c,x+17,y,2.2,'rgba(166,117,91,.3)');
    }
    const cy=Math.min(floor-35,h*.52),radius=Math.min(w*.43,h*.4);
    const rainbow=['#c98770','#d7a66c','#dfc785','#9eaf80','#83a7a0','#a294ae'];
    rainbow.forEach((col,i)=>{
      c.beginPath();c.arc(w/2,cy,radius-i*12,Math.PI,Math.PI*2);
      c.strokeStyle=col;c.lineWidth=12;c.stroke();
      c.beginPath();c.arc(w/2,cy,radius-i*12+2,Math.PI*1.05,Math.PI*1.95);
      c.strokeStyle='rgba(255,242,211,.22)';c.lineWidth=2;c.stroke();
    });
    paintedCloud(c,w/2-radius+30,cy+3,1.05);
    paintedCloud(c,w/2+radius-30,cy+3,1.05);

    // Wainscoting.
    const wy2=floor-70;
    c.fillStyle='#b5b99a';c.fillRect(L,wy2,R-L,70);
    for(let x=Math.floor(L/35)*35;x<R;x+=35){
      box(c,x+3,wy2+8,29,57,2,'#bdc0a1','rgba(91,91,61,.35)');
      seg(c,x+7,wy2+12,x+7,wy2+60,'rgba(255,244,211,.3)',1);
    }
    wood(c,L,wy2-4,R-L,8,'#c69b65',12,1);

    // Toy shelves and framed pictures.
    shelf(c,12,h*.29,100,4);
    books(c,20,h*.29,5);
    // Wooden stacking toy.
    c.save();c.translate(96,h*.29);
    seg(c,0,0,0,-34,'#91643e',3);
    ['#a96f57','#c5a45f','#829c7c'].forEach((col,i)=>el(c,0,-6-i*9,13-i*3,5,col,INK));
    c.restore();
    shelf(c,w-108,h*.34,96,5);
    plant(c,w-30,h*.34,.8,true);
    // Stuffed bear on shelf.
    c.save();c.translate(w-78,h*.34);
    el(c,-10,-30,6,6,'#b58b60',INK);el(c,10,-30,6,6,'#b58b60',INK);
    el(c,0,-12,12,13,'#b58b60',INK);el(c,0,-28,13,11,'#c49b6d',INK);
    el(c,0,-25,5,4,'#ecd6ad');el(c,-4,-30,1.2,1.2,INK);el(c,4,-30,1.2,1.2,INK);
    c.restore();

    // Alphabet-free painted blocks.
    const blocks=[[28,floor-2,28,'#b77e62'],[58,floor-2,24,'#839d8d'],[42,floor-31,25,'#c7a85f']] as const;
    for(const [x,y,s,col] of blocks){
      softShadow(c,x,y,s*.65,4,.2);
      box(c,x-s/2,y-s,s,s,2,col,INK);
      sparkle(c,x,y-s/2,s*.25,'#f1dfb6');
    }
    plant(c,w-30,floor,1.25,true);
    bunting(c,w,14,rainbow);
  }else if(theme==='fort'){
    windowArt(c,wx+15,wy+8,winW-30,winH,true);
    // Quilted tent canopy.
    const left=Math.min(0,L),right=Math.max(w,R);
    for(const side of [-1,1]){
      c.save();
      const edge=side<0?left:right;
      c.beginPath();c.moveTo(edge,T-10);
      c.lineTo(w/2,T+8);
      c.quadraticCurveTo(w/2+side*w*.18,h*.25,w/2+side*w*.32,floor);
      c.lineTo(edge,floor);c.closePath();
      c.fillStyle=side<0?'#b98c83':'#8e9d91';c.fill();
      c.save();c.clip();
      const patch=38;
      for(let y=T-20,row=0;y<floor;y+=patch,row++){
        for(let x=left-10,col=0;x<right+10;x+=patch,col++){
          const colors=side<0?['#b98c83','#c69b88','#ad807b','#c9a58d']:['#8e9d91','#9ba795','#82958f','#a5a88f'];
          c.fillStyle=colors[(row+col*3)%4];c.fillRect(x,y,patch,patch);
          c.strokeStyle='rgba(255,237,202,.4)';c.lineWidth=1;c.setLineDash([3,3]);
          c.strokeRect(x+3,y+3,patch-6,patch-6);c.setLineDash([]);
          if((row+col)%3===0)sparkle(c,x+patch/2,y+patch/2,4,'rgba(255,239,201,.55)');
          else el(c,x+patch/2,y+patch/2,2,2,'rgba(91,65,65,.18)');
        }
      }
      for(let i=0;i<5;i++){
        c.beginPath();c.moveTo(w/2,T+8);
        c.quadraticCurveTo(w/2+side*(40+i*25),h*.3,edge+(w/2-edge)*(i/7),floor);
        c.strokeStyle='rgba(65,48,65,.13)';c.lineWidth=9;c.stroke();
      }
      c.restore();
      c.strokeStyle='#665044';c.lineWidth=2;c.stroke();
      c.restore();
    }
    // Wooden tent poles.
    seg(c,w/2,T+4,8,floor,'#8b6343',7);
    seg(c,w/2,T+4,w-8,floor,'#8b6343',7);
    seg(c,w/2,T+4,8,floor-2,'rgba(225,185,128,.5)',2);
    el(c,w/2,T+12,6,6,'#e1c695',INK);

    c.beginPath();c.moveTo(L,45);c.quadraticCurveTo(w/2,105,R,45);
    c.strokeStyle='#e4cda0';c.lineWidth=1.5;c.stroke();
    for(let i=0;i<9;i++){
      const f=(i+.5)/9,x=L+(R-L)*f,y=45+120*f*(1-f);
      seg(c,x,y,x,y+12,'#e4cda0',1);
      sparkle(c,x,y+17,6,'#f3dfa5');
    }
    lantern(c,w*.18,h*.43,.85);
    lantern(c,w*.82,h*.43,.85);
    seg(c,w*.18,h*.43-35,w*.18,h*.43-20,'#e4cda0',1);
    seg(c,w*.82,h*.43-35,w*.82,h*.43-20,'#e4cda0',1);
    softShadow(c,w/2,floor+3,w*.48,9,.3);
    fabricPillow(c,48,floor-15,83,43,'#c4a17e',-.12);
    fabricPillow(c,w-48,floor-15,85,43,'#a99bb5',.1);
    fabricPillow(c,112,floor-5,65,30,'#c8b58e',.08);
    fabricPillow(c,w-112,floor-5,65,30,'#b98b83',-.06);
  }else{
    // Painted garden sky, distant trees, and a flower-covered pergola.
    for(let i=0;i<40;i++){
      seg(c,L+r()*(R-L),T+r()*h*.4,L+r()*(R-L),T+r()*h*.4,'rgba(255,246,215,.06)',8);
    }
    el(c,w*.76,h*.16,35,35,'rgba(255,240,190,.35)');
    el(c,w*.76,h*.16,25,25,'#f5e3ae');
    paintedCloud(c,w*.22,h*.13,1.1);paintedCloud(c,w*.6,h*.28,.7);
    for(let layer=0;layer<2;layer++){
      for(let i=-1;i<9;i++){
        const x=L+(i/7)*(R-L),y=floor-100-layer*-35;
        el(c,x,y,65+r()*35,80+r()*45,layer?'#91a574':'#a8b78b');
      }
    }
    // Distant cottage.
    c.save();c.translate(w*.52,floor-95);
    box(c,-32,-30,64,48,2,'#e6d3a8',INK);
    pth(c,'M -40 -28 L 0 -60 L 40 -28 Z','#ad7959',INK,1.5);
    box(c,-7,-8,15,26,2,'#8e7955',INK);
    box(c,-25,-20,12,13,1,'#8fa49a',INK);box(c,14,-20,12,13,1,'#8fa49a',INK);
    c.restore();

    // Weathered picket fence.
    for(let x=Math.floor(L/25)*25;x<R;x+=25){
      pth(c,'M '+x+' '+floor+' L '+x+' '+(floor-88)+' L '+(x+8)+' '+(floor-99)+' L '+(x+16)+' '+(floor-88)+' L '+(x+16)+' '+floor+' Z','#e8dbb7','#9b8059',1.1);
      seg(c,x+5,floor-84,x+5,floor-8,'rgba(139,111,73,.22)',1);
    }
    wood(c,L,floor-70,R-L,7,'#d8c49b',14,1);
    wood(c,L,floor-30,R-L,7,'#d8c49b',15,1);

    // Pergola posts.
    for(const x of [15,w-15]){
      box(c,x-6,T,12,floor-T,2,'#a97c4e',INK);
      seg(c,x-2,T,x-2,floor,'rgba(240,208,153,.5)',2);
    }
    wood(c,L,12,R-L,13,'#b78a53',16,2);
    for(let i=0;i<110;i++){
      const side=i%2;
      const along=r();
      let x:number,y:number;
      if(i<45){x=L+along*(R-L);y=12+Math.sin(along*Math.PI)*18+(r()-.5)*25;}
      else{x=(side?w-15:15)+(r()-.5)*35;y=20+along*(floor-35);}
      leaf(c,x,y,10+r()*10,r()*6.28,['#6f8952','#849a5c','#9eaa68','#5f794b'][i%4]);
      if(i%4===0)blossom(c,x+3,y+2,4+r()*2,i%3?'#dca08b':'#efd8ad');
    }
    // Flower beds.
    for(let i=0;i<32;i++){
      const x=L+r()*(R-L),y=floor-r()*12;
      seg(c,x,y,x,y-15-r()*15,'#627d45',1.5);
      leaf(c,x,y-5,12,-.7,'#789052');
      blossom(c,x,y-20,4+r()*3,['#d9a07e','#e8d4a0','#c58c91','#f0e2bd','#a99bb0'][i%5]);
    }
    plant(c,35,floor+2,1.1,true);plant(c,w-35,floor+2,1.1,true);
  }

  // Floor.
  if(theme==='garden'){
    c.fillStyle='#9eaa70';c.fillRect(L,floor,R-L,B-floor);
    for(let i=0;i<350;i++){
      const x=L+r()*(R-L),y=floor+r()*(B-floor);
      seg(c,x,y,x+2,y-4,i%2?'rgba(77,99,51,.3)':'rgba(225,220,157,.4)',1);
    }
    let row=0;
    for(let y=floor+8;y<B;y+=32,row++){
      for(let x=Math.floor(L/65)*65-(row%2)*30;x<R;x+=65){
        c.beginPath();
        c.moveTo(x+5,y+3);c.lineTo(x+53,y);c.lineTo(x+61,y+22);
        c.lineTo(x+48,y+28);c.lineTo(x+3,y+25);c.closePath();
        c.fillStyle=['#cdbb93','#d8c6a0','#c5b28c'][(row+Math.abs(Math.round(x/65)))%3];
        c.fill();c.strokeStyle='rgba(111,96,65,.4)';c.lineWidth=1;c.stroke();
        seg(c,x+9,y+6,x+45,y+4,'rgba(255,241,207,.45)',1.2);
      }
    }
    wood(c,L,floor-5,R-L,9,'#a98250',19,1);
  }else{
    const ph=h<400?25:32;
    let row=0;
    for(let y=floor;y<B;y+=ph,row++){
      const len=125+row*12;
      for(let x=Math.floor(L/len)*len-(row%3)*43;x<R;x+=len){
        const colors=['#c99b60','#d1a46a','#c49157','#d5aa70','#cb9e64'];
        c.lineWidth=1;
        wood(c,x,y,len,ph,colors[Math.floor(r()*colors.length)],row*17+Math.round(x)+100,0);
        el(c,x+6,y+6,1.2,1.2,'rgba(91,58,33,.6)');
        el(c,x+6,y+ph-6,1.2,1.2,'rgba(91,58,33,.6)');
      }
    }
    c.fillStyle='rgba(91,57,34,.18)';c.fillRect(L,floor,R-L,7);
    wood(c,L,floor-7,R-L,10,'#e5cfa3',21,1);
    if(h>=400)drawRug(c,w/2,floor+(h-floor)*.57,Math.min(w*.43,175),Math.min(42,(h-floor)*.3),theme);
  }

  // Sunlight streaming diagonally through the room.
  c.save();
  c.beginPath();
  c.moveTo(wx,wy);c.lineTo(wx+winW,wy);
  c.lineTo(wx+winW+150,B);c.lineTo(wx-35,B);c.closePath();
  c.fillStyle=theme==='fort'?'rgba(255,224,157,.07)':'rgba(255,239,181,.15)';c.fill();
  c.beginPath();
  c.moveTo(wx+12,wy+8);c.lineTo(wx+winW*.45,wy+8);
  c.lineTo(wx+winW*.45+65,B);c.lineTo(wx-10,B);c.closePath();
  c.fillStyle='rgba(255,246,207,.10)';c.fill();
  c.restore();

  const pat=paperPattern(c);
  if(pat){c.fillStyle=pat;c.fillRect(L,T,R-L,B-T);}
}

export function drawBackground(c:Ctx,theme:string,w:number,h:number,t:number,ext:Ext={l:0,t:0,r:0,b:0}):void {
  const m=c.getTransform();
  const scale=Math.min(2,Math.max(.25,Math.abs(m.a)));
  const L=-ext.l,T=-ext.t,W=w+ext.l+ext.r,H=h+ext.t+ext.b;
  const key=[theme,w,h,L.toFixed(1),T.toFixed(1),W.toFixed(1),H.toFixed(1),scale.toFixed(2)].join(':');
  let cached=cache.get(key);
  if(!cached){
    cached=document.createElement('canvas');
    cached.width=Math.max(1,Math.ceil(W*scale));
    cached.height=Math.max(1,Math.ceil(H*scale));
    const b=cached.getContext('2d');
    if(b){
      b.setTransform(scale,0,0,scale,-L*scale,-T*scale);
      paintBackground(b,theme,w,h,ext);
      if(cache.size>=8){const first=cache.keys().next().value;if(first!==undefined)cache.delete(first);}
      cache.set(key,cached);
    }
  }
  c.save();
  c.drawImage(cached,L,T,W,H);
  for(let i=0;i<22;i++){
    const x=(i*71.3+Math.sin(t*.35+i)*13+w)%w;
    const y=((i*43.7-t*(3+i%4))%(h+20)+h+20)%(h+20)-10;
    const a=.25+.3*(.5+.5*Math.sin(t*1.3+i*2));
    el(c,x,y,.8+(i%3)*.45,.8+(i%3)*.45,'rgba(255,248,216,'+a+')');
  }
  c.restore();
}
