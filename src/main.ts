import './style.css';
import { Closet, ITEMS, type Category, type StorageLike } from './closet.ts';
import { Game, WIDTH, HEIGHT, type Mode } from './engine/game.ts';
import { AudioEngine } from './engine/audio.ts';
import { RoomScene, ROOM_W, ROOM_H, renderGame, drawItem, canvasPoint } from './engine/render.ts';
import { ParentUI } from './ui/parent.ts';

function getStorage(): StorageLike | null {
  try { return window.localStorage; } catch { return null; }
}
const closet = new Closet(getStorage());
const audio = new AudioEngine(closet.data.sound);
const app = document.querySelector<HTMLElement>('#app')!;
type Screen = 'home' | 'game' | 'room';
let screen: Screen = 'home';
let game: Game | null = null;
const room = new RoomScene();
let category: Category = 'hat';
let recorded = false;
let toastTimer = 0;
let pointer: { id: number; x: number; y: number } | null = null;

app.innerHTML = `
  <div id="stage-shell" class="stage-shell">
    <header class="hud-top">
      <button class="brand tom-pill" data-action="home" aria-label="Cinnamon's Snack Dash home">
        <img class="brand-icon" src="./icon-192.png" alt="">
        <span class="brand-text"><b>Cinnamon</b><small>Snack Dash</small></span>
        <img class="studio-logo" src="./level29-logo.png" alt="Level 29 Entertainment">
      </button>
      <div class="top-actions">
        <div class="stat-pill star-wallet" aria-label="Stars"><span class="pill-ico" aria-hidden="true">★</span><b id="wallet">0</b></div>
        <div class="stat-pill happiness" aria-label="Happiness ${closet.data.happiness} percent"><span class="pill-ico heart-ico" aria-hidden="true">♥</span><span>${closet.data.happiness}%</span></div>
        <button class="circle-hud sound-button" data-action="sound" aria-label="Turn sound off" aria-pressed="true">🔊</button>
        <button class="circle-hud parents-button" data-action="parents" aria-label="Parents">🔒</button>
      </div>
    </header>
    <main id="screen" class="screen-root"></main>
  </div>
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
  document.querySelector<HTMLElement>('[data-action="parents"]')?.focus({ preventScroll: true });
}, () => {
  closet.reset();
  audio.setEnabled(closet.data.sound);
  game = null;
  screen = 'home';
  modal.replaceChildren();
  recorded = false;
  updateWallet();
  renderScreen();
  toast('Saved progress has been reset.');
});

function setInert(on: boolean): void {
  for (const selector of ['#stage-shell', '#game-modal']) {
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

function soundIcon(on: boolean): string {
  return '<svg class="sound-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4Z" fill="currentColor"/>' + (on ? '<path d="M15 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>' : '<path d="m16 9 5 6m0-6-5 6"/>') + '</svg>';
}

function updateWallet(): void {
  document.querySelector('#wallet')!.textContent = String(closet.data.stars);
  const happy = document.querySelector('.happiness');
  if (happy) {
    happy.innerHTML = `<span class="pill-ico heart-ico" aria-hidden="true">♥</span><span>${closet.data.happiness}%</span>`;
    happy.setAttribute('aria-label', `Happiness ${closet.data.happiness} percent`);
  }
  const sound = document.querySelector<HTMLButtonElement>('.sound-button')!;
  sound.innerHTML = soundIcon(closet.data.sound);
  sound.setAttribute('aria-label', closet.data.sound ? 'Turn sound off' : 'Turn sound on');
  sound.setAttribute('aria-pressed', String(closet.data.sound));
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
    <section class="tom-stage" aria-label="Cinnamon's Living Room">
      <canvas id="room-canvas" class="full-canvas" width="420" height="760" role="button" tabindex="0" aria-label="Pet, tickle, or feed Cinnamon"></canvas>
      <div class="stage-hint" aria-hidden="true">Tap Cinnamon to pet &bull; Tap bowl to feed</div>
      <nav class="tom-dock" aria-label="Actions">
        <button class="dock-btn dock-feed" data-action="feed" aria-label="Feed Cinnamon">
          <span class="dock-orb" aria-hidden="true">🐟</span>
          <span class="dock-label">Feed</span>
        </button>
        <button class="dock-btn dock-dash" data-action="dash" aria-label="Play Snack Dash">
          <span class="dock-orb" aria-hidden="true">▶</span>
          <span class="dock-label">Snack Dash</span>
        </button>
        <button class="dock-btn dock-free" data-action="free" aria-label="Cozy Free Play">
          <span class="dock-orb" aria-hidden="true">☁</span>
          <span class="dock-label">Free Play</span>
        </button>
        <button class="dock-btn dock-closet closet-button" data-action="room" aria-label="Closet and Room">
          <span class="dock-orb" aria-hidden="true">🎀</span>
          <span class="dock-label">Closet</span>
        </button>
      </nav>
    </section>
  `;
  bindRoomCanvas();
}

