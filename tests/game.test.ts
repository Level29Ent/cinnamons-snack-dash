import test from 'node:test';
import assert from 'node:assert/strict';
import { Game, BOUNCE, HEIGHT, REWARDS, type TreatKind, type PlatformKind } from '../src/engine/game.ts';

function seeded(seed=29):()=>number {
  return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
}
function empty(mode:'dash'|'free'='dash'):Game {
  const g=new Game(mode,seeded());
  g.collectibles=[];
  return g;
}
function advance(g:Game,seconds:number):void {
  for(let t=0;t<seconds-1e-9;t+=1/60)g.update(Math.min(1/60,seconds-t));
}
function apex(kind:PlatformKind):number {
  const g=empty();
  const p=g.platforms[0];
  p.kind=kind;
  g.cat.x=g.cat.targetX=200;
  g.land(p);
  let min=g.cat.y;
  for(let i=0;i<240;i++){
    g.update(1/120);
    min=Math.min(min,g.cat.y);
    if(g.cat.vy>=0)break;
  }
  return p.y-min;
}

test('pillows bounce higher than counters and trampolines bounce highest',()=>{
  const counter=apex('counter'),pillow=apex('pillow'),trampoline=apex('trampoline');
  assert.ok(counter>100);
  assert.ok(pillow>counter+40);
  assert.ok(trampoline>pillow+60);
});

test('falling Cinnamon lands on a platform and rebounds automatically',()=>{
  const g=empty();
  const p=g.platforms[3];
  Object.assign(g.cat,{x:p.x+p.w/2,targetX:p.x+p.w/2,y:p.y-2,vy:100,canFlutter:false});
  g.update(1/30);
  assert.equal(g.cat.lastPlatform,p.id);
  assert.ok(g.cat.vy<0);
  assert.equal(g.cat.canFlutter,true);
  assert.ok(g.cat.rainbow>0);
  assert.ok(g.drainEvents().some(e=>e.type==='bounce'&&e.platform==='trampoline'));
});

test('Cinnamon can pass upward through one-way platforms',()=>{
  const g=empty();
  const p=g.platforms[1];
  Object.assign(g.cat,{x:80,targetX:80,y:p.y+2,vy:-300});
  g.update(1/30);
  assert.ok(g.cat.y<p.y);
  assert.equal(g.drainEvents().filter(e=>e.type==='bounce').length,0);
});

test('landing is forgiving near platform edges',()=>{
  const g=empty();
  const p=g.platforms[1];
  Object.assign(g.cat,{x:p.x+p.w+12,targetX:p.x+p.w+12,y:p.y-1,vy:100});
  g.update(1/30);
  assert.equal(g.cat.lastPlatform,p.id);
});

test('tap and swipe controls move Cinnamon and allow one flutter per bounce',()=>{
  const g=empty();
  g.tap(90,560);
  advance(g,.3);
  assert.ok(g.cat.x<160);
  g.swipe(100,5);
  assert.ok(g.cat.targetX>g.cat.x);
  g.swipe(-100,0);
  assert.ok(g.cat.targetX<g.cat.x);
  g.swipe(0,-100);
  assert.equal(g.cat.canFlutter,false);
  assert.equal(g.flutter(),false);
  g.land(g.platforms[0]);
  assert.equal(g.flutter(),true);
});

test('missing a platform triggers a gentle cloud rescue without losing stars',()=>{
  const g=empty();
  g.stars=7;
  Object.assign(g.cat,{x:28,targetX:28,y:HEIGHT+20,vy:500});
  g.update(.1);
  assert.ok(g.drainEvents().some(e=>e.type==='rescue'));
  assert.ok(g.cat.vy<0);
  assert.equal(g.stars,7);
  assert.equal(g.finished,false);
});

for(const kind of Object.keys(REWARDS) as TreatKind[]){
  test(kind+' awards its stars and points and cannot be collected twice',()=>{
    const g=new Game('dash',seeded());
    const item=g.collectibles[0];
    item.kind=kind;
    g.collectibles=[item];
    assert.equal(g.collect(item),true);
    assert.equal(g.stars,REWARDS[kind].stars);
    assert.equal(g.score,REWARDS[kind].points);
    assert.equal(g.collect(item),false);
    assert.equal(g.collected,1);
    if(kind==='bubble'){
      assert.equal(g.bubbles,1);
      assert.ok(g.particles.filter(p=>p.kind==='confetti').length>=20);
    }
  });
}

test('touching a treat collects it and later respawns it',()=>{
  const g=new Game('dash',seeded());
  const item=g.collectibles[0];
  g.collectibles=[item];
  item.x=g.cat.x;item.y=item.baseY=g.cat.y-43;
  g.update(1/120);
  assert.equal(g.collected,1);
  assert.ok(item.respawn>0);
  advance(g,.9);
  assert.ok(g.collected>=1);
  assert.ok(Number.isFinite(item.x)&&Number.isFinite(item.y));
});

test('tapping a rainbow bubble pops it directly',()=>{
  const g=new Game('dash',seeded());
  const b=g.collectibles.find(i=>i.kind==='bubble')!;
  g.tap(b.x,b.y);
  assert.equal(g.bubbles,1);
  assert.equal(g.stars,REWARDS.bubble.stars);
});

test('five-item combos award bonus stars and expire gently',()=>{
  const g=new Game('dash',seeded());
  for(const item of g.collectibles.slice(0,5))g.collect(item);
  const base=g.collectibles.slice(0,5).reduce((n,i)=>n+REWARDS[i.kind].stars,0);
  assert.equal(g.combo,5);
  assert.equal(g.stars,base+2);
  g.collectibles=[];
  advance(g,4.1);
  assert.equal(g.combo,0);
  assert.equal(g.bestCombo,5);
  assert.equal(g.stars,base+2);
});

test('pause freezes physics, timer, and controls',()=>{
  const g=empty();
  g.paused=true;
  const before=structuredClone(g.cat);
  advance(g,2);
  g.tap(50,100);
  assert.deepEqual(g.cat,before);
  assert.equal(g.elapsed,0);
  g.paused=false;
  g.update(.1);
  assert.ok(g.elapsed>0);
});

test('Snack Dash finishes after 60 seconds and awards completion bonus once',()=>{
  const g=empty();
  g.elapsed=59.9;
  g.update(.2);
  assert.equal(g.finished,true);
  assert.equal(g.remaining,0);
  assert.equal(g.stars,5);
  advance(g,2);
  assert.equal(g.drainEvents().filter(e=>e.type==='finish').length,1);
  assert.equal(g.stars,5);
});

test('Cozy Free Play continues beyond 60 seconds',()=>{
  const g=empty('free');
  g.elapsed=60;
  advance(g,5);
  assert.equal(g.finished,false);
  assert.equal(g.remaining,Infinity);
});

test('a full simulated round remains finite and keeps Cinnamon in bounds',()=>{
  const g=new Game('dash',seeded(123));
  for(let i=0;i<3600;i++){
    if(i%45===0)g.tap(30+(i*37)%340,100+(i*19)%450);
    g.update(1/60);
    assert.ok(Number.isFinite(g.cat.x)&&Number.isFinite(g.cat.y));
    assert.ok(g.cat.x>=28&&g.cat.x<=372);
    assert.ok(g.cat.y>-20&&g.cat.y<HEIGHT+30);
  }
  g.update(.05);
  assert.equal(g.finished,true);
  assert.ok(g.collected>5);
  assert.ok(BOUNCE.trampoline>BOUNCE.pillow);
});
