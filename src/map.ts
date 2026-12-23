// La carte interactive.
//
// Deux calques superposés : les pays visibles, qui grossissent, et des zones
// invisibles qui reçoivent la souris. Comme ces zones ne bougent pas, un pays
// qui grossit ne vole jamais la souris à son voisin.
import data from './countries.json';
import { createSparkle } from './sparkle';
import { svg } from './svg';

export type Country = (typeof data.countries)[number];

/** Les petits pays grossissent beaucoup plus que les grands. */
function growthOf(country: Country): number {
  if (country.dot) return 2.6;
  return Math.min(2.6, Math.max(1.05, 1 + 24 / Math.sqrt(country.area)));
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export class WorldMap {
  readonly #root: HTMLElement;
  readonly #shapes = new Map<string, SVGPathElement>();
  readonly #zones = new Map<string, SVGPathElement>();
  readonly #shapeLayer = svg('g', {});
  /** Le pays trouvé, toujours au-dessus des autres, même quand ils grossissent. */
  readonly #foundLayer = svg('g', { class: 'found' });
  readonly #label = document.createElement('div');
  readonly #onPick: (country: Country) => void;
  /** Pays qui ne réagissent plus : les erreurs et le pays trouvé. */
  readonly #disabled = new Set<string>();
  #hovered: string | null = null;
  #locked = false;

  constructor(root: HTMLElement, onPick: (country: Country) => void) {
    this.#root = root;
    this.#onPick = onPick;

    const image = svg('svg', { viewBox: `0 0 ${data.width} ${data.height}`, role: 'group', 'aria-label': 'Carte des pays' });
    image.append(svg('path', { class: 'graticule', d: data.graticule }));
    for (const d of data.inert) image.append(svg('path', { class: 'inert', d }));

    const zoneLayer = svg('g', { class: 'zones' });
    for (const country of data.countries) {
      const shape = svg('path', { class: `country color-${country.color}`, d: country.d });
      shape.style.transformOrigin = `${country.cx}px ${country.cy}px`;
      shape.style.setProperty('--grow', growthOf(country).toFixed(3));
      this.#shapes.set(country.code, shape);
      this.#shapeLayer.append(shape);
      zoneLayer.append(this.#createZone(country));
    }
    image.append(this.#shapeLayer, this.#foundLayer, zoneLayer);

    this.#label.className = 'map-label';
    this.#label.hidden = true;
    this.#label.setAttribute('aria-hidden', 'true');
    root.append(image);
    document.body.append(this.#label);
  }

  /** Le pays passe en rouge et ne réagit plus. */
  markWrong(code: string): void {
    this.#shapes.get(code)?.classList.add('is-wrong');
    this.#disable(code);
  }

  /** Le pays gagnant se met à scintiller et toute la carte se fige. */
  markFound(code: string): void {
    this.#disable(code);
    this.#setLocked(true);
    const shape = this.#shapes.get(code);
    if (!shape) return;
    shape.classList.add('is-found');
    const { glow, shine, stars } = createSparkle(shape);
    this.#foundLayer.append(glow, shape, shine, stars);
  }

  /** Rend la carte à nouveau jouable, sauf les erreurs et le pays trouvé. */
  unlock(): void {
    this.#setLocked(false);
  }

  #createZone(country: Country): SVGPathElement {
    const zone = svg('path', { class: 'zone', d: country.d, role: 'button', tabindex: 0, 'aria-label': capitalize(country.name) });
    // Une marge invisible aide à viser les tout petits pays.
    if (country.dot) zone.style.strokeWidth = '10px';
    else if (country.area < 400) zone.style.strokeWidth = '6px';
    this.#zones.set(country.code, zone);

    zone.addEventListener('pointerenter', (event) => {
      this.#enter(country);
      this.#moveLabel(event.clientX, event.clientY);
    });
    zone.addEventListener('pointermove', (event) => this.#moveLabel(event.clientX, event.clientY));
    zone.addEventListener('pointerleave', () => this.#leave());
    zone.addEventListener('focus', () => {
      if (!zone.matches(':focus-visible')) return;
      this.#enter(country);
      const box = zone.getBoundingClientRect();
      this.#moveLabel(box.left + box.width / 2, box.top + box.height / 2);
    });
    zone.addEventListener('blur', () => this.#leave());
    zone.addEventListener('click', () => this.#pick(country));
    zone.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      this.#pick(country);
    });
    return zone;
  }

  #isDisabled(code: string): boolean {
    return this.#locked || this.#disabled.has(code);
  }

  #disable(code: string): void {
    if (this.#hovered === code) this.#leave();
    this.#disabled.add(code);
    this.#updateZone(code);
  }

  #setLocked(locked: boolean): void {
    this.#leave();
    this.#locked = locked;
    this.#root.classList.toggle('is-locked', locked);
    for (const code of this.#zones.keys()) this.#updateZone(code);
  }

  #updateZone(code: string): void {
    const zone = this.#zones.get(code);
    const disabled = this.#isDisabled(code);
    zone?.setAttribute('aria-disabled', String(disabled));
    zone?.setAttribute('tabindex', disabled ? '-1' : '0');
  }

  #pick(country: Country): void {
    if (this.#isDisabled(country.code)) return;
    this.#leave();
    this.#onPick(country);
  }

  #enter(country: Country): void {
    this.#leave();
    if (this.#isDisabled(country.code)) return;
    this.#hovered = country.code;
    const shape = this.#shapes.get(country.code)!;
    // Passe au premier plan. La lecture de la mise en page relance l'animation
    // après le déplacement dans le document.
    this.#shapeLayer.append(shape);
    shape.getBoundingClientRect();
    shape.classList.add('is-hovered');
    this.#label.textContent = capitalize(country.name);
    this.#label.hidden = false;
  }

  #leave(): void {
    if (this.#hovered) this.#shapes.get(this.#hovered)?.classList.remove('is-hovered');
    this.#hovered = null;
    this.#label.hidden = true;
  }

  #moveLabel(x: number, y: number): void {
    if (this.#label.hidden) return;
    const { offsetWidth: width, offsetHeight: height } = this.#label;
    const left = Math.min(Math.max(8, x - width / 2), window.innerWidth - width - 8);
    const top = y - height - 18 < 8 ? y + 26 : y - height - 18;
    this.#label.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  }
}
