// Le scintillement du pays trouvé : un halo qui respire, un reflet qui traverse
// le pays d'un bout à l'autre et des étoiles qui s'allument sur son passage.
// Les animations sont dans styles.css et partagent la même durée.
import { svg } from './svg';

const STAR_COUNT = 8;
const STAR = 'M0,-11Q1.2,-1.2 11,0Q1.2,1.2 0,11Q-1.2,1.2 -11,0Q-1.2,-1.2 0,-11Z';

interface Point {
  x: number;
  y: number;
}

/** Des points à l'intérieur du pays, le plus loin possible les uns des autres. */
function spreadPoints(shape: SVGPathElement, box: DOMRect, count: number): Point[] {
  const root = shape.ownerSVGElement!;
  const steps = 24;
  const inside: Point[] = [];
  for (let i = 1; i < steps; i++) {
    for (let j = 1; j < steps; j++) {
      const point = root.createSVGPoint();
      point.x = box.x + (box.width * i) / steps;
      point.y = box.y + (box.height * j) / steps;
      if (shape.isPointInFill(point)) inside.push({ x: point.x, y: point.y });
    }
  }
  const chosen = inside.splice(0, 1);
  while (chosen.length < count && inside.length > 0) {
    const distance = (point: Point) => Math.min(...chosen.map(({ x, y }) => Math.hypot(point.x - x, point.y - y)));
    const farthest = inside.reduce((best, point) => (distance(point) > distance(best) ? point : best));
    chosen.push(...inside.splice(inside.indexOf(farthest), 1));
  }
  return chosen;
}

/** `shape` doit déjà être affiché, pour pouvoir mesurer sa taille. */
export function createSparkle(shape: SVGPathElement) {
  const d = shape.getAttribute('d')!;
  const box = shape.getBBox();
  const center = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const diagonal = Math.hypot(box.width, box.height);
  // Le reflet monte du coin en bas à gauche vers le coin en haut à droite.
  const angle = -Math.atan2(box.height, box.width);

  const glow = svg('path', { class: 'found-glow', d });

  const gradient = svg('linearGradient', { id: 'shine-gradient' });
  for (const [offset, opacity] of [[0, 0], [0.5, 0.95], [1, 0]]) {
    gradient.append(svg('stop', { offset, 'stop-color': '#fff', 'stop-opacity': opacity }));
  }
  const clip = svg('clipPath', { id: 'shine-clip' });
  clip.append(svg('path', { d }));
  const thickness = diagonal * 0.3;
  const band = svg('rect', {
    class: 'found-shine',
    x: -thickness / 2,
    y: -diagonal,
    width: thickness,
    height: diagonal * 2,
    fill: 'url(#shine-gradient)',
  });
  const reach = diagonal / 2 + thickness / 2;
  band.style.setProperty('--reach', `${reach}px`);
  const axis = svg('g', { transform: `translate(${center.x} ${center.y}) rotate(${(angle * 180) / Math.PI})` });
  axis.append(band);
  const shine = svg('g', { 'clip-path': 'url(#shine-clip)' });
  shine.append(gradient, clip, axis);

  const stars = svg('g', {});
  for (const { x, y } of spreadPoints(shape, box, STAR_COUNT)) {
    const place = svg('g', { transform: `translate(${x} ${y})` });
    const star = svg('path', { class: 'found-star', d: STAR });
    // Position de l'étoile sur le trajet du reflet : 0 au départ, 1 à l'arrivée.
    const along = (x - center.x) * Math.cos(angle) + (y - center.y) * Math.sin(angle);
    star.style.setProperty('--progress', ((along + reach) / (2 * reach)).toFixed(3));
    place.append(star);
    stars.append(place);
  }
  return { glow, shine, stars };
}
