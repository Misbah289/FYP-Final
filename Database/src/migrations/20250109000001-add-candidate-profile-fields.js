'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add missing fields to candidate_profiles table
    await queryInterface.addColumn('candidate_profiles', 'phone', {
      type: Sequelize.STRING(50),
      allowNull: true,
      after: 'user_id'
    });

    await queryInterface.addColumn('candidate_profiles', 'address', {
      type: Sequelize.TEXT,
      allowNull: true,
      after: 'phone'
    });

    await queryInterface.addColumn('candidate_profiles', 'current_position', {
      type: Sequelize.STRING(255),
      allowNull: true,
      after: 'address'
    });

    await queryInterface.addColumn('candidate_profiles', 'total_experience', {
      type: Sequelize.DECIMAL(5, 2),
      allowNull: true,
      defaultValue: 0,
      comment: 'Total years of experience',
      after: 'current_position'
    });

    await queryInterface.addColumn('candidate_profiles', 'bio', {
      type: Sequelize.TEXT,
      allowNull: true,
      comment: 'Candidate bio/summary',
      after: 'total_experience'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('candidate_profiles', 'phone');
    await queryInterface.removeColumn('candidate_profiles', 'address');
    await queryInterface.removeColumn('candidate_profiles', 'current_position');
    await queryInterface.removeColumn('candidate_profiles', 'total_experience');
    await queryInterface.removeColumn('candidate_profiles', 'bio');
  }
};
