import './style.css';
import { Closet, ITEMS, type Category, type StorageLike } from './closet.ts';
import { Game, WIDTH, HEIGHT, type Mode } from './engine/game.ts';
import { AudioEngine } from './engine/audio.ts';
import { RoomScene, ROOM_W, ROOM_H, renderGame, drawItem, canvasPoint } from './engine/render.ts';
import { ParentUI } from './ui/parent.ts';
import { friendsMarkup } from './ui/friends.ts';

function getStorage(): StorageLike | null {
  try { return window.localStorage; } catch { return null; }
}
const closet = new Closet(getStorage());
const audio = new AudioEngine(closet.data.sound);
const app = document.querySelector<HTMLElement>('#app')!;
type Screen = 'home' | 'game' | 'room';
let screen: Screen = 'home';
let game: Game | null = null;
let room = new RoomScene();
let category: Category = 'hat';
let recorded = false;
let toastTimer = 0;
let pointer: { id: number; x: number; y: number } | null = null;

app.innerHTML = `
  <header class="topbar">
    <button class="brand" data-action="home" aria-label="Cinnamon's Snack Dash home">
      <img src="./icon-192.png" alt=""><span>Cinnamon's<br><b>Snack Dash</b></span>
    </button>
    <div class="top-actions">
      <div class="star-wallet" aria-label="Stars"><span aria-hidden="true">★</span><b id="wallet">0</b></div>
      <button class="icon-button sound-button" data-action="sound" aria-label="Turn sound off" aria-pressed="true">🔊</button>
    </div>
  </header>
  <main id="screen"></main>
  <footer class="footer">
    <span class="offline-note"><span aria-hidden="true">♡</span> A cozy, offline kitty world</span>
    <button class="parents-button" data-action="parents" aria-label="Parents">🔒 Parents</button>
  </footer>
  <div id="toast" class="toast" role="status" aria-live="polite"></div>
  <div id="game-modal"></div>
  <div id="parent-root"></div>
`;

const screenEl = document.querySelector<HTMLElement>('#screen')!;
const modal = document.querySelector<HTMLElement>('#game-modal')!;
const parentRoot = document.querySelector<HTMLElement>('#parent-root')!;
const parent = new ParentUI(parentRoot, () => {
  setInert(false);
  if (screen === 'game' && game && !game.finished) showPause();
  else renderScreen();
  updateWallet();
  document.querySelector<HTMLElement>('[data-action="parents"]')?.focus({preventScroll:true});
}, () => {
  closet.reset();
  audio.setEnabled(closet.data.sound);
  game = null;
  screen = 'home';
  modal.replaceChildren();
  recorded = false;
  updateWallet();
  toast('Saved progress has been reset.');
});

function setInert(on: boolean): void {
  for (const selector of ['.topbar', '#screen', '.footer', '#game-modal']) {
    const el = app.querySelector<HTMLElement>(selector);
    if (el) el.inert = on;
  }
}

function toast(message: string): void {
  const el = document.querySelector<HTMLElement>('#toast')!;
  el.textContent = message;
  el.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => el.classList.remove('show'), 2200);
}

function soundIcon(on:boolean):string {
  return '<svg class="sound-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4Z" fill="currentColor"/>'+(on?'<path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>':'<path d="m16 9 5 6m0-6-5 6"/>')+'</svg>';
}

function updateWallet(): void {
  document.querySelector('#wallet')!.textContent = String(closet.data.stars);
  const sound = document.querySelector<HTMLButtonElement>('.sound-button')!;
  sound.innerHTML = soundIcon(closet.data.sound);
  sound.setAttribute('aria-label', closet.data.sound ? 'Turn sound off' : 'Turn sound on');
  sound.setAttribute('aria-pressed', String(closet.data.sound));
  const big = document.querySelector<HTMLButtonElement>('.big-sound');
  if (big) {
    big.innerHTML = `<span aria-hidden="true">${soundIcon(closet.data.sound)}</span> Sound ${closet.data.sound ? 'On' : 'Off'}`;
    big.setAttribute('aria-pressed', String(closet.data.sound));
  }
}

function saveProgress(completed = false): void {
  if (!game || recorded) return;
  closet.record(game.mode, game.score, completed);
  if (completed) recorded = true;
}

function leaveGame(): void {
  if (game) {
    processEvents();
    saveProgress(false);
  }
  game = null;
  pointer = null;
  modal.replaceChildren();
}

