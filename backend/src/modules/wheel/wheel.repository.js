const { Op } = require('sequelize');
const { sequelize, WheelSegment, WheelCode, WheelPlay, User, ChallengePassport, InvestorRequest } = require('../../models');

const segmentOrder = [['position', 'ASC'], ['createdAt', 'ASC']];

// Liste toutes les cases de la roue, actives ou non, pour l'administration.
const findSegments = () => WheelSegment.findAll({ order: segmentOrder });

// Liste les cases actives en les verrouillant le temps d'un tirage.
const findActiveSegmentsForUpdate = (transaction) => WheelSegment.findAll({
  where: { isActive: true },
  order: segmentOrder,
  transaction,
  lock: transaction.LOCK.UPDATE,
});

// Liste les cases actives pour l'affichage public.
const findActiveSegments = () => WheelSegment.findAll({ where: { isActive: true }, order: segmentOrder });

const findSegmentById = (id) => WheelSegment.findByPk(id);

// Donne la position suivant la dernière case, pour ajouter une case en fin de roue.
const nextPosition = async () => ((await WheelSegment.max('position')) || 0) + 1;

const createSegment = (values) => WheelSegment.create(values);

const updateSegment = (segment, values) => segment.update(values);

const removeSegment = (segment) => segment.destroy();

// Compte un lot de plus comme gagné, dans la transaction du tirage.
const recordAward = (segment, transaction) => segment.increment('awarded', { by: 1, transaction });

// Rend au stock un lot gagné dont la partie est supprimée sans que le lot ait été remis.
const releaseAward = (segmentId, transaction) => WheelSegment.decrement('awarded', { by: 1, where: { id: segmentId, awarded: { [Op.gt]: 0 } }, transaction });

const removePlay = (play, transaction) => play.destroy({ transaction });

// Retrouve le joueur identifié à partir de son lien personnel, verrouillé le temps d'un tirage : deux appuis rapides
// ne peuvent pas jouer le même dernier tour.
const findPlayerForUpdate = (token, transaction) => ChallengePassport.findOne({
  where: { token },
  attributes: ['id', 'email', 'phone'],
  transaction,
  lock: transaction.LOCK.UPDATE,
});

// La personne : ce joueur, et tout autre joueur identifié avec le même e-mail ou téléphone.
const samePerson = (passport) => {
  const same = [{ id: passport.id }];
  if (passport.email) same.push({ email: passport.email });
  if (passport.phone) same.push({ phone: passport.phone });
  return { [Op.or]: same };
};

// Tours déjà joués par la personne, avec le résultat, le code et la remise de chaque tour : un lot pas encore
// récupéré bloque la roue, un lot récupéré au comptoir donne un tour de plus.
const findPlayerPlays = (passport, transaction) => {
  const same = samePerson(passport);
  return WheelPlay.findAll({
    attributes: ['id', 'resultKind', 'resultLabel', 'playedAt', 'claimedAt'],
    include: [
      { model: ChallengePassport, as: 'player', attributes: [], required: true, where: same },
      { model: WheelCode, as: 'wheelCode', attributes: ['code'] },
    ],
    order: [['playedAt', 'ASC']],
    transaction,
  });
};

// Récompenses du Défi déjà récupérées au comptoir par la personne : chacune donne un tour de roue de plus.
const countRedeemedRewards = (passport, transaction) => ChallengePassport.count({ where: { [Op.and]: [samePerson(passport), { status: 'redeemed' }] }, transaction });

// Guichets de l'API-ZF où la personne a laissé son projet depuis le site (demande envoyée de ce téléphone, ou avec le même
// e-mail ou téléphone) : chaque guichet donne un tour de roue de plus, une fois.
const countGuichetProjects = async (passport, transaction) => {
  const players = await ChallengePassport.findAll({ where: samePerson(passport), attributes: ['id', 'email', 'phone'], transaction });
  const emails = [...new Set(players.map((player) => player.email?.trim().toLowerCase()).filter(Boolean))];
  const phones = [...new Set(players.map((player) => player.phone?.trim()).filter(Boolean))];
  const same = [{ passportId: players.map((player) => player.id) }];
  if (emails.length) same.push({ email: emails });
  if (phones.length) same.push({ phone: phones });
  const requests = await InvestorRequest.findAll({ where: { [Op.or]: same }, attributes: ['guichet'], transaction });
  return new Set(requests.map((request) => request.guichet)).size;
};

