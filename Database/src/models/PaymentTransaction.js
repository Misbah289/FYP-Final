/**
 * PaymentTransaction Model
 * Enhanced payment model for recruitment platform
 */
module.exports = (sequelize, DataTypes) => {
  const PaymentTransaction = sequelize.define('PaymentTransaction', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      }
    },
    employerId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'employer_id',
      references: {
        model: 'employer_profiles',
        key: 'id'
      }
    },
    jobId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'job_id',
      references: {
        model: 'jobs',
        key: 'id'
      }
    },
    paymentType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'payment_type',
      validate: {
        isIn: [['shortlist_access', 'premium_listing', 'featured_job', 'other']]
      },
      comment: 'Type of payment: shortlist_access, premium_listing, etc.'
    },
    provider: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        isIn: [['stripe', 'easypaisa', 'jazzcash', 'paypal', 'other']]
      }
    },
    amount: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false
    },
    currency: {
      type: DataTypes.STRING(3),
      allowNull: false,
      defaultValue: 'USD'
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'processing', 'completed', 'failed', 'refunded', 'cancelled']]
      }
    },
    transactionId: {
      type: DataTypes.STRING(255),
      allowNull: true,
      unique: true,
      field: 'transaction_id',
      comment: 'Provider transaction ID'
    },
    reference: {
      type: DataTypes.STRING(255),
      allowNull: true,
      unique: true,
      comment: 'Internal reference number'
    },
    paymentMethod: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'payment_method',
      comment: 'Card, bank transfer, mobile wallet, etc.'
    },
    providerResponse: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'provider_response',
      comment: 'Full response from payment provider'
    },
    failureReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'failure_reason'
    },
    paidAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'paid_at'
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'created_at'
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
      field: 'updated_at'
    }
  }, {
    tableName: 'payment_transactions',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['user_id', 'status'],
        name: 'idx_user_status'
      },
      {
        fields: ['job_id'],
        name: 'idx_job_payment'
      },
      {
        fields: ['transaction_id'],
        name: 'idx_transaction_id'
      }
    ]
  });

  return PaymentTransaction;
};