function go(next: 'home' | 'room'): void {
  if (screen === 'game') leaveGame();
  screen = next;
  modal.replaceChildren();
  renderScreen();
}

function start(mode: Mode): void {
  if (screen === 'game') leaveGame();
  game = new Game(mode);
  recorded = false;
  screen = 'game';
  pointer = null;
  modal.replaceChildren();
  renderScreen();
  audio.play('meow');
}

function renderScreen(): void {
  app.dataset.screen = screen;
  if (screen === 'home') renderHome();
  else if (screen === 'room') renderRoom();
  else renderPlay();
  updateWallet();
}

function renderHome(): void {
  screenEl.innerHTML = `
    <section class="home">
      <div class="welcome">
        <span class="eyebrow">LITTLE PAWS, BIG SNACK ADVENTURES</span>
        <h1>Cinnamon's <span>Snack Dash!</span></h1>
        <p>Bounce, catch yummy treats &amp; pop rainbow bubbles!</p>
      </div>
      <button class="hero-scene" data-action="pet" aria-label="Pet Cinnamon">
        <canvas id="room-canvas" width="800" height="600" aria-hidden="true"></canvas>
        <span class="scene-label">♡ Tap Cinnamon for cuddles</span>
        <span class="hero-sticker" aria-hidden="true">★</span>
      </button>
      <div class="home-actions">
        <button class="btn play-main" data-action="dash">
          <span class="button-icon" aria-hidden="true">▶</span>
          <span><b>Snack Dash</b><small>60 seconds of happy hopping</small></span>
          <span class="button-end" aria-hidden="true">🐟</span>
        </button>
        <div class="home-grid">
          <button class="btn free-play" data-action="free">
            <span class="tile-icon" aria-hidden="true"><svg class="cloud-icon" viewBox="0 0 48 36" aria-hidden="true"><path d="M12 30H37a9 9 0 0 0 1-18A13 13 0 0 0 13 11 9.5 9.5 0 0 0 12 30Z" fill="#fff" stroke="#78b9aa" stroke-width="2.5"/></svg></span><b>Cozy Free Play</b><small>No timer, just fun!</small>
          </button>
          <button class="btn closet-button" data-action="room">
            <span class="tile-icon" aria-hidden="true">🎀</span><b>Closet &amp; Room</b><small>Dress up &amp; play</small>
          </button>
        </div>
        <div class="home-bottom">
          <div class="best"><span aria-hidden="true">🏆</span><span><small>Best Snack Dash</small><b>${closet.data.highScore}</b></span></div>
          <button class="btn big-sound" data-action="sound" aria-pressed="${closet.data.sound}"></button>
        </div>
      </div>
      ${friendsMarkup()}
    </section>`;
}

function renderPlay(): void {
  if (!game) return;
  screenEl.innerHTML = `
    <section class="play">
      <div class="hud">
        <button class="icon-button pause-button" data-action="pause" aria-label="Pause game">Ⅱ</button>
        <div class="hud-pill timer" aria-label="Time remaining"><span aria-hidden="true">${game.mode==='dash'?'⏱️':'<svg class="cloud-icon" viewBox="0 0 48 36" aria-hidden="true"><path d="M12 30H37a9 9 0 0 0 1-18A13 13 0 0 0 13 11 9.5 9.5 0 0 0 12 30Z" fill="#fff" stroke="#78b9aa" stroke-width="2.5"/></svg>'}</span><b id="timer">${game.mode==='dash'?'60':'∞'}</b></div>
        <div class="hud-pill score" aria-label="Score"><span aria-hidden="true">🐾</span><b id="score">0</b></div>
        <div class="hud-pill earned" aria-label="Stars collected"><span aria-hidden="true">★</span><b id="earned">0</b></div>
      </div>
      <div class="game-stage">
        <canvas id="game-canvas" width="400" height="650" tabindex="0" aria-label="Cinnamon's playground. Tap to move, swipe left or right, or swipe up to flutter. Keyboard: arrow keys and space."></canvas>
        <div id="combo" class="combo" aria-live="off"></div>
      </div>
      <p class="play-hint">👆 Tap to hop · Swipe to leap · Pop the bubbles!</p>
      <div class="controls">
        <button class="btn control left" data-action="left" aria-label="Move left"><span>←</span><small>Left</small></button>
        <button class="btn control jump" data-action="jump" aria-label="Flutter jump"><span>↑</span><small>Flutter</small></button>
        <button class="btn control right" data-action="right" aria-label="Move right"><span>→</span><small>Right</small></button>
      </div>
    </section>`;
  const canvas = document.querySelector<HTMLCanvasElement>('#game-canvas')!;
  canvas.addEventListener('pointerdown', e => {
    if (!game || game.paused || game.finished || parent.isOpen) return;
    e.preventDefault();
    audio.unlock();
    pointer = {id:e.pointerId,x:e.clientX,y:e.clientY};
    try { canvas.setPointerCapture(e.pointerId); } catch { /* Capture may be unavailable. */ }
  });
  canvas.addEventListener('pointerup', e => {
    if (!pointer || pointer.id !== e.pointerId || !game) return;
    const dx=e.clientX-pointer.x, dy=e.clientY-pointer.y;
    pointer=null;
    if (Math.hypot(dx,dy)>=22) game.swipe(dx,dy);
    else {
      const p=canvasPoint(canvas,e.clientX,e.clientY,WIDTH,HEIGHT);
      game.tap(p.x,p.y);
    }
    processEvents();
  });
  canvas.addEventListener('pointercancel',()=>{pointer=null;});
  updateHud();
}