// Code déjà attribué au joueur (celui de son premier tour).
const findPlayerCode = async (passportId, transaction) => {
  const play = await WheelPlay.findOne({
    where: { passportId },
    include: [{ model: WheelCode, as: 'wheelCode', attributes: ['id', 'code'] }],
    order: [['playedAt', 'ASC']],
    transaction,
  });
  return play?.wheelCode || null;
};

const createCode = (values, transaction) => WheelCode.create(values, { transaction });

const createPlay = (values, transaction) => WheelPlay.create(values, { transaction });

const updatePlay = (play, values, transaction) => play.update(values, { transaction });

// Tous les codes des joueurs, avec le résultat de leurs tours.
const findCodes = () => WheelCode.findAll({
  attributes: ['id', 'code', 'spinsAllowed', 'createdAt'],
  include: [{ model: WheelPlay, as: 'plays', attributes: ['resultKind'], required: false }],
  order: [['createdAt', 'DESC']],
});

const playIncludes = [
  { model: WheelCode, as: 'wheelCode', attributes: ['id', 'code'] },
  { model: ChallengePassport, as: 'player', attributes: ['id', 'displayName', 'email', 'phone'], required: false },
  { model: User, as: 'claimedBy', attributes: ['id', 'firstName', 'lastName'], required: false },
];

// Historique : les tours joués, du plus récent au plus ancien.
const findPlays = () => WheelPlay.findAll({ include: playIncludes, order: [['playedAt', 'DESC']] });

// Lots gagnés avec un code, le plus ancien d'abord ; verrouillés le temps de la remise.
const findCodePrizes = (code, transaction) => WheelPlay.findAll({
  where: { resultKind: 'prize' },
  include: [{ ...playIncludes[0], where: { code } }, ...playIncludes.slice(1)],
  order: [['playedAt', 'ASC']],
  transaction,
  ...(transaction && { lock: { level: transaction.LOCK.UPDATE, of: WheelPlay } }),
});

// Un tour précis, verrouillé le temps de la remise de son lot.
const findPlayForClaim = (id, transaction) => WheelPlay.findByPk(id, {
  include: playIncludes,
  transaction,
  lock: { level: transaction.LOCK.UPDATE, of: WheelPlay },
});

const findCodeByValue = (code, transaction) => WheelCode.findOne({ where: { code }, attributes: ['id'], transaction });

const countPlays = (wheelCodeId) => WheelPlay.count({ where: { wheelCodeId } });

// Lots gagnés à la roue par un joueur, le plus ancien d'abord ; verrouillés quand ils sont remis au comptoir.
const findPassportPrizes = (passportId, transaction) => WheelPlay.findAll({
  where: { passportId, resultKind: 'prize' },
  attributes: ['id', 'resultLabel', 'claimedAt', 'claimedByUserId', 'playedAt'],
  order: [['playedAt', 'ASC']],
  transaction,
  ...(transaction && { lock: transaction.LOCK.UPDATE }),
});

// Compte les tours réellement joués.
const countPlayed = () => WheelPlay.count();

module.exports = {
  sequelize,
  findSegments,
  findActiveSegmentsForUpdate,
  findActiveSegments,
  findSegmentById,
  nextPosition,
  createSegment,
  updateSegment,
  removeSegment,
  recordAward,
  releaseAward,
  removePlay,
  findPlayerForUpdate,
  findPlayerPlays,
  findPlayerCode,
  createCode,
  createPlay,
  updatePlay,
  findCodes,
  findPlays,
  findCodePrizes,
  findPlayForClaim,
  findCodeByValue,
  countPlays,
  countPlayed,
  findPassportPrizes,
  countRedeemedRewards,
  countGuichetProjects,
};
