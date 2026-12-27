import { ParentGate } from '../parent-gate.ts';
import { friendsMarkup } from './friends.ts';

export type ParentSection = 'overview' | 'privacy' | 'support';

export const PRIVACY_HTML = `
  <h3>Privacy Policy</h3>
  <p><strong>Cinnamon's Snack Dash collects zero personal data.</strong> The game is designed for children ages 4 and up and is COPPA, Apple Kids, and Google Play Families compliant.</p>
  <ul>
    <li>No accounts, names, photos, location, contacts, or device identifiers are collected.</li>
    <li>No advertising, analytics, tracking, chat, or in-app purchases.</li>
    <li>The game works completely offline. No information is sent to Level 29 Entertainment or any third party.</li>
    <li>Stars, unlocked items, room choices, sound preference, and high scores are saved only on this device.</li>
  </ul>
  <p>Parents can erase all saved progress using the reset option in the Parent Zone, by clearing the browser's site data, or by uninstalling the app.</p>
  <p>External websites and email open only when a parent chooses a link after passing the parental gate. Those external services are separate from this offline game.</p>
`;

export const SUPPORT_HTML = `
  <h3>Support</h3>
  <p><strong>Playing:</strong> Tap a spot to move Cinnamon toward it, or swipe left and right. Swipe up for an extra flutter. Tap rainbow bubbles to pop them. Pillows give a higher bounce, and trampolines give a rainbow boost.</p>
  <p><strong>Modes:</strong> Snack Dash lasts 60 cheerful seconds. Cozy Free Play has no timer. There are no lives or penalties.</p>
  <p><strong>Closet &amp; Room:</strong> Every star is earned by playing. Spend stars on hats, outfits, toys, and room themes. Tap Cinnamon or her toys to play together.</p>
  <p><strong>One-time purchase:</strong> This is a paid app with no in-app purchases. All game items are unlocked through play.</p>
  <p><strong>Troubleshooting:</strong> Check the sound toggle on the home screen and your device volume. If progress does not save, make sure local storage is available on your device.</p>
`;

export class ParentUI {
  gate = new ParentGate();
  private root: HTMLElement;
  private onClose: () => void;
  private onReset: (() => void) | undefined;
  private section: ParentSection = 'overview';
  private confirmReset = false;
  isOpen = false;

  constructor(root: HTMLElement, onClose: () => void = () => {}, onReset?: () => void) {
    this.root = root;
    this.onClose = onClose;
    this.onReset = onReset;
    root.addEventListener('click', e => this.click(e));
  }

  open(section: ParentSection = 'overview'): void {
    this.gate.reset();
    this.section = section;
    this.confirmReset = false;
    this.isOpen = true;
    this.render();
    this.focus();
  }

  close(): void {
    this.gate.reset();
    this.isOpen = false;
    this.confirmReset = false;
    this.root.replaceChildren();
    this.onClose();
  }

  private focus(): void {
    this.root.querySelector<HTMLElement>('[data-parent="close"]')?.focus({ preventScroll: true });
  }

