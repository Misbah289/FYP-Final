'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('screening_results', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      application_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'applications',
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
      job_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'jobs',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      test_score: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true
      },
      resume_score: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true
      },
      overall_score: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: false
      },
      rank: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      status: {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: 'pending'
      },
      is_qualified: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      is_shortlisted: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      skills_match: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true
      },
      experience_match: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true
      },
      education_match: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true
      },
      ai_notes: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      screening_date: {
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

    await queryInterface.addIndex('screening_results', ['job_id', 'overall_score'], {
      name: 'idx_job_score'
    });
    await queryInterface.addIndex('screening_results', ['job_id', 'is_qualified'], {
      name: 'idx_job_qualified'
    });
    await queryInterface.addIndex('screening_results', ['application_id'], {
      unique: true
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('screening_results');
  }
};

