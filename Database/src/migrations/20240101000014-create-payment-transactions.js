'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('payment_transactions', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onDelete: 'CASCADE'
      },
      employer_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'employer_profiles',
          key: 'id'
        },
        onDelete: 'SET NULL'
      },
      job_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'jobs',
          key: 'id'
        },
        onDelete: 'SET NULL'
      },
      payment_type: {
        type: Sequelize.STRING(50),
        allowNull: false
      },
      provider: {
        type: Sequelize.STRING(50),
        allowNull: false
      },
      amount: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false
      },
      currency: {
        type: Sequelize.STRING(3),
        allowNull: false,
        defaultValue: 'USD'
      },
      status: {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: 'pending'
      },
      transaction_id: {
        type: Sequelize.STRING(255),
        allowNull: true,
        unique: true
      },
      reference: {
        type: Sequelize.STRING(255),
        allowNull: true,
        unique: true
      },
      payment_method: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      provider_response: {
        type: Sequelize.JSONB,
        allowNull: true
      },
      failure_reason: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      paid_at: {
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

    await queryInterface.addIndex('payment_transactions', ['user_id', 'status'], {
      name: 'idx_user_status'
    });
    await queryInterface.addIndex('payment_transactions', ['job_id'], {
      name: 'idx_job_payment'
    });
    await queryInterface.addIndex('payment_transactions', ['transaction_id'], {
      name: 'idx_transaction_id'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('payment_transactions');
  }
};

