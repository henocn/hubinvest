'use strict';

// Roue : fréquence d'une case perdante (1 = normale). Quand le tour est perdu, une case de fréquence 3 sort trois fois
// plus souvent qu'une case de fréquence 1, sans avoir à la dupliquer sur la roue.
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('wheel_segments', 'weight', { type: Sequelize.INTEGER, allowNull: false, defaultValue: 1 });
  },

  async down(queryInterface) {
    await queryInterface.removeColumn('wheel_segments', 'weight');
  },
};
