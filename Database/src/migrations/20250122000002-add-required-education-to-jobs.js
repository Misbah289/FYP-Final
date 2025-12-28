'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('jobs', 'required_education', {
      type: Sequelize.STRING(100),
      allowNull: true,
      comment: 'Required education level: Bachelor, Master, PhD, etc.'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('jobs', 'required_education');
  }
};

