const crypto = require('node:crypto');

// Question du passage, fabriquée automatiquement à partir des fiches des stands (rien à saisir pour les occupants) :
// une seule (deux décourageaient les joueurs), « Lequel de ces produits trouve-t-on sur ce stand ? » ou la même chose
// pour les services, au hasard parmi ce que la fiche renseigne. La bonne réponse vient
// de la fiche du stand, les autres choix des fiches des autres stands. Chaque question finit par « Aucune de ces
// réponses » (valeur vide) : c'est la bonne réponse quand le stand n'a ni produit ni service sur sa fiche.
const KINDS = ['products', 'services'];
const NONE = '';
const MAX_LENGTH = 90;
const DISTRACTORS = 2;

// Une entrée par ligne sur la fiche, avec ou sans tiret ; les lignes trop longues ne font pas de bons choix.
const itemsOf = (text) => String(text || '')
  .split(/\r?\n/)
  .map((line) => line.replace(/^\s*[-•*]\s*/, '').replace(/[.;]\s*$/, '').trim())
  .filter((line) => line.length > 1);

const usable = (items) => {
  const short = items.filter((item) => item.length <= MAX_LENGTH);
  return short.length ? short : items.map((item) => `${item.slice(0, MAX_LENGTH - 1)}…`);
};

const normalize = (value) => value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();

const pick = (list, count, randomIndex) => {
  const pool = [...list];
  const chosen = [];
  while (pool.length && chosen.length < count) chosen.push(pool.splice(randomIndex(pool.length), 1)[0]);
  return chosen;
};

// Une question sur un genre (produits ou services). `stands` : tous les stands (pour les mauvais choix).
const questionFor = (stand, stands, kind, randomIndex) => {
  const own = usable(itemsOf(stand[kind]));
  const ownKeys = new Set(itemsOf(stand[kind]).map(normalize));
  const others = (sameKind) => [...new Map(stands
    .filter((other) => other.id !== stand.id)
    .flatMap((other) => usable(itemsOf(other[sameKind])))
    .filter((item) => !ownKeys.has(normalize(item)))
    .map((item) => [normalize(item), item])).values()];

  const correct = own.length ? own[randomIndex(own.length)] : NONE;
  const needed = correct === NONE ? DISTRACTORS + 1 : DISTRACTORS;
  // Pas assez de choix du même genre chez les autres stands : on complète avec l'autre genre.
  let pool = others(kind);
  if (pool.length < needed) pool = [...pool, ...others(kind === 'products' ? 'services' : 'products')];
  const wrong = pick(pool, needed, randomIndex);
  const choices = pick(correct === NONE ? wrong : [correct, ...wrong], Infinity, randomIndex);
  const options = [...choices, NONE];
  return { kind, options, answer: options.indexOf(correct) };
};

// La question d'un stand : produits ou services, au hasard parmi ce que sa fiche renseigne ; fiche vide : les produits,
// avec « Aucune de ces réponses » pour bonne réponse.
const buildQuiz = (stand, stands, randomIndex = crypto.randomInt) => {
  const filled = KINDS.filter((kind) => itemsOf(stand[kind]).length);
  const kind = filled.length > 1 ? filled[randomIndex(filled.length)] : filled[0] || KINDS[0];
  return [questionFor(stand, stands, kind, randomIndex)];
};

module.exports = { buildQuiz, itemsOf, NONE };
