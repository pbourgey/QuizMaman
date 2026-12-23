import { describe, expect, it } from 'vitest';
import { ANSWER, CLUES } from '../src/config';
import data from '../src/countries.json';

describe('données du quiz', () => {
  it('contient le pays à trouver', () => {
    expect(data.countries.find(({ code }) => code === ANSWER)?.name).toBe('la Norvège');
  });

  it('a des pays uniques, tous avec un tracé et un centre dans le cadre', () => {
    const { countries, width, height } = data;
    expect(new Set(countries.map(({ code }) => code)).size).toBe(countries.length);
    expect(new Set(countries.map(({ name }) => name)).size).toBe(countries.length);
    for (const { name, d, cx, cy } of countries) {
      expect(d, name).toMatch(/^M/);
      expect(cx >= 0 && cx <= width && cy >= 0 && cy <= height, name).toBe(true);
    }
  });

  it('a un indice et un GIF pour chaque erreur', () => {
    expect(CLUES).toHaveLength(9);
    for (const { hint, gif } of CLUES) {
      expect(hint).not.toBe('');
      expect(gif).toMatch(/^https:\/\/i\.giphy\.com\/media\/\w+\/giphy\.webp$/);
    }
  });
});
