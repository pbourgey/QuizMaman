// Fabrique src/countries.json : le tracé des pays, dans le même cadrage que la
// capture Google Maps d'origine (1816 × 962 px, projection Mercator).
// À relancer avec `npm run carte` après une modification de ce fichier.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { geoContains, geoGraticule, geoMercator, geoPath } from 'd3-geo';
import { feature, mergeArcs, neighbors } from 'topojson-client';

const WIDTH = 1816;
const HEIGHT = 962;
// Valeurs calées sur les frontières visibles dans la capture.
const PIXELS_PER_DEGREE = 13.158;
const ORIGIN = [430, 1250];

const COLOR_COUNT = 6;
/** En dessous de cette taille (en pixels), un pays est dessiné comme un point. */
const DOT_THRESHOLD = 8;
const DOT_RADIUS = 3.4;

// Code numérique ISO → [code court, nom avec son article].
const COUNTRIES = {
  '004': ['AF', "l'Afghanistan"], '008': ['AL', "l'Albanie"], '012': ['DZ', "l'Algérie"],
  '276': ['DE', "l'Allemagne"], '020': ['AD', 'Andorre'], '682': ['SA', "l'Arabie saoudite"],
  '051': ['AM', "l'Arménie"], '040': ['AT', "l'Autriche"], '031': ['AZ', "l'Azerbaïdjan"],
  '048': ['BH', 'Bahreïn'], '050': ['BD', 'le Bangladesh'], '056': ['BE', 'la Belgique'],
  '064': ['BT', 'le Bhoutan'], '112': ['BY', 'la Biélorussie'], '104': ['MM', 'la Birmanie'],
  '070': ['BA', 'la Bosnie-Herzégovine'], '100': ['BG', 'la Bulgarie'], '156': ['CN', 'la Chine'],
  '196': ['CY', 'Chypre'], '191': ['HR', 'la Croatie'], '208': ['DK', 'le Danemark'],
  '818': ['EG', "l'Égypte"], '784': ['AE', 'les Émirats arabes unis'], '724': ['ES', "l'Espagne"],
  '233': ['EE', "l'Estonie"], '246': ['FI', 'la Finlande'], '250': ['FR', 'la France'],
  '268': ['GE', 'la Géorgie'], '300': ['GR', 'la Grèce'], '304': ['GL', 'le Groenland'],
  '348': ['HU', 'la Hongrie'], '234': ['FO', 'les îles Féroé'], '356': ['IN', "l'Inde"],
  '368': ['IQ', "l'Irak"], '364': ['IR', "l'Iran"], '372': ['IE', "l'Irlande"],
  '352': ['IS', "l'Islande"], '376': ['IL', 'Israël'], '380': ['IT', "l'Italie"],
  '400': ['JO', 'la Jordanie'], '398': ['KZ', 'le Kazakhstan'], '417': ['KG', 'le Kirghizistan'],
  Kosovo: ['XK', 'le Kosovo'], '414': ['KW', 'le Koweït'], '418': ['LA', 'le Laos'],
  '428': ['LV', 'la Lettonie'], '422': ['LB', 'le Liban'], '434': ['LY', 'la Libye'],
  '438': ['LI', 'le Liechtenstein'], '440': ['LT', 'la Lituanie'], '442': ['LU', 'le Luxembourg'],
  '807': ['MK', 'la Macédoine du Nord'], '466': ['ML', 'le Mali'], '470': ['MT', 'Malte'],
  '504': ['MA', 'le Maroc'], '478': ['MR', 'la Mauritanie'], '498': ['MD', 'la Moldavie'],
  '492': ['MC', 'Monaco'], '496': ['MN', 'la Mongolie'], '499': ['ME', 'le Monténégro'],
  '524': ['NP', 'le Népal'], '562': ['NE', 'le Niger'], '578': ['NO', 'la Norvège'],
  '512': ['OM', 'Oman'], '860': ['UZ', "l'Ouzbékistan"], '586': ['PK', 'le Pakistan'],
  '275': ['PS', 'la Palestine'], '528': ['NL', 'les Pays-Bas'], '616': ['PL', 'la Pologne'],
  '620': ['PT', 'le Portugal'], '634': ['QA', 'le Qatar'], '642': ['RO', 'la Roumanie'],
  '826': ['GB', 'le Royaume-Uni'], '643': ['RU', 'la Russie'], '732': ['EH', 'le Sahara occidental'],
  '674': ['SM', 'Saint-Marin'], '688': ['RS', 'la Serbie'], '703': ['SK', 'la Slovaquie'],
  '705': ['SI', 'la Slovénie'], '729': ['SD', 'le Soudan'], '752': ['SE', 'la Suède'],
  '756': ['CH', 'la Suisse'], '760': ['SY', 'la Syrie'], '762': ['TJ', 'le Tadjikistan'],
  '148': ['TD', 'le Tchad'], '203': ['CZ', 'la Tchéquie'], '788': ['TN', 'la Tunisie'],
  '795': ['TM', 'le Turkménistan'], '792': ['TR', 'la Turquie'], '804': ['UA', "l'Ukraine"],
  '336': ['VA', 'le Vatican'], '704': ['VN', 'le Viêt Nam'],
};