function renderRoom(): void {
  const tabs: { id: Category; icon: string; label: string }[] = [
    { id: 'hat', icon: '👑', label: 'Hats' },
    { id: 'outfit', icon: '🎀', label: 'Outfits' },
    { id: 'toy', icon: '🧶', label: 'Toys' },
    { id: 'theme', icon: '🏠', label: 'Rooms' },
  ];
  const items = ITEMS.filter(i => i.category === category);
  screenEl.innerHTML = `
    <section class="tom-stage room-mode" aria-label="Closet and Room">
      <canvas id="room-canvas" class="full-canvas" width="420" height="760" role="button" tabindex="0" aria-label="Pet Cinnamon"></canvas>
      <div class="wardrobe-drawer">
        <div class="drawer-header">
          <div class="closet-tabs" role="tablist">
            ${tabs.map(t => `<button role="tab" aria-selected="${t.id === category}" id="tab-${t.id}" class="${t.id === category ? 'selected' : ''}" data-category="${t.id}"><span aria-hidden="true">${t.icon}</span>${t.label}</button>`).join('')}
          </div>
          <button class="drawer-close" data-action="home" aria-label="Back to room">✕</button>
        </div>
        <div class="inventory">
          ${items.map(it => {
            const unlocked = closet.owns(it.id);
            const equipped = closet.isEquipped(it.id);
            const canBuy = !unlocked && closet.data.stars >= it.cost;
            const badge = equipped ? 'Wearing' : unlocked ? (it.category === 'toy' ? 'Place' : 'Wear') : `★ ${it.cost}`;
            return `
              <button class="item-card ${equipped ? 'equipped' : ''} ${!unlocked && !canBuy ? 'unaffordable' : ''}" data-item="${it.id}">
                <span class="item-art" style="background:${it.color}"><canvas width="120" height="104" data-preview="${it.category}:${it.id}" aria-hidden="true"></canvas></span>
                <b>${it.name}</b>
                <span class="item-price">${badge}</span>
              </button>`;
          }).join('')}
        </div>
      </div>
    </section>
  `;
  bindRoomCanvas();
  screenEl.querySelectorAll<HTMLCanvasElement>('canvas[data-preview]').forEach(cv => {
    const [cat, id] = cv.dataset.preview!.split(':');
    drawItem(cv, cat, id);
  });
}

function renderPlay(): void {
  if (!game) return;
  screenEl.innerHTML = `
    <section class="play-stage" aria-label="Snack Dash Gameplay">
      <canvas id="game-canvas" class="full-canvas" width="${WIDTH}" height="${HEIGHT}" aria-label="Snack Dash game stage"></canvas>
      <div class="play-hud">
        <button class="circle-hud pause-btn" data-action="pause" aria-label="Pause game">❚❚</button>
        <div class="play-pill" id="hud-time">${game.mode === 'dash' ? '⏱ 60' : '☁ Cozy'}</div>
        <div class="play-pill" id="hud-score">🐾 0</div>
        <div class="play-pill" id="hud-stars">★ 0</div>
      </div>
      <div class="combo-banner" id="combo-banner" aria-live="polite"></div>
      <div class="touch-controls">
        <button class="ctrl-btn" data-move="-1" aria-label="Move left">◀</button>
        <button class="ctrl-btn ctrl-flutter" data-action="jump" data-flutter="1" aria-label="Flutter jump">▲ Flutter</button>
        <button class="ctrl-btn" data-move="1" aria-label="Move right">▶</button>
      </div>
    </section>
  `;
  bindGameCanvas();
  updateHud();
}

function bindRoomCanvas(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('#room-canvas');
  if (!canvas) return;
  canvas.addEventListener('pointermove', e => {
    const p = canvasPoint(canvas, e.clientX, e.clientY, ROOM_W, ROOM_H);
    room.setPointer(p.x, p.y);
  });
  canvas.addEventListener('pointerdown', e => {
    audio.unlock();
    const p = canvasPoint(canvas, e.clientX, e.clientY, ROOM_W, ROOM_H);
    room.setPointer(p.x, p.y);
    const hit = room.hit(p.x, p.y, closet.data);
    if (!hit) {
      interact(null, false, 'head');
      return;
    }
    if (hit.kind === 'bowl') {
      feedCinnamon(true);
    } else if (hit.kind === 'toy') {
      interact(hit.id, false, 'head');
    } else {
      interact(null, false, hit.zone);
    }
  });
  canvas.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      interact(null, false, 'head');
    }
  });
}

