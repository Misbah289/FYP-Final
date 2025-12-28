/**
 * TestAttempt Model
 * Stores candidate test attempts with security tracking
 */
module.exports = (sequelize, DataTypes) => {
  const TestAttempt = sequelize.define('TestAttempt', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    testId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'test_id',
      references: {
        model: 'tests',
        key: 'id'
      }
    },
    candidateId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'candidate_id',
      references: {
        model: 'candidate_profiles',
        key: 'id'
      }
    },
    applicationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'application_id',
      references: {
        model: 'applications',
        key: 'id'
      }
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'in_progress',
      validate: {
        isIn: [['in_progress', 'completed', 'expired', 'disqualified']]
      }
    },
    startedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'started_at',
      defaultValue: DataTypes.NOW
    },
    submittedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'submitted_at'
    },
    timeSpent: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'time_spent',
      comment: 'Time spent in seconds'
    },
    score: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      comment: 'Final score percentage'
    },
    totalQuestions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'total_questions'
    },
    answeredQuestions: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'answered_questions'
    },
    correctAnswers: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'correct_answers'
    },
    // Security tracking
    tabSwitchCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'tab_switch_count'
    },
    copyPasteAttempts: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      field: 'copy_paste_attempts'
    },
    isDisqualified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_disqualified'
    },
    disqualificationReason: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'disqualification_reason'
    },
    ipAddress: {
      type: DataTypes.STRING(45),
      allowNull: true,
      field: 'ip_address'
    },
    userAgent: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'user_agent'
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
    tableName: 'test_attempts',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['test_id', 'candidate_id'],
        name: 'unique_test_candidate',
        where: {
          status: 'in_progress'
        }
      }
    ]
  });

  return TestAttempt;
};