const TABS: {id:Category;label:string;icon:string}[] = [
  {id:'hat',label:'Hats',icon:'🎩'},
  {id:'outfit',label:'Outfits',icon:'🎀'},
  {id:'toy',label:'Toys',icon:'🧶'},
  {id:'theme',label:'Rooms',icon:'🏡'},
];

function renderRoom(): void {
  const previousScroll=screenEl.querySelector('.inventory')?.scrollTop ?? 0;
  screenEl.innerHTML=`
    <section class="room">
      <div class="room-heading">
        <button class="icon-button" data-action="home" aria-label="Back home">←</button>
        <div><h1>Cinnamon's Closet &amp; Room</h1><p>All stars are earned by playing!</p></div>
      </div>
      <div class="room-scene">
        <canvas id="room-canvas" width="800" height="600" tabindex="0" aria-label="Cinnamon's room. Tap Cinnamon or a toy to play."></canvas>
        <div class="happiness" aria-label="Happiness ${closet.data.happiness} percent">♥ <span>${closet.data.happiness}%</span></div>
      </div>
      <div class="care-actions">
        <button class="btn care" data-action="pet"><span aria-hidden="true">💗</span> Cuddle</button>
        <button class="btn care" data-action="feed"><span aria-hidden="true">🐟</span> Give a treat</button>
        <button class="btn care care-play" data-action="dash"><span aria-hidden="true">▶</span> Play</button>
      </div>
      <div class="closet-tabs" role="tablist" aria-label="Closet categories">
        ${TABS.map(t=>`<button role="tab" id="tab-${t.id}" aria-controls="inventory" aria-selected="${category===t.id}" data-action="tab" data-category="${t.id}" class="${category===t.id?'selected':''}"><span aria-hidden="true">${t.icon}</span>${t.label}</button>`).join('')}
      </div>
      <div class="inventory" id="inventory" role="tabpanel" aria-labelledby="tab-${category}">
        ${ITEMS.filter(i=>i.category===category).map(item=>{
          const owned=closet.owns(item.id), equipped=closet.isEquipped(item.id);
          const affordable=closet.data.stars>=item.cost;
          return `<button class="item-card ${equipped?'equipped':''} ${!owned&&!affordable?'unaffordable':''}" data-action="item" data-item="${item.id}" aria-pressed="${equipped}" aria-label="${item.name}, ${equipped?'equipped':owned?'unlocked':item.cost+' stars'}">
            <span class="item-art" style="background:${item.color}"><canvas width="160" height="160" data-art="${item.id}" aria-hidden="true"></canvas>${equipped?'<span class="check" aria-hidden="true">✓</span>':''}</span>
            <b>${item.name}</b>
            <span class="item-price">${equipped?(item.category==='theme'?'✓ In your room':'✓ Equipped'):owned?(item.category==='toy'?'Add to room':'Use it'):`<span aria-hidden="true">★</span> ${item.cost}`}</span>
          </button>`;
        }).join('')}
      </div>
    </section>`;
  for(const canvas of screenEl.querySelectorAll<HTMLCanvasElement>('canvas[data-art]')) {
    drawItem(canvas,canvas.dataset.art!,category);
  }
  const inventory=screenEl.querySelector('.inventory');
  if(inventory)inventory.scrollTop=previousScroll;
  const canvas=document.querySelector<HTMLCanvasElement>('#room-canvas')!;
  canvas.addEventListener('click',e=>{
    const p=canvasPoint(canvas,e.clientX,e.clientY,ROOM_W,ROOM_H);
    const hit=room.hit(p.x,p.y,closet.data);
    if(hit) interact(hit.kind==='toy'?hit.id:null);
  });
  canvas.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();interact(null);}
  });
}

