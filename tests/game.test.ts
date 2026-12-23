import { describe, expect, it } from 'vitest';
import { Game, wrongSentence } from '../src/game';

const CLUES = [
  { hint: 'a', gif: '1' },
  { hint: 'b', gif: '2' },
  { hint: 'c', gif: '3' },
];
const create = () => new Game('NO', CLUES);

describe('Game', () => {
  it('donne les indices et leurs GIF dans l’ordre, puis répète le dernier', () => {
    const game = create();
    const results = ['SE', 'FI', 'DK', 'FR'].map((code) => {
      const next = game.nextClue;
      expect(game.guess(code)).toEqual({ kind: 'wrong', ...next });
      return next;
    });
    expect(results).toEqual([CLUES[0], CLUES[1], CLUES[2], CLUES[2]]);
  });

  it('refuse un pays déjà essayé sans consommer d’indice', () => {
    const game = create();
    game.guess('SE');
    expect(game.canGuess('SE')).toBe(false);
    expect(game.guess('SE')).toBeNull();
    expect(game.guess('FI')).toMatchObject({ hint: 'b', gif: '2' });
  });

  it('bloque toute la carte une fois le bon pays trouvé', () => {
    const game = create();
    expect(game.guess('NO')).toEqual({ kind: 'win' });
    expect(game.canGuess('FR')).toBe(false);
    expect(game.guess('FR')).toBeNull();
  });
});

describe('wrongSentence', () => {
  it('accorde la phrase avec le nom du pays', () => {
    expect(wrongSentence('la France')).toBe("Eh non, ce n'est pas la France");
    expect(wrongSentence('les Pays-Bas')).toBe('Eh non, ce ne sont pas les Pays-Bas');
  });
});
