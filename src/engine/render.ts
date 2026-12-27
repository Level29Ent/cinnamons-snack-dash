import { Game, WIDTH, HEIGHT, type Platform, type Particle } from './game.ts';
import { drawBackground, drawCat, drawTreat, drawToy, ellipse, rect, star, heart, cloud, type Ctx } from './art.ts';
import type { SaveData } from '../closet.ts';
import { wood, fabricPillow, drawRug, softShadow } from './environment.ts';

export function viewTransform(cw:number,ch:number,width:number,height:number) {
  const scale=Math.min(cw/width,ch/height);
  return {scale,ox:(cw-width*scale)/2,oy:(ch-height*scale)/2};
}

export function canvasPoint(canvas:HTMLCanvasElement,clientX:number,clientY:number,width:number,height:number) {
  const r=canvas.getBoundingClientRect();
  const v=viewTransform(r.width,r.height,width,height);
  return {x:(clientX-r.left-v.ox)/v.scale,y:(clientY-r.top-v.oy)/v.scale};
}

export function fitCanvas(canvas: HTMLCanvasElement, width: number, height: number): Ctx | null {
  const bounds=canvas.getBoundingClientRect();
  const dpr=Math.min(window.devicePixelRatio || 1, 2.5);
  const pw=Math.max(1,Math.round((bounds.width || width)*dpr));
  const ph=Math.max(1,Math.round((bounds.height || height)*dpr));
  if(canvas.width!==pw || canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
  const c=canvas.getContext('2d');
  if(!c)return null;
  const v=viewTransform(pw,ph,width,height);
  c.setTransform(v.scale,0,0,v.scale,v.ox,v.oy);
  return c;
}

function sceneBackground(c:Ctx,theme:string,w:number,h:number,t:number):void {
  const m=c.getTransform();
  const l=Math.max(0,m.e/m.a), top=Math.max(0,m.f/m.d);
  drawBackground(c,theme,w,h,t,{l,t:top,r:l,b:top});
}

function drawPlatform(c:Ctx,p:Platform,theme:string):void {
  c.save();
  c.translate(p.x+p.w/2,p.y);
  const wobble=Math.sin(p.wobble*Math.PI*2)*p.wobble;
  c.lineWidth=1.7;c.lineJoin='round';
  const w=p.w,ink='#684832';
  softShadow(c,0,43,w*.48,6,.22);
  if(p.kind==='counter'){
    const cabinet=theme==='fort'?'#8e819f':theme==='rainbow'?'#b98570':theme==='garden'?'#8d9c65':'#829b80';
    rect(c,-w/2+7,8,w-14,35,3,cabinet,ink);
    const doors=w>200?4:2;
    const dw=(w-26)/doors;
    for(let i=0;i<doors;i++){
      const x=-w/2+13+i*dw;
      rect(c,x+2,14,dw-4,24,2,'rgba(255,240,205,.08)','rgba(83,62,40,.65)');
      rect(c,x+5,17,dw-10,18,1,'rgba(0,0,0,0)','rgba(255,237,201,.3)');
      for(let j=0;j<4;j++){
        c.beginPath();c.moveTo(x+7,19+j*5);
        c.lineTo(x+dw-7,18+j*5);
        c.strokeStyle='rgba(70,55,35,.12)';c.lineWidth=.8;c.stroke();
      }
      ellipse(c,x+dw/2,25,2.7,2.7,'#dfc38b',ink);
    }
    wood(c,-w/2,-2,w,13,'#d2a266',p.id+3,3);
  }else if(p.kind==='pillow'){
    c.scale(1+wobble*.06,1-wobble*.22);
    fabricPillow(c,0,12,w,32,p.id===5?'#aaa0b8':'#cf9c8b');
  }else{
    const yy=wobble*5;
    for(const side of [-1,1]){
      c.beginPath();c.moveTo(side*(w/2-18),10);
      c.lineTo(side*(w/2-10),34);
      c.strokeStyle=ink;c.lineWidth=8;c.lineCap='round';c.stroke();
      c.strokeStyle='#b88a53';c.lineWidth=5;c.stroke();
    }
    wood(c,-w/2+15,25,w-30,6,'#a97846',17,2);
    ellipse(c,0,8+yy,w/2,12,'#a87845',ink);
    ellipse(c,0,4+yy,w/2,12,'#d0a166',ink);
    c.save();
    c.beginPath();c.ellipse(0,4+yy,w/2-12,8,0,0,Math.PI*2);
    c.fillStyle='#e6d4ac';c.fill();c.clip();
    for(let x=-w/2;x<w/2;x+=4){
      c.beginPath();c.moveTo(x,-6+yy);c.lineTo(x,15+yy);
      c.strokeStyle='rgba(121,91,57,.28)';c.lineWidth=1;c.stroke();
    }
    for(let y=-5;y<15;y+=3){
      c.beginPath();c.moveTo(-w/2,y+yy);c.lineTo(w/2,y+yy);
      c.strokeStyle='rgba(255,244,213,.6)';c.lineWidth=1;c.stroke();
    }
    c.restore();
    for(let i=0;i<24;i++){
      const a=i/24*Math.PI*2;
      c.beginPath();
      c.moveTo(Math.cos(a)*(w/2-11),4+yy+Math.sin(a)*7);
      c.lineTo(Math.cos(a+.08)*(w/2-3),4+yy+Math.sin(a+.08)*10);
      c.strokeStyle=i%2?'#795638':'#f0dcb2';c.lineWidth=1.5;c.stroke();
    }
    star(c,0,4+yy,4.5,'#b67d60');
  }
  c.restore();
}

export function drawParticles(c:Ctx,particles:Particle[]):void {
  for(const p of particles){
    c.save();
    c.globalAlpha=Math.max(0,Math.min(1,p.life/p.maxLife*1.5));
    c.translate(p.x,p.y);c.rotate(p.rotation);
    if(p.kind==='heart')heart(c,0,0,p.size/8,p.color);
    else if(p.kind==='ring'){
      c.beginPath();c.arc(0,0,p.size+(1-p.life/p.maxLife)*25,0,Math.PI*2);
      c.strokeStyle=p.color;c.lineWidth=3;c.stroke();
    }else if(p.kind==='spark')star(c,0,0,p.size,p.color);
    else{c.fillStyle=p.color;c.fillRect(-p.size/2,-p.size/2,p.size,p.size*1.6);}
    c.restore();
  }
}

export function renderGame(canvas:HTMLCanvasElement,g:Game,save:SaveData):void {
  const c=fitCanvas(canvas,WIDTH,HEIGHT);
  if(!c)return;
  sceneBackground(c,save.theme,WIDTH,HEIGHT,g.elapsed);
  for(const p of g.platforms)drawPlatform(c,p,save.theme);
  for(const item of g.collectibles){
    if(item.respawn<=0)drawTreat(c,item.kind,item.x,item.y,g.elapsed+item.phase);
  }
  const cat=g.cat;
  // Soft shadow on the nearest platform below Cinnamon.
  const below=g.platforms.filter(p=>p.y>=cat.y-2 && cat.x>=p.x-10 && cat.x<=p.x+p.w+10).sort((a,b)=>a.y-b.y)[0];
  if(below){
    const alpha=Math.max(.04,.18-(below.y-cat.y)/1000);
    ellipse(c,cat.x,below.y,26,5,`rgba(100,65,45,${alpha})`);
  }
  if(g.rescueTime>0)cloud(c,cat.x,HEIGHT-20,1.5);
  if(Math.abs(cat.targetX-cat.x)>12){
    c.save();c.globalAlpha=.45;
    ellipse(c,cat.targetX,HEIGHT-15,12,4,'#ffffff');
    c.restore();
  }
  drawCat(c,cat.x,cat.y,{
    hat:save.hat,outfit:save.outfit,time:g.elapsed,squash:cat.squash,
    airborne:true,facing:cat.facing,scale:.88,rising:cat.vy<0,happy:cat.rainbow>.8,
  });
  drawParticles(c,g.particles);
  c.save();
  c.font='900 18px ui-rounded, "SF Pro Rounded", Nunito, "Varela Round", system-ui, sans-serif';
  c.textAlign='center';c.lineJoin='round';
  for(const t of g.texts){
    c.globalAlpha=Math.min(1,t.life*2);
    const x=Math.max(48,Math.min(WIDTH-48,t.x));
    c.strokeStyle='#fffdf5';c.lineWidth=5;c.strokeText(t.text,x,t.y);
    c.fillStyle=t.color;c.fillText(t.text,x,t.y);
  }
  c.restore();
}

export const ROOM_W=400;
export const ROOM_H=300;
export const TOY_POSITIONS:Record<string,{x:number;y:number}>={
  tree:{x:65,y:236},
  yarn:{x:112,y:278},
  feather:{x:302,y:270},
  box:{x:347,y:226},
  mouse:{x:235,y:286},
};

export class RoomScene {
  time=0;
  joy=0;
  activeToy:string|null=null;
  toyTime=0;
  particles:Particle[]=[];

  interact(toy:string|null=null):void {
    this.joy=1.2;
    if(this.particles.length>16)this.particles.splice(0,this.particles.length-12);
    this.activeToy=toy;
    this.toyTime=toy?1:0;
    const pos=toy?TOY_POSITIONS[toy]:{x:200,y:180};
    for(let i=0;i<4;i++){
      this.particles.push({
        x:pos.x+(Math.random()-.5)*65,y:pos.y-(toy?45:65),
        vx:(Math.random()-.5)*65,vy:-45-Math.random()*65,
        life:1+Math.random()*.5,maxLife:1.5,size:7+Math.random()*5,
        color:i%3===0?'#ffbe62':'#ff83a8',kind:'heart',rotation:0,
      });
    }
  }

  hit(x:number,y:number,save:SaveData):{kind:'cat'|'toy';id:string}|null {
    for(const id of [...save.toys].reverse()){
      const p=TOY_POSITIONS[id];
      if(!p)continue;
      const height=id==='tree'||id==='feather'?100:58;
      if(Math.abs(x-p.x)<36 && y>p.y-height && y<p.y+15)return {kind:'toy',id};
    }
    if(Math.abs(x-200)<65 && y>95 && y<265)return {kind:'cat',id:'cat'};
    return null;
  }

  update(dt:number):void {
    this.time+=dt;
    this.joy=Math.max(0,this.joy-dt);
    this.toyTime=Math.max(0,this.toyTime-dt);
    for(const p of this.particles){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;}
    this.particles=this.particles.filter(p=>p.life>0);
  }

  render(canvas:HTMLCanvasElement,save:SaveData):void {
    const c=fitCanvas(canvas,ROOM_W,ROOM_H);
    if(!c)return;
    sceneBackground(c,save.theme,ROOM_W,ROOM_H,this.time);
    drawRug(c,200,259,145,30,save.theme);
    for(const id of ['tree','box'])if(save.toys.includes(id)){
      const p=TOY_POSITIONS[id];
      drawToy(c,id,p.x,p.y,this.time,this.activeToy===id?this.toyTime:0);
    }
    const hop=this.joy>0?Math.abs(Math.sin((1.2-this.joy)*Math.PI/ .6))*19:0;
    softShadow(c,200,253,43,8,.25);
    drawCat(c,200,252-hop,{
      hat:save.hat,outfit:save.outfit,time:this.time,
      happy:this.joy>0,airborne:hop>3,scale:1.35,
      squash:this.joy>0?Math.sin(this.joy*12)*.06:Math.sin(this.time*3)*.012,
    });
    for(const id of ['yarn','feather','mouse'])if(save.toys.includes(id)){
      const p=TOY_POSITIONS[id];
      drawToy(c,id,p.x,p.y,this.time,this.activeToy===id?this.toyTime:0,.85);
    }
    drawParticles(c,this.particles);
  }
}

export function drawItem(canvas:HTMLCanvasElement,id:string,category:string):void {
  const c=canvas.getContext('2d');
  if(!c)return;
  c.clearRect(0,0,canvas.width,canvas.height);
  c.save();
  const scale=canvas.width/100;
  c.scale(scale,scale);
  if(category==='hat'){
    drawCat(c,50,112,{hat:id,scale:.72,time:.4});
  }else if(category==='outfit'){
    drawCat(c,48,94,{outfit:id,scale:.72,time:.4});
  }else if(category==='toy'){
    drawToy(c,id,49,id==='tree'?94:id==='feather'?94:76,0,0,id==='tree'?.9:1.05);
  }else{
    c.beginPath();c.roundRect(3,3,94,94,15);c.clip();
    c.translate(3,3);c.scale(.235,.235);
    drawBackground(c,id,400,400,0);
  }
  c.restore();
}
