// Le popup de réponse, avec ses confettis.
import confetti from 'canvas-confetti';
import { byId } from './dom';

export interface PopupContent {
  gif: string;
  gifAlt: string;
  /** Affiché si le GIF ne se charge pas. */
  fallback: string;
  title: string;
  subtitle?: string;
  hint?: string;
  button: string;
  celebrate?: boolean;
}

const COLORS = ['#e5322d', '#ffffff', '#1f4e9e', '#ffc629', '#2fae66'];

export class Popup {
  readonly #dialog = byId<HTMLDialogElement>('popup');
  readonly #image = byId<HTMLImageElement>('popup-gif');
  readonly #title = byId('popup-title');
  readonly #subtitle = byId('popup-subtitle');
  readonly #hint = byId('popup-hint');
  readonly #close = byId<HTMLButtonElement>('popup-close');
  // Le canevas est dans le popup : ailleurs, les confettis passeraient derrière.
  readonly #fire = confetti.create(byId<HTMLCanvasElement>('confetti'), { resize: true });
  #timers: number[] = [];

  constructor() {
    this.#close.addEventListener('click', () => this.#dialog.close());
    this.#dialog.addEventListener('close', () => {
      // L'événement arrive après la fermeture : le popup a pu être rouvert entre-temps.
      if (!this.#dialog.open) this.#stopConfetti();
    });
    const frame = this.#image.parentElement!;
    this.#image.addEventListener('load', () => {
      const { naturalWidth: width, naturalHeight: height } = this.#image;
      frame.style.setProperty('--gif-ratio', String(width / height));
      frame.classList.remove('is-loading');
    });
    this.#image.addEventListener('error', () => {
      frame.classList.remove('is-loading');
      frame.classList.add('is-broken');
    });
  }

  open(content: PopupContent): void {
    const frame = this.#image.parentElement!;
    frame.classList.remove('is-broken');
    frame.classList.add('is-loading');
    frame.dataset.fallback = content.fallback;
    this.#image.alt = content.gifAlt;
    this.#image.src = content.gif;
    this.#title.textContent = content.title;
    this.#subtitle.textContent = content.subtitle ?? '';
    this.#subtitle.hidden = !content.subtitle;
    this.#hint.textContent = content.hint ?? '';
    this.#hint.parentElement!.hidden = !content.hint;
    this.#close.textContent = content.button;
    this.#dialog.classList.toggle('is-win', content.celebrate === true);
    this.#dialog.showModal();
    this.#close.focus({ preventScroll: true });
    if (content.celebrate) this.#startConfetti();
  }

  #startConfetti(): void {
    const burst = (options: confetti.Options) =>
      void this.#fire({ colors: COLORS, ticks: 320, disableForReducedMotion: false, ...options });

    // L'explosion, au centre…
    burst({ particleCount: 320, spread: 360, startVelocity: 60, origin: { x: 0.5, y: 0.45 }, scalar: 1.2 });
    burst({ particleCount: 160, spread: 120, startVelocity: 80, origin: { x: 0.5, y: 0.6 } });
    // … puis des salves depuis les deux côtés.
    for (let i = 0; i < 10; i++) {
      this.#timers.push(
        window.setTimeout(() => {
          burst({ particleCount: 45, angle: 60, spread: 65, startVelocity: 65, origin: { x: 0, y: 0.75 } });
          burst({ particleCount: 45, angle: 120, spread: 65, startVelocity: 65, origin: { x: 1, y: 0.75 } });
        }, 350 + i * 400),
      );
    }
  }

  #stopConfetti(): void {
    this.#timers.forEach((timer) => window.clearTimeout(timer));
    this.#timers = [];
    this.#fire.reset();
  }
}
