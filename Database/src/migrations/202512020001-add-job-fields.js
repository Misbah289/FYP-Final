"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn("jobs", "category", {
      type: Sequelize.STRING(100),
      allowNull: true
    });
    await queryInterface.addColumn("jobs", "experience_level", {
      type: Sequelize.STRING(50),
      allowNull: true
    });
    await queryInterface.addColumn("jobs", "application_deadline", {
      type: Sequelize.DATE,
      allowNull: true
    });
  },
  down: async (queryInterface) => {
    await queryInterface.removeColumn("jobs", "category");
    await queryInterface.removeColumn("jobs", "experience_level");
    await queryInterface.removeColumn("jobs", "application_deadline");
  }
};

