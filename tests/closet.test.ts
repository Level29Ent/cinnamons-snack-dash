import test from 'node:test';
import assert from 'node:assert/strict';
import { Closet, ITEMS, SAVE_KEY, defaultSave, type StorageLike } from '../src/closet.ts';

class MemoryStorage implements StorageLike {
  map=new Map<string,string>();
  getItem(k:string){return this.map.get(k)??null;}
  setItem(k:string,v:string){this.map.set(k,v);}
  removeItem(k:string){this.map.delete(k);}
}

test('catalog includes all requested customization categories',()=>{
  assert.ok(ITEMS.filter(i=>i.category==='hat').length>=6);
  assert.ok(ITEMS.filter(i=>i.category==='outfit').length>=6);
  assert.ok(ITEMS.filter(i=>i.category==='toy').length>=5);
  assert.ok(ITEMS.filter(i=>i.category==='theme').length>=4);
  assert.equal(new Set(ITEMS.map(i=>i.id)).size,ITEMS.length);
});

test('new players start with free starter items and no stars',()=>{
  const c=new Closet(new MemoryStorage());
  assert.deepEqual(c.data,defaultSave());
  assert.equal(c.owns('yarn'),true);
  assert.equal(c.owns('kitchen'),true);
});

test('insufficient stars cannot unlock or equip an item',()=>{
  const c=new Closet(new MemoryStorage());
  c.earn(14);
  assert.equal(c.choose('chef'),'insufficient');
  assert.equal(c.data.stars,14);
  assert.equal(c.owns('chef'),false);
  assert.equal(c.data.hat,null);
});

test('unlocking deducts stars once and equips the item',()=>{
  const c=new Closet(new MemoryStorage());
  c.earn(100);
  assert.equal(c.choose('chef'),'unlocked');
  assert.equal(c.data.stars,85);
  assert.equal(c.data.hat,'chef');
  assert.equal(c.choose('chef'),'removed');
  assert.equal(c.data.hat,null);
  assert.equal(c.choose('chef'),'equipped');
  assert.equal(c.data.stars,85);
});

test('hats and outfits are exclusive within each category',()=>{
  const c=new Closet(new MemoryStorage());
  c.earn(200);
  c.choose('chef');c.choose('crown');
  c.choose('bowtie');c.choose('cape');
  assert.equal(c.data.hat,'crown');
  assert.equal(c.data.outfit,'cape');
  assert.equal(c.owns('chef'),true);
});

test('multiple toys can be placed and removed; themes remain selected',()=>{
  const c=new Closet(new MemoryStorage());
  c.earn(200);
  c.choose('feather');c.choose('tree');
  assert.deepEqual(c.data.toys,['yarn','feather','tree']);
  c.choose('yarn');
  assert.deepEqual(c.data.toys,['feather','tree']);
  c.choose('garden');
  assert.equal(c.choose('garden'),'equipped');
  assert.equal(c.data.theme,'garden');
});

test('all progress persists across reloads',()=>{
  const s=new MemoryStorage();
  const c=new Closet(s);
  c.earn(500);
  for(const id of ['space','sweater','mouse','fort'])c.choose(id);
  c.record('dash',420,true);
  c.record('dash',100,false);
  c.record('free',250,false);
  c.toggleSound();c.pet();
  const loaded=new Closet(s);
  assert.deepEqual(loaded.data,c.data);
  assert.equal(loaded.data.highScore,420);
  assert.equal(loaded.data.freeHighScore,250);
  assert.equal(loaded.data.sound,false);
  assert.equal(loaded.data.rounds,1);
});

test('invalid rewards and unknown items do not change the economy',()=>{
  const c=new Closet(new MemoryStorage());
  for(const n of [0,-1,1.5,NaN,Infinity])assert.equal(c.earn(n),false);
  assert.equal(c.choose('missing'),'unknown');
  assert.equal(c.data.stars,0);
});

test('corrupt saves recover safely',()=>{
  const s=new MemoryStorage();
  s.setItem(SAVE_KEY,'{broken');
  assert.deepEqual(new Closet(s).data,defaultSave());
  s.setItem(SAVE_KEY,JSON.stringify({stars:-5,hat:'crown',outfit:'chef',toys:['tree','bad'],theme:'bad',unlocked:['chef','bad']}));
  const c=new Closet(s);
  assert.equal(c.data.stars,0);
  assert.equal(c.data.hat,null);
  assert.equal(c.data.outfit,null);
  assert.deepEqual(c.data.toys,[]);
  assert.equal(c.data.theme,'kitchen');
  assert.equal(c.owns('bad'),false);
});

test('unavailable storage falls back to an in-memory game',()=>{
  const c=new Closet(null);
  c.earn(20);
  assert.equal(c.choose('chef'),'unlocked');
  assert.equal(c.persistent,false);
});

test('reset erases persisted progress and happiness is capped',()=>{
  const s=new MemoryStorage();
  const c=new Closet(s);
  for(let i=0;i<20;i++)c.pet();
  assert.equal(c.data.happiness,100);
  c.earn(50);c.choose('party');c.reset();
  assert.deepEqual(new Closet(s).data,defaultSave());
});
