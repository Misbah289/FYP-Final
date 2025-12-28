'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('resume_parses', 'extracted_name', {
      type: Sequelize.STRING(255),
      allowNull: true,
      comment: 'Extracted name from resume'
    });

    await queryInterface.addColumn('resume_parses', 'extracted_email', {
      type: Sequelize.STRING(255),
      allowNull: true,
      comment: 'Extracted email from resume'
    });

    await queryInterface.addColumn('resume_parses', 'extracted_phone', {
      type: Sequelize.STRING(50),
      allowNull: true,
      comment: 'Extracted phone number from resume'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('resume_parses', 'extracted_name');
    await queryInterface.removeColumn('resume_parses', 'extracted_email');
    await queryInterface.removeColumn('resume_parses', 'extracted_phone');
  }
};

