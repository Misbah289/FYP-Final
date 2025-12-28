'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('test_questions', 'category', { type: Sequelize.STRING(100), allowNull: true });
    await queryInterface.addColumn('test_questions', 'difficulty_level', { type: Sequelize.STRING(50), allowNull: true });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('test_questions', 'category');
    await queryInterface.removeColumn('test_questions', 'difficulty_level');
  }
};

