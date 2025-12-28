'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('test_attempts', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      test_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'tests',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      candidate_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'candidate_profiles',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      application_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'applications',
          key: 'id'
        },
        onDelete: 'SET NULL'
      },
      status: {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: 'in_progress'
      },
      started_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      submitted_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      time_spent: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      score: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true
      },
      total_questions: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      answered_questions: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      correct_answers: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      tab_switch_count: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      copy_paste_attempts: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      is_disqualified: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      disqualification_reason: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      ip_address: {
        type: Sequelize.STRING(45),
        allowNull: true
      },
      user_agent: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    await queryInterface.addIndex('test_attempts', ['test_id']);
    await queryInterface.addIndex('test_attempts', ['candidate_id']);
    await queryInterface.addIndex('test_attempts', ['application_id']);
    await queryInterface.addIndex('test_attempts', ['status']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('test_attempts');
  }
};

