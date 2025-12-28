/**
 * TestAnswer Model
 * Stores individual answers for test attempts
 */
module.exports = (sequelize, DataTypes) => {
  const TestAnswer = sequelize.define('TestAnswer', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    attemptId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'attempt_id',
      references: {
        model: 'test_attempts',
        key: 'id'
      }
    },
    questionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'question_id',
      references: {
        model: 'test_questions',
        key: 'id'
      }
    },
    answer: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Candidate answer'
    },
    isCorrect: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      field: 'is_correct'
    },
    pointsEarned: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 0,
      field: 'points_earned'
    },
    timeSpent: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'time_spent',
      comment: 'Time spent on this question in seconds'
    },
    answeredAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'answered_at'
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
    tableName: 'test_answers',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['attempt_id', 'question_id'],
        name: 'unique_attempt_question'
      }
    ]
  });

  return TestAnswer;
};