function feedCinnamon(fromBowl = false): void {
  audio.unlock();
  room.feed(fromBowl);
  closet.pet();
  audio.play('chomp');
  updateWallet();
}

function interact(toy: string | null = null, feed = false, zone: 'head' | 'belly' = 'head'): void {
  if (feed) {
    feedCinnamon(false);
    return;
  }
  room.interact(toy, zone);
  closet.pet();
  if (toy === 'mouse') audio.play('squeak');
  else if (toy) audio.play('pillow');
  else if (zone === 'belly') audio.play('giggle');
  else audio.play('purr');
  updateWallet();
}

function bindGameCanvas(): void {
  const canvas = document.querySelector<HTMLCanvasElement>('#game-canvas');
  if (!canvas || !game) return;
  canvas.addEventListener('pointerdown', e => {
    if (!game || game.paused || game.finished) return;
    audio.unlock();
    const p = canvasPoint(canvas, e.clientX, e.clientY, WIDTH, HEIGHT);
    pointer = { id: e.pointerId, x: p.x, y: p.y };
    canvas.setPointerCapture?.(e.pointerId);
    game.tap(p.x, p.y);
    processEvents();
  });
  canvas.addEventListener('pointermove', e => {
    if (!game || game.paused || game.finished || !pointer || pointer.id !== e.pointerId) return;
    const p = canvasPoint(canvas, e.clientX, e.clientY, WIDTH, HEIGHT);
    const dy = pointer.y - p.y;
    if (dy > 38) {
      game.flutter(170);
      pointer.y = p.y;
      processEvents();
    }
    game.moveTo(p.x);
  });
  const end = (e: PointerEvent) => {
    if (pointer && pointer.id === e.pointerId) pointer = null;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
}

function updateHud(): void {
  if (!game) return;
  const t = document.querySelector('#hud-time');
  const s = document.querySelector('#hud-score');
  const st = document.querySelector('#hud-stars');
  const cb = document.querySelector('#combo-banner');
  if (t) t.textContent = game.mode === 'dash' ? `⏱ ${Math.ceil(game.remaining)}` : '☁ Cozy';
  if (s) s.textContent = `🐾 ${game.score}`;
  if (st) st.textContent = `★ ${game.stars}`;
  if (cb) {
    if (game.combo >= 2) {
      cb.textContent = `✨ ${game.combo}x Combo!`;
      cb.classList.add('show');
    } else {
      cb.classList.remove('show');
    }
  }
}

function processEvents(): void {
  if (!game) return;
  while (game.events.length) {
    const ev = game.events.shift()!;
    if (ev.type === 'bounce') {
      audio.play(ev.platform === 'trampoline' ? 'trampoline' : ev.platform === 'pillow' ? 'pillow' : 'bounce');
    } else if (ev.type === 'flutter') {
      audio.play('flutter');
    } else if (ev.type === 'collect') {
      closet.earn(ev.stars);
      audio.play(ev.kind === 'bubble' ? 'pop' : 'collect', ev.combo);
      updateWallet();
    } else if (ev.type === 'rescue') {
      audio.play('soft');
    } else if (ev.type === 'finish') {
      closet.earn(ev.stars);
      saveProgress(true);
      audio.play('victory');
      updateWallet();
      showFinish();
    }
  }
  updateHud();
}

function showPause(): void {
  if (!game || game.finished) return;
  game.paused = true;
  pointer = null;
  modal.innerHTML = `
    <div class="overlay">
      <section class="dialog pause-dialog" role="dialog" aria-modal="true" aria-labelledby="pause-title">
        <div class="dialog-emoji" aria-hidden="true">🐾</div>
        <h2 id="pause-title">A little kitty break</h2>
        <p>Cinnamon will wait right here for you.</p>
        <button class="btn primary wide" data-action="resume">▶ Keep playing</button>
        <button class="btn secondary wide" data-action="sound">${soundIcon(closet.data.sound)} Sound ${closet.data.sound ? 'On' : 'Off'}</button>
        <button class="btn wide" data-action="room">🎀 Closet &amp; Room</button>
        <button class="btn wide" data-action="home">🏠 Living Room</button>
      </section>
    </div>`;
  modal.querySelector<HTMLButtonElement>('[data-action="resume"]')?.focus({ preventScroll: true });
}

function showFinish(): void {
  if (!game) return;
  modal.innerHTML = `
    <div class="overlay">
      <section class="dialog finish-dialog" role="dialog" aria-modal="true" aria-labelledby="finish-title">
        <div class="dialog-emoji" aria-hidden="true">🏆</div>
        <h2 id="finish-title">Purr-fect Dash!</h2>
        <p>Score <b>${game.score}</b> &bull; Earned <b>★ ${game.stars}</b></p>
        <button class="btn primary wide" data-action="dash">▶ Play Again</button>
        <button class="btn secondary wide" data-action="room">🎀 Spend Stars in Closet</button>
        <button class="btn wide" data-action="home">🏠 Back to Cinnamon</button>
      </section>
    </div>`;
  modal.querySelector<HTMLButtonElement>('[data-action="dash"]')?.focus({ preventScroll: true });
}

function resume(): void {
  if (!game || game.finished) return;
  game.paused = false;
  modal.replaceChildren();
}

app.addEventListener('click', e => {
  const btn = (e.target as HTMLElement | null)?.closest<HTMLElement>('button');
  if (!btn || parentRoot.contains(btn)) return;
  audio.unlock();

  if (btn.dataset.category) {
    category = btn.dataset.category as Category;
    renderRoom();
    return;
  }
  if (btn.dataset.item) {
    const item = ITEMS.find(i => i.id === btn.dataset.item);
    const res = closet.choose(btn.dataset.item);
    if (res === 'insufficient' && item) {
      audio.play('soft');
      toast(`Play Snack Dash to earn ${item.cost - closet.data.stars} more stars!`);
    } else if (res !== 'unknown') {
      audio.play(res === 'unlocked' ? 'unlock' : 'collect', 2);
      room.interact(null, 'head');
      updateWallet();
      renderRoom();
    }
    return;
  }
  if (btn.dataset.move && game && !game.paused && !game.finished) {
    game.stepSide(Number(btn.dataset.move) < 0 ? -1 : 1);
    processEvents();
    return;
  }
  if (btn.dataset.flutter && game && !game.paused && !game.finished) {
    game.flutter(170);
    processEvents();
    return;
  }

  switch (btn.dataset.action) {
    case 'home': go('home'); break;
    case 'room': go('room'); break;
    case 'dash': start('dash'); break;
    case 'free': start('free'); break;
    case 'feed': feedCinnamon(false); break;
    case 'pet': interact(null, false, 'head'); break;
    case 'pause': showPause(); break;
    case 'resume': resume(); break;
    case 'sound':
      closet.toggleSound();
      audio.setEnabled(closet.data.sound);
      if (closet.data.sound) audio.play('collect', 1);
      updateWallet();
      if (game?.paused) showPause();
      break;
    case 'parents':
      if (screen === 'game' && game && !game.finished) game.paused = true;
      setInert(true);
      parent.open('overview');
      break;
  }
});

document.addEventListener('keydown', e => {
  if (parent.isOpen) { parent.handleKey(e); return; }
  if (modal.children.length) {
    if (e.key === 'Escape' && game?.paused) { e.preventDefault(); resume(); }
    if (e.key === 'Tab') {
      const nodes = [...modal.querySelectorAll<HTMLElement>('button')];
      if (nodes.length) {
        const first = nodes[0], last = nodes[nodes.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    return;
  }
  if (screen !== 'game' || !game) return;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) {
    if (e.key === ' ' && e.target instanceof HTMLButtonElement) return;
    e.preventDefault();
    audio.unlock();
    if (e.key === 'ArrowLeft') game.stepSide(-1);
    if (e.key === 'ArrowRight') game.stepSide(1);
    if (e.key === 'ArrowUp' || e.key === ' ') game.flutter(170);
    processEvents();
  } else if (e.key === 'Escape' || e.key.toLowerCase() === 'p') showPause();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    processEvents();
    if (screen === 'game' && game) {
      saveProgress(false);
      if (!game.finished && !parent.isOpen) showPause();
    }
  }
});
window.addEventListener('pagehide', () => { processEvents(); saveProgress(false); });

let last = performance.now();
function frame(now: number): void {
  const dt = Math.min(1, Math.max(0, (now - last) / 1000));
  last = now;
  if (!document.hidden && !parent.isOpen) {
    if (screen === 'game' && game) {
      let remaining = dt;
      while (remaining > 0) {
        const step = Math.min(remaining, 0.1);
        game.update(step);
        remaining -= step;
      }
      if (game.events.length) processEvents();
      else updateHud();
      const canvas = document.querySelector<HTMLCanvasElement>('#game-canvas');
      if (canvas) renderGame(canvas, game, closet.data);
    } else {
      room.update(dt);
      const canvas = document.querySelector<HTMLCanvasElement>('#room-canvas');
      if (canvas) room.render(canvas, closet.data, screen === 'room');
    }
  }
  requestAnimationFrame(frame);
}

renderScreen();
requestAnimationFrame(frame);
