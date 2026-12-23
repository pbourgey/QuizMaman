// Règles du quiz, sans aucun affichage.

export interface GameOptions {
  answer: string;
  hints: readonly string[];
  gifs: readonly string[];
  /** Renvoie un nombre dans [0, 1[. Remplaçable dans les tests. */
  random?: () => number;
}

export type GuessResult =
  | { kind: 'win' }
  | { kind: 'wrong'; hint: string; hintNumber: number; gif: string };

/** « Eh non, ce n'est pas la France », « Eh non, ce ne sont pas les Pays-Bas ». */
export function wrongSentence(countryName: string): string {
  const verb = countryName.startsWith('les ') ? 'ce ne sont pas' : "ce n'est pas";
  return `Eh non, ${verb} ${countryName}`;
}

export class Game {
  readonly #options: GameOptions;
  readonly #wrong = new Set<string>();
  #gifs: string[] = [];
  #lastGif = '';
  #won = false;

  constructor(options: GameOptions) {
    this.#options = options;
  }

  get won(): boolean {
    return this.#won;
  }

  /** Un pays reste jouable tant que la partie continue et qu'il n'a pas déjà été essayé. */
  canGuess(code: string): boolean {
    return !this.#won && !this.#wrong.has(code);
  }

  /** Renvoie `null` si ce pays n'est plus jouable. */
  guess(code: string): GuessResult | null {
    if (!this.canGuess(code)) return null;
    if (code === this.#options.answer) {
      this.#won = true;
      return { kind: 'win' };
    }
    this.#wrong.add(code);
    const { hints } = this.#options;
    const hintNumber = Math.min(this.#wrong.size, hints.length);
    return { kind: 'wrong', hint: hints[hintNumber - 1], hintNumber, gif: this.#takeGif() };
  }

  /** Le GIF de la prochaine mauvaise réponse, pour le charger à l'avance. */
  peekGif(): string {
    if (this.#gifs.length === 0) this.#shuffleGifs();
    return this.#gifs[this.#gifs.length - 1];
  }

  #takeGif(): string {
    const gif = this.peekGif();
    this.#gifs.pop();
    this.#lastGif = gif;
    return gif;
  }

  /** Tous les GIF passent une fois avant de revenir, et jamais deux fois de suite. */
  #shuffleGifs(): void {
    const random = this.#options.random ?? Math.random;
    const gifs = [...this.#options.gifs];
    for (let i = gifs.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [gifs[i], gifs[j]] = [gifs[j], gifs[i]];
    }
    if (gifs.length > 1 && gifs[gifs.length - 1] === this.#lastGif) gifs.unshift(gifs.pop()!);
    this.#gifs = gifs;
  }
}
