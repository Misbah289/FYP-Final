"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("chat_conversations", {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: "users", key: "id" } },
      title: { type: Sequelize.STRING(255), allowNull: true },
      message_count: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn("NOW") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn("NOW") }
    });

    await queryInterface.createTable("chat_messages", {
      id: { type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true },
      conversation_id: { type: Sequelize.INTEGER, allowNull: false, references: { model: "chat_conversations", key: "id" } },
      role: { type: Sequelize.STRING(20), allowNull: false },
      content: { type: Sequelize.TEXT, allowNull: false },
      created_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn("NOW") },
      updated_at: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.fn("NOW") }
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("chat_messages");
    await queryInterface.dropTable("chat_conversations");
  }
};

