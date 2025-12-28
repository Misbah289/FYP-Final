'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('skill_scores', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      candidate_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: 'candidate_profiles', key: 'id' }, onUpdate: 'CASCADE', onDelete: 'CASCADE' },
      skill_name: { type: Sequelize.STRING(100), allowNull: false },
      score_percentage: { type: Sequelize.DECIMAL(5,2), allowNull: false },
      test_date: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      attempt_number: { type: Sequelize.INTEGER, allowNull: true },
      created_at: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      updated_at: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') }
    });
    await queryInterface.addIndex('skill_scores', ['candidate_id', 'skill_name'], { name: 'idx_candidate_skill' });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('skill_scores');
  }
};