// Territoires dessinés avec le pays auquel ils sont rattachés dans le quiz.
const ATTACHED = {
  '248': '246', // Åland → Finlande
  '831': '826', '832': '826', '833': '826', // Guernesey, Jersey, île de Man → Royaume-Uni
  'N. Cyprus': '196',
};
// Territoires dessinés mais non cliquables (zones sans pays reconnu).
const INERT = new Set(['Siachen Glacier']);

const require = createRequire(import.meta.url);
const world = JSON.parse(readFileSync(require.resolve('world-atlas/countries-50m.json'), 'utf8'));
const geometries = world.objects.countries.geometries;
const keyOf = (geometry) => geometry.id ?? geometry.properties.name;
const polygonsOf = (geometry) =>
  geometry.type === 'Polygon' ? [geometry.arcs] : geometry.type === 'MultiPolygon' ? geometry.arcs : [];

const projection = geoMercator()
  .scale((PIXELS_PER_DEGREE * 180) / Math.PI)
  .translate(ORIGIN)
  .clipExtent([[0, 0], [WIDTH, HEIGHT]]);
const path = geoPath(projection).digits(1);

// Regroupe les polygones par pays du quiz.
const groups = new Map();
const add = (key, polygon) => groups.set(key, [...(groups.get(key) ?? []), polygon]);
for (const geometry of geometries) {
  const key = keyOf(geometry);
  for (const polygon of polygonsOf(geometry)) {
    // La source rattache la Crimée à la Russie ; on suit le droit international.
    const isCrimea =
      key === '643' && geoContains(feature(world, { type: 'Polygon', arcs: polygon }), [34.1, 45.2]);
    add(isCrimea ? '804' : (ATTACHED[key] ?? key), polygon);
  }
}

// Pays voisins, pour ne pas donner la même couleur à deux pays qui se touchent.
const adjacency = new Map();
neighbors(geometries).forEach((list, index) => {
  const from = ATTACHED[keyOf(geometries[index])] ?? keyOf(geometries[index]);
  for (const other of list) {
    const to = ATTACHED[keyOf(geometries[other])] ?? keyOf(geometries[other]);
    if (to !== from) adjacency.set(from, new Set([...(adjacency.get(from) ?? []), to]));
  }
});

const round = (value) => Math.round(value * 10) / 10;
const inert = [];
const countries = [];

for (const [key, polygons] of groups) {
  const shape = mergeArcs(world, [{ type: 'MultiPolygon', arcs: polygons }]);
  const geo = feature(world, shape).geometry;
  let d = path(geo);
  if (!d) continue;
  if (INERT.has(key)) {
    inert.push(d);
    continue;
  }
  const entry = COUNTRIES[key];
  if (!entry) throw new Error(`Pays visible mais sans nom français : ${key}`);

  const parts = geo.coordinates
    .map((coordinates) => ({ type: 'Polygon', coordinates }))
    .map((part) => ({ part, area: path.area(part) }))
    .sort((a, b) => b.area - a.area);
  const main = parts[0].part;
  const [cx, cy] = path.centroid(main);
  const area = parts.reduce((sum, { area }) => sum + area, 0);
  const [[x0, y0], [x1, y1]] = path.bounds(main);
  const touchesEdge = x0 <= 0 || y0 <= 0 || x1 >= WIDTH || y1 >= HEIGHT;
  const dot = !touchesEdge && Math.max(x1 - x0, y1 - y0) < DOT_THRESHOLD;
  if (dot) {
    const r = DOT_RADIUS;
    d = `M${round(cx - r)},${round(cy)}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z`;
  }
  countries.push({ key, code: entry[0], name: entry[1], d, cx: round(cx), cy: round(cy), area: Math.round(area), dot });
}

// Les grands pays d'abord : les petits sont dessinés, et cliquables, par-dessus.
countries.sort((a, b) => b.area - a.area);

const colors = new Map();
const usage = new Array(COLOR_COUNT).fill(0);
for (const { key } of countries) {
  const taken = new Set([...(adjacency.get(key) ?? [])].map((other) => colors.get(other)));
  const free = usage.map((count, color) => ({ count, color })).filter(({ color }) => !taken.has(color));
  const { color } = free.sort((a, b) => a.count - b.count)[0];
  colors.set(key, color);
  usage[color] += 1;
}

const output = {
  width: WIDTH,
  height: HEIGHT,
  graticule: path(geoGraticule().step([10, 10])()),
  inert,
  countries: countries.map(({ key, ...country }) => ({ ...country, color: colors.get(key) })),
};
writeFileSync(new URL('../src/countries.json', import.meta.url), `${JSON.stringify(output)}\n`);
console.log(`${countries.length} pays écrits dans src/countries.json`);
