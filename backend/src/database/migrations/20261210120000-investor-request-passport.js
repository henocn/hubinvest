'use strict';

// Demande envoyée au guichet depuis le site : le joueur (roue, Défi) qui l'a envoyée, s'il est identifié sur ce téléphone.
// Chaque guichet où il a parlé de son projet lui donne un tour de roue de plus.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('investor_requests', 'passport_id', {
      type: Sequelize.UUID,
      allowNull: true,
      references: { model: 'challenge_passports', key: 'id' },
      onDelete: 'SET NULL',
      onUpdate: 'CASCADE',
    });
    await queryInterface.addIndex('investor_requests', ['passport_id']);
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('investor_requests', 'passport_id');
  },
};
