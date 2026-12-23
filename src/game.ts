// Règles du quiz, sans aucun affichage.

import type { Clue } from './config';

export type GuessResult = { kind: 'win' } | ({ kind: 'wrong' } & Clue);

/** « Eh non, ce n'est pas la France », « Eh non, ce ne sont pas les Pays-Bas ». */
export function wrongSentence(countryName: string): string {
  const verb = countryName.startsWith('les ') ? 'ce ne sont pas' : "ce n'est pas";
  return `Eh non, ${verb} ${countryName}`;
}

export class Game {
  readonly #answer: string;
  readonly #clues: readonly Clue[];
  readonly #wrong = new Set<string>();
  #won = false;
  #continued = false;

  constructor(answer: string, clues: readonly Clue[]) {
    this.#answer = answer;
    this.#clues = clues;
  }

  /** L'indice et le GIF de la prochaine erreur. Le dernier est répété une fois la liste épuisée. */
  get nextClue(): Clue {
    return this.#clues[Math.min(this.#wrong.size, this.#clues.length - 1)];
  }

  /** Un pays reste jouable tant que la partie continue et qu'il n'a pas déjà été essayé. */
  canGuess(code: string): boolean {
    if (this.#won && (!this.#continued || code === this.#answer)) return false;
    return !this.#wrong.has(code);
  }

  /** Après la victoire, permet d'essayer les pays restants pour voir les autres GIF. */
  continueAfterWin(): void {
    this.#continued = true;
  }

  /** Renvoie `null` si ce pays n'est plus jouable. */
  guess(code: string): GuessResult | null {
    if (!this.canGuess(code)) return null;
    if (code === this.#answer) {
      this.#won = true;
      return { kind: 'win' };
    }
    const clue = this.nextClue;
    this.#wrong.add(code);
    return { kind: 'wrong', ...clue };
  }
}
