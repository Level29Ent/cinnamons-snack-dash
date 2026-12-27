import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { Window } from 'happy-dom';
import { ParentGate } from '../src/parent-gate.ts';

test('parent gate randomizes multiplication and rejects empty or wrong answers',()=>{
  let seed=0;
  const gate=new ParentGate(()=>{seed=(seed+.137)%1;return seed;});
  const questions=new Set<string>();
  for(let i=0;i<20;i++){gate.reset();questions.add(gate.a+'x'+gate.b);}
  assert.ok(questions.size>5);
  assert.equal(gate.submit(),false);
  gate.digit('0');
  assert.equal(gate.submit(),false);
  assert.equal(gate.unlocked,false);
  gate.digit('a');gate.digit('12');
  assert.equal(gate.entry,'');
  for(const d of String(gate.a*gate.b))gate.digit(d);
  assert.equal(gate.submit(),true);
  assert.equal(gate.unlocked,true);
  gate.reset();
  assert.equal(gate.unlocked,false);
});

test('parent gate number pad supports deletion, clearing, and length limits',()=>{
  const g=new ParentGate(()=>0);
  g.digit('1');g.digit('2');g.backspace();
  assert.equal(g.entry,'1');
  g.clear();assert.equal(g.entry,'');
  for(const d of '12345')g.digit(d);
  assert.equal(g.entry,'123');
});

test('game UI keeps every external link behind the parental gate',async t=>{
  const win=new Window({url:'http://localhost/',width:390,height:844});
  const globals=globalThis as unknown as Record<string,unknown>;
  const names=['window','document','HTMLElement','HTMLButtonElement','HTMLCanvasElement','Element','localStorage','requestAnimationFrame'];
  const previous=new Map(names.map(n=>[n,Object.getOwnPropertyDescriptor(globalThis,n)]));
  for(const n of names){
    let value:unknown=(win as unknown as Record<string,unknown>)[n];
    if(n==='window')value=win;
    if(n==='requestAnimationFrame')value=()=>1;
    Object.defineProperty(globals,n,{value,configurable:true,writable:true});
  }
  win.HTMLCanvasElement.prototype.getContext=(()=>null) as never;
  const hooks=registerHooks({
    load(url,context,nextLoad){
      if(url.endsWith('.css'))return {format:'module',source:'',shortCircuit:true};
      return nextLoad(url,context);
    }
  });
  const doc=win.document;
  doc.body.innerHTML='<div id="app"></div>';
  try{
    await import('../src/main.ts');
    const click=(selector:string)=>{
      const el=doc.querySelector(selector);
      assert.ok(el,'Missing element: '+selector);
      (el as unknown as HTMLElement).click();
    };
    const assertLocked=()=>{
      const links=[...doc.querySelectorAll('[href],[src],[action]')].flatMap(el=>
        ['href','src','action'].map(a=>el.getAttribute(a)).filter((v):v is string=>v!==null));
      assert.deepEqual(links.filter(v=>/^(https?:|mailto:|tel:|\/\/)/i.test(v)),[]);
      assert.equal(doc.querySelectorAll('input,textarea,[contenteditable="true"]').length,0);
      assert.equal(doc.querySelector('.parent-logo'),null);
    };
    const enter=(value:string)=>{
      for(const d of value)click('[data-parent="digit-'+d+'"]');
      click('[data-parent="submit"]');
    };
    const answer=()=>{
      const q=doc.querySelector('#gate-question')!.textContent!;
      const [a,b]=q.match(/\d+/g)!.map(Number);
      return String(a*b);
    };

    await t.test('home, game, pause, and every closet tab have no external links',()=>{
      assertLocked();
      click('[data-action="dash"]');assertLocked();
      click('[data-action="pause"]');assertLocked();
      click('[data-action="resume"]');
      click('[data-action="pause"]');
      click('[data-action="room"]');
      for(const cat of ['hat','outfit','toy','theme']){
        click('[data-category="'+cat+'"]');assertLocked();
      }
      click('.brand');assertLocked();
      click('[data-action="free"]');assertLocked();
      click('.brand');
    });

    await t.test('wrong answer stays locked; correct answer reveals parent information',()=>{
      click('[data-action="parents"]');
      assertLocked();
      enter('0');
      assertLocked();
      assert.ok(doc.querySelector('#gate-question'));
      enter(answer());
      assert.equal(doc.querySelector('#parent-title')!.textContent,'Parent Zone');
      assert.ok(doc.querySelector('a[href="https://level29ent.com/beta"]'));
      assert.ok(doc.querySelector('a[href="mailto:admin@level29ent.com"]'));
      assert.equal(doc.querySelector('.parent-logo')!.getAttribute('src'),'./level29-logo.png');
      assert.match(doc.querySelector('.parent-content')!.textContent!,/zero personal data/);
      click('[data-parent="support"]');
      assert.match(doc.querySelector('.parent-content')!.textContent!,/Troubleshooting/);
    });

    await t.test('closing the parent zone removes links and requires a new challenge',()=>{
      click('.dialog-close');
      assertLocked();
      click('[data-action="parents"]');
      assertLocked();
      assert.ok(doc.querySelector('#gate-question'));
      click('.dialog-close');
    });

    await t.test('opening parents pauses an active game',()=>{
      click('[data-action="dash"]');
      click('[data-action="parents"]');
      click('.dialog-close');
      assert.ok(doc.querySelector('.pause-dialog'));
      click('.brand');
    });

    await t.test('sound preference persists and UI purchases use earned stars',()=>{
      click('.sound-button');
      const key='level29.cinnamons-snack-dash.save.v1';
      assert.equal(JSON.parse(win.localStorage.getItem(key)!).sound,false);
      click('.closet-button');
      click('[data-category="hat"]');
      click('[data-item="chef"]');
      assert.match(doc.querySelector('#toast')!.textContent!,/more/);
    });
  }finally{
    hooks.deregister();
    await win.happyDOM.abort();
    for(const n of names){
      const d=previous.get(n);
      if(d)Object.defineProperty(globalThis,n,d);else delete globals[n];
    }
  }
});