  handleKey(e: KeyboardEvent): void {
    if (!this.isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); this.close(); return; }
    if (e.key === 'Tab') {
      const nodes = [...this.root.querySelectorAll<HTMLElement>('button, a[href]')];
      if (!nodes.length) return;
      const first = nodes[0], last = nodes[nodes.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (!this.root.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
      return;
    }
    if (!this.gate.unlocked) {
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); this.gate.digit(e.key); this.updateEntry(); }
      else if (e.key === 'Backspace') { e.preventDefault(); this.gate.backspace(); this.updateEntry(); }
      else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement && e.target.dataset.parent === 'close')) {
        // Let focused number buttons activate normally.
        if (e.target instanceof HTMLButtonElement && e.target.dataset.parent?.startsWith('digit')) return;
        e.preventDefault(); this.gate.submit(); this.render();
      }
    }
  }

  private click(e: Event): void {
    const target = (e.target as Element | null)?.closest<HTMLElement>('[data-parent]');
    if (!target || !this.isOpen) return;
    const action = target.dataset.parent!;
    if (action === 'close') { this.close(); return; }
    if (!this.gate.unlocked) {
      if (action.startsWith('digit-')) { this.gate.digit(action.slice(6)); this.updateEntry(); }
      else if (action === 'backspace') { this.gate.backspace(); this.updateEntry(); }
      else if (action === 'clear') { this.gate.clear(); this.updateEntry(); }
      else if (action === 'submit') { this.gate.submit(); this.render(); if(this.gate.unlocked)this.focus(); }
      return;
    }
    if (action === 'privacy' || action === 'support' || action === 'overview') {
      this.section = action;
      this.confirmReset = false;
      this.render();
    } else if (action === 'reset') {
      this.confirmReset = true;
      this.render();
    } else if (action === 'cancel-reset') {
      this.confirmReset = false;
      this.render();
    } else if (action === 'confirm-reset') {
      this.onReset?.();
      this.confirmReset = false;
      this.render();
    }
  }

  private updateEntry(): void {
    const el = this.root.querySelector('#gate-answer');
    if (el) el.textContent = this.gate.entry || '—';
    const msg = this.root.querySelector('#gate-message');
    if (msg) msg.textContent = this.gate.message;
  }

  private render(): void {
    if (!this.gate.unlocked) {
      this.root.innerHTML = `
        <div class="overlay">
          <section class="dialog parent-dialog gate-dialog" role="dialog" aria-modal="true" aria-labelledby="parent-title">
            <button class="dialog-close" data-parent="close" aria-label="Close Parent Zone">✕</button>
            <div class="gate-lock" aria-hidden="true">🔒</div>
            <h2 id="parent-title">Grown-ups only</h2>
            <p>Please solve this to open the Parent Zone.</p>
            <div class="gate-question" id="gate-question">${this.gate.a} × ${this.gate.b} = ?</div>
            <output class="gate-answer" id="gate-answer" aria-live="polite" aria-label="Your answer">—</output>
            <div class="gate-message" id="gate-message" role="status"></div>
            <div class="number-pad">
              ${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-parent="digit-${n}" aria-label="${n}">${n}</button>`).join('')}
              <button data-parent="clear" aria-label="Clear answer">C</button>
              <button data-parent="digit-0" aria-label="0">0</button>
              <button data-parent="backspace" aria-label="Delete last digit">⌫</button>
            </div>
            <button class="btn primary wide" data-parent="submit">Unlock Parent Zone</button>
          </section>
        </div>`;
      return;
    }
    this.root.innerHTML = `
      <div class="overlay">
        <section class="dialog parent-dialog" role="dialog" aria-modal="true" aria-labelledby="parent-title">
          <button class="dialog-close" data-parent="close" aria-label="Close Parent Zone">✕</button>
          <h2 id="parent-title">Parent Zone</h2>
          <div class="parent-friends">${friendsMarkup()}</div>
          <img class="parent-logo" src="./level29-logo.png" alt="Level 29 ENT">
          <nav class="parent-tabs" aria-label="Parent information">
            <button data-parent="overview" class="${this.section==='overview'?'selected':''}">Overview</button>
            <button data-parent="privacy" class="${this.section==='privacy'?'selected':''}">Privacy</button>
            <button data-parent="support" class="${this.section==='support'?'selected':''}">Support</button>
          </nav>
          <div class="parent-content">
            ${this.section === 'support' ? SUPPORT_HTML : PRIVACY_HTML}
            ${this.section === 'overview' ? `<button class="text-button" data-parent="support">Read game help &amp; support</button>` : ''}
          </div>
          <div class="parent-contact">
            <strong>Level 29 Entertainment</strong>
            <span>Houston, TX</span>
            <a href="mailto:admin@level29ent.com">admin@level29ent.com</a>
            <a href="https://level29ent.com" target="_blank" rel="noopener noreferrer">https://level29ent.com</a>
          </div>
          <a class="btn primary wide" href="https://level29ent.com/beta" target="_blank" rel="noopener noreferrer">More Level 29 Games ↗</a>
          ${this.onReset ? (this.confirmReset ? `
            <div class="reset-confirm">
              <p>Erase all stars, unlocked items, and high scores on this device? This cannot be undone.</p>
              <div class="row">
                <button class="btn" data-parent="cancel-reset">Keep progress</button>
                <button class="btn danger" data-parent="confirm-reset">Erase progress</button>
              </div>
            </div>` : `<button class="text-button reset-button" data-parent="reset">Reset saved progress</button>`) : ''}
          <button class="btn wide secondary" data-parent="close">Back to Cinnamon</button>
        </section>
      </div>`;
  }
}