function interact(toy:string|null=null, feed=false):void {
  room.interact(toy);
  closet.pet();
  if(toy==='mouse')audio.play('squeak');
  else if(toy)audio.play('pillow');
  else audio.play(feed?'collect':'purr',1);
  if(feed)audio.play('meow');
  const happy=document.querySelector('.happiness');
  if(happy){
    happy.innerHTML=`♥ <span>${closet.data.happiness}%</span>`;
    happy.setAttribute('aria-label',`Happiness ${closet.data.happiness} percent`);
  }
}

function showPause():void {
  if(!game || game.finished)return;
  game.paused=true;
  pointer=null;
  modal.innerHTML=`
    <div class="overlay">
      <section class="dialog pause-dialog" role="dialog" aria-modal="true" aria-labelledby="pause-title">
        <div class="dialog-emoji" aria-hidden="true"><svg class="cloud-icon" viewBox="0 0 48 36" aria-hidden="true"><path d="M12 30H37a9 9 0 0 0 1-18A13 13 0 0 0 13 11 9.5 9.5 0 0 0 12 30Z" fill="#fff" stroke="#78b9aa" stroke-width="2.5"/></svg></div>
        <h2 id="pause-title">A little kitty break</h2>
        <p>Cinnamon will wait right here for you.</p>
        <button class="btn primary wide" data-action="resume">▶ Keep playing</button>
        <button class="btn secondary wide" data-action="sound">${soundIcon(closet.data.sound)} Sound ${closet.data.sound?'On':'Off'}</button>
        <button class="btn wide" data-action="room">🎀 Closet &amp; Room</button>
        <button class="btn wide" data-action="home">🏠 Home</button>
      </section>
    </div>`;
  modal.querySelector<HTMLButtonElement>('[data-action="resume"]')?.focus({preventScroll:true});
}

function resume():void {
  if(!game||game.finished)return;
  game.paused=false;
  modal.replaceChildren();
  document.querySelector<HTMLCanvasElement>('#game-canvas')?.focus({preventScroll:true});
}

function showFinish():void {
  if(!game)return;
  modal.innerHTML=`
    <div class="overlay">
      <section class="dialog result-dialog" role="dialog" aria-modal="true" aria-labelledby="result-title">
        <div class="dialog-emoji celebration" aria-hidden="true">🎉</div>
        <span class="eyebrow">WHAT A WONDERFUL KITTY!</span>
        <h2 id="result-title">Snack Dash complete!</h2>
        <p>Cinnamon loved every bouncy moment.</p>
        <div class="result-stars">★ ${game.stars}<small>stars earned</small></div>
        <div class="result-grid">
          <div><b>${game.score}</b><small>Score</small></div>
          <div><b>${game.collected}</b><small>Treats &amp; bubbles</small></div>
          <div><b>${game.bestCombo}</b><small>Best combo</small></div>
        </div>
        <p class="bonus-note">Includes 5 bonus stars for finishing! 🌟</p>
        <button class="btn primary wide" data-action="dash">▶ Play again</button>
        <button class="btn secondary wide" data-action="room">🎀 Dress up Cinnamon</button>
        <button class="text-button" data-action="home">🏠 Back home</button>
      </section>
    </div>`;
  modal.querySelector<HTMLButtonElement>('[data-action="dash"]')?.focus({preventScroll:true});
}

function processEvents():void {
  if(!game)return;
  for(const e of game.drainEvents()){
    switch(e.type){
      case 'bounce':
        audio.play(e.platform==='counter'?'bounce':e.platform==='pillow'?'pillow':'trampoline');
        break;
      case 'flutter':audio.play('flutter');break;
      case 'collect':
        closet.earn(e.stars);
        audio.play(e.kind==='bubble'?'pop':'collect',e.combo);
        break;
      case 'rescue':audio.play('meow');break;
      case 'finish':
        closet.earn(e.stars);
        saveProgress(true);
        audio.play('victory');
        showFinish();
        break;
    }
  }
  updateWallet();
  updateHud();
}

