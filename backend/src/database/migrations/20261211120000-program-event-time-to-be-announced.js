'use strict';

// Programme : rendez-vous dont l'heure n'est pas encore connue (« Ce soir », heure annoncée sur les réseaux).
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('program_events', 'time_to_be_announced', { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('program_events', 'time_to_be_announced');
  },
};
