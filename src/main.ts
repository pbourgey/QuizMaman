import '@fontsource/shrikhand/latin-400.css';
import '@fontsource-variable/figtree/wght.css';
import './styles.css';
import { ANSWER, CLUES, WIN_GIF, WIN_SUBTITLE, WIN_TEXT } from './config';
import { byId } from './dom';
import { Game, wrongSentence } from './game';
import { initHome } from './home';
import { WorldMap, type Country } from './map';
import { Popup } from './popup';

const game = new Game(ANSWER, CLUES);
const popup = new Popup();
const map = new WorldMap(byId('map'), guess);

const moreGifs = byId<HTMLButtonElement>('more-gifs');
moreGifs.addEventListener('click', () => {
  game.continueAfterWin();
  map.unlock();
  moreGifs.hidden = true;
  byId('quiz').focus({ preventScroll: true });
});

const preload = (url: string) => {
  new Image().src = url;
};

function guess(country: Country): void {
  const result = game.guess(country.code);
  if (!result) return;
  if (result.kind === 'win') {
    map.markFound(country.code);
    byId('quiz-help').hidden = true;
    moreGifs.hidden = false;
    popup.open({
      gif: WIN_GIF,
      gifAlt: 'Un chien debout sur ses pattes arrière qui danse',
      fallback: '🐕',
      title: WIN_TEXT,
      subtitle: WIN_SUBTITLE,
      button: 'Youpi',
      celebrate: true,
    });
    return;
  }
  map.markWrong(country.code);
  popup.open({
    gif: result.gif,
    gifAlt: 'GIF moqueur',
    fallback: '😜',
    title: wrongSentence(country.name),
    hint: result.hint,
    button: 'Choisir un meilleur pays',
  });
  preload(game.nextClue.gif);
}

/** Sur un écran étroit, la carte dépasse et défile : on la centre sur l'Europe. */
function centerMap(): void {
  const scroller = byId('map').parentElement!;
  scroller.scrollLeft = scroller.scrollWidth * 0.32 - scroller.clientWidth / 2;
}

void initHome(() => {
  const quiz = byId('quiz');
  quiz.inert = false;
  quiz.focus({ preventScroll: true });
  centerMap();
  preload(WIN_GIF);
  preload(game.nextClue.gif);
});
