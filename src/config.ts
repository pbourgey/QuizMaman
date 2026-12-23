// Tout ce qui se personnalise dans le quiz est ici.

/** Code du pays à trouver (voir `code` dans src/countries.json). */
export const ANSWER = 'NO';

export const WIN_TEXT = 'ON PART EN NORVEGE';
export const WIN_SUBTITLE = "Et tu ne t'occupes absolument de RIEN !";

/** Messages quand le mot de passe est faux : 1er essai, puis tous les suivants. */
export const WRONG_PASSWORD_FIRST = "Tu m'en vois très déçu";
export const WRONG_PASSWORD_NEXT = "NON MAIS T'ABUSES !";

const giphy = (id: string) => `https://i.giphy.com/media/${id}/giphy.webp`;

/** Le chien qui danse. */
export const WIN_GIF = giphy('ePqLcc4tCsqnDvLudl');

export interface Clue {
  hint: string;
  gif: string;
}

/**
 * Ce qui s'affiche à chaque erreur, dans l'ordre : 1re erreur, 2e erreur…
 * Une fois la liste épuisée, la dernière ligne est répétée.
 * Le code du GIF est la fin de son adresse sur giphy.com.
 */
export const CLUES: Clue[] = [
  { hint: "Nombre d'habitants : 5,6 millions. Superficie : 385 000 km²", gif: giphy('GpyS1lJXJYupG') },
  { hint: "Son plat national est un ragoût rustique d'agneau et de chou blanc mijoté", gif: giphy('fUYhyT9IjftxrxJXcE') },
  { hint: 'Là-bas, il y a une famille royale', gif: giphy('ZqlvCTNHpqrio') },
  { hint: "C'est le pays du groupe a-ha, celui de « Take On Me »", gif: giphy('O5NyCibf93upy') },
  { hint: 'On y paie en couronnes', gif: giphy('8f7PTNGIBuxSiVHmCt') },
  { hint: "C'est le pays le plus médaillé de l'histoire des Jeux d'hiver", gif: giphy('fb5lozVxhBwVFFByW8') },
  { hint: "C'est un des plus gros producteurs de saumon du monde", gif: giphy('0SVAVxeJsnJ1WRMIPX') },
  { hint: 'On y va pour voir les fjords', gif: giphy('tXL4FHPSnVJ0A') },
  { hint: 'Bon... fais un effort stp', gif: giphy('JtQc9M7l1KUGQ') },
];
