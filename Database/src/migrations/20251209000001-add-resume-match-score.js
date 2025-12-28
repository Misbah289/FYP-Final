/**
 * Migration: Add resume match score fields to applications table
 */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if columns already exist
    const tableDescription = await queryInterface.describeTable('applications');

    if (!tableDescription.resume_match_score) {
      await queryInterface.addColumn('applications', 'resume_match_score', {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
        comment: 'Resume match score percentage (0-100)'
      });
    }

    if (!tableDescription.is_eligible_for_test) {
      await queryInterface.addColumn('applications', 'is_eligible_for_test', {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: 'True if resume match score >= 80%'
      });
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('applications', 'resume_match_score');
    await queryInterface.removeColumn('applications', 'is_eligible_for_test');
  }
};
