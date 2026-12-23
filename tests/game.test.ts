import { describe, expect, it } from 'vitest';
import { Game, wrongSentence } from '../src/game';

const create = () => new Game({ answer: 'NO', hints: ['a', 'b', 'c'], gifs: ['1', '2', '3'] });

describe('Game', () => {
  it('donne les indices dans l’ordre, puis répète le dernier', () => {
    const game = create();
    const hints = ['SE', 'FI', 'DK', 'FR'].map((code) => {
      const result = game.guess(code);
      return result?.kind === 'wrong' ? [result.hint, result.hintNumber] : null;
    });
    expect(hints).toEqual([['a', 1], ['b', 2], ['c', 3], ['c', 3]]);
  });

  it('refuse un pays déjà essayé sans consommer d’indice', () => {
    const game = create();
    game.guess('SE');
    expect(game.canGuess('SE')).toBe(false);
    expect(game.guess('SE')).toBeNull();
    expect(game.guess('FI')).toMatchObject({ hint: 'b' });
  });

  it('bloque toute la carte une fois le bon pays trouvé', () => {
    const game = create();
    expect(game.guess('NO')).toEqual({ kind: 'win' });
    expect(game.won).toBe(true);
    expect(game.canGuess('FR')).toBe(false);
    expect(game.guess('FR')).toBeNull();
  });

  it('montre tous les GIF avant d’en répéter un, jamais deux fois de suite', () => {
    for (let run = 0; run < 50; run++) {
      const game = create();
      const gifs = Array.from({ length: 9 }, (_, i) => {
        const next = game.peekGif();
        const result = game.guess(`pays-${i}`);
        expect(result).toMatchObject({ gif: next });
        return next;
      });
      expect(new Set(gifs.slice(0, 3)).size).toBe(3);
      gifs.slice(1).forEach((gif, i) => expect(gif).not.toBe(gifs[i]));
    }
  });
});

describe('wrongSentence', () => {
  it('accorde la phrase avec le nom du pays', () => {
    expect(wrongSentence('la France')).toBe("Eh non, ce n'est pas la France");
    expect(wrongSentence('les Pays-Bas')).toBe('Eh non, ce ne sont pas les Pays-Bas');
  });
});
