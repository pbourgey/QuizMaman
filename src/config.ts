// Tout ce qui se personnalise dans le quiz est ici.

/** Code du pays à trouver (voir `code` dans src/countries.json). */
export const ANSWER = 'NO';

export const WIN_TEXT = 'ON PART EN NORVEGE';

/**
 * Indices donnés dans l'ordre, un par mauvaise réponse, du plus vague au plus évident.
 * Une fois la liste épuisée, le dernier indice est répété.
 */
export const HINTS = [
  'indice 1',
  'indice 2',
  'indice 3',
  'indice 4',
  'indice 5',
  'indice 6',
  'indice 7',
  'indice 8',
  'indice 9',
  'indice 10',
];

const giphy = (id: string) => `https://i.giphy.com/media/${id}/giphy.webp`;

/** Le chien qui danse. */
export const WIN_GIF = giphy('ePqLcc4tCsqnDvLudl');

/** GIF moqueurs, choisis sur https://giphy.com/search/mocking. */
export const WRONG_GIFS = [
  'fb5lozVxhBwVFFByW8',
  'QUXYcgCwvCm4cKcrI3',
  'APiEylXSVzGD7dSque',
  '0SVAVxeJsnJ1WRMIPX',
  'UR4VtC0c3o7wTzofD4',
  '14bCcKKEpe1qN2',
  'M8xmO5ZcLPtAY',
  '9VyYOgyR7krtIcQ4dz',
  '1rL3hRI9WdY1vDxtW5',
  '5oVt3GSJuXKP6',
  'bQdHvJhKCsqhIrULkK',
].map(giphy);