function updateHud():void {
  if(!game||screen!=='game')return;
  const set=(id:string,value:string)=>{
    const el=document.getElementById(id);
    if(el&&el.textContent!==value)el.textContent=value;
  };
  set('timer',game.mode==='dash'?String(Math.ceil(game.remaining)):'∞');
  set('score',String(game.score));
  set('earned',String(game.stars));
  set('combo',game.combo>=2?`✨ ${game.combo} combo!`:'');
  document.getElementById('combo')?.classList.toggle('visible',game.combo>=2);
}

app.addEventListener('click',e=>{
  const button=(e.target as Element).closest<HTMLButtonElement>('[data-action]');
  if(!button||parent.isOpen)return;
  audio.unlock();
  const action=button.dataset.action;
  switch(action){
    case 'home':go('home');break;
    case 'room':go('room');break;
    case 'dash':start('dash');break;
    case 'free':start('free');break;
    case 'pause':showPause();break;
    case 'resume':resume();break;
    case 'left':game?.stepSide(-1);break;
    case 'right':game?.stepSide(1);break;
    case 'jump':game?.flutter(170);processEvents();break;
    case 'pet':interact(null);break;
    case 'feed':interact(null,true);break;
    case 'sound':
      audio.setEnabled(closet.toggleSound());
      updateWallet();
      if(modal.querySelector('.pause-dialog'))showPause();
      audio.play('soft');
      break;
    case 'parents':
      if(screen==='game'&&game&&!game.finished){game.paused=true;pointer=null;}
      parent.open();
      setInert(true);
      break;
    case 'tab':
      category=button.dataset.category as Category;
      renderRoom();
      screenEl.querySelector('.inventory')!.scrollTop=0;
      document.getElementById('tab-'+category)?.focus({preventScroll:true});
      break;
    case 'item': {
      const id=button.dataset.item!;
      const item=ITEMS.find(i=>i.id===id);
      const result=closet.choose(id);
      if(result==='insufficient'&&item){
        audio.play('soft');
        toast(`Collect ${item.cost-closet.data.stars} more ★ to unlock ${item.name}!`);
      }else if(result!=='unknown'){
        audio.play(result==='unlocked'?'unlock':'meow');
        room.interact(null);
        renderRoom();
        updateWallet();
        [...screenEl.querySelectorAll<HTMLElement>('[data-item]')].find(el=>el.dataset.item===id)?.focus({preventScroll:true});
        if(result==='unlocked'&&item)toast(`Yay! ${item.name} is yours! ⭐`);
      }
      break;
    }
  }
});

window.addEventListener('keydown',e=>{
  if(parent.isOpen){parent.handleKey(e);return;}
  if(modal.childElementCount){
    if(e.key==='Escape'&&game?.paused){e.preventDefault();resume();}
    if(e.key==='Tab'){
      const nodes=[...modal.querySelectorAll<HTMLElement>('button')];
      if(nodes.length){
        const first=nodes[0],last=nodes[nodes.length-1];
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
      }
    }
    return;
  }
  if(screen!=='game'||!game)return;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown',' '].includes(e.key)){
    if(e.key===' '&&e.target instanceof HTMLButtonElement)return;
    e.preventDefault();
    audio.unlock();
    if(e.key==='ArrowLeft')game.stepSide(-1);
    if(e.key==='ArrowRight')game.stepSide(1);
    if(e.key==='ArrowUp'||e.key===' ')game.flutter(170);
    processEvents();
  }else if(e.key==='Escape'||e.key.toLowerCase()==='p')showPause();
});

document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    processEvents();
    if(screen==='game'&&game){
      saveProgress(false);
      if(!game.finished&&!parent.isOpen)showPause();
    }
  }
});
window.addEventListener('pagehide',()=>{processEvents();saveProgress(false);});

let last=performance.now();
function frame(now:number):void {
  const dt=Math.min(1,Math.max(0,(now-last)/1000));
  last=now;
  if(!document.hidden&&!parent.isOpen){
    if(screen==='game'&&game){
      let remaining=dt;
      while(remaining>0){const step=Math.min(remaining,.1);game.update(step);remaining-=step;}
      if(game.events.length)processEvents();
      else updateHud();
      const canvas=document.querySelector<HTMLCanvasElement>('#game-canvas');
      if(canvas)renderGame(canvas,game,closet.data);
    }else{
      room.update(dt);
      const canvas=document.querySelector<HTMLCanvasElement>('#room-canvas');
      if(canvas)room.render(canvas,closet.data);
    }
  }
  requestAnimationFrame(frame);
}

renderScreen();
requestAnimationFrame(frame);
