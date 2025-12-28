'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('resume_parses', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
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
      resume_url: {
        type: Sequelize.STRING(500),
        allowNull: false
      },
      extracted_skills: {
        type: Sequelize.JSONB,
        allowNull: true
      },
      extracted_education: {
        type: Sequelize.JSONB,
        allowNull: true
      },
      extracted_experience: {
        type: Sequelize.JSONB,
        allowNull: true
      },
      extracted_certifications: {
        type: Sequelize.JSONB,
        allowNull: true
      },
      raw_text: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      confidence_score: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true
      },
      parse_status: {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: 'pending'
      },
      parse_error: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      parsed_at: {
        type: Sequelize.DATE,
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

    await queryInterface.addIndex('resume_parses', ['candidate_id']);
    await queryInterface.addIndex('resume_parses', ['application_id']);
    await queryInterface.addIndex('resume_parses', ['parse_status']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('resume_parses');
  }
};

