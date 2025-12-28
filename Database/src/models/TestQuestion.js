/**
 * TestQuestion Model
 * Stores individual questions for tests
 */
module.exports = (sequelize, DataTypes) => {
  const TestQuestion = sequelize.define('TestQuestion', {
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
    questionType: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'question_type',
      validate: {
        isIn: [['multiple_choice', 'true_false', 'coding', 'essay']]
      }
    },
    question: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    options: {
      type: DataTypes.JSONB,
      allowNull: true,
      comment: 'Array of options for multiple choice questions'
    },
    correctAnswer: {
      type: DataTypes.TEXT,
      allowNull: false,
      field: 'correct_answer'
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    difficultyLevel: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'difficulty_level',
      validate: {
        isIn: [['easy', 'medium', 'hard']]
      }
    },
    points: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1
    },
    timeLimit: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'time_limit',
      comment: 'Time limit in seconds for this question (null = no limit)'
    },
    order: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: 'Display order of question'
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
    tableName: 'test_questions',
    timestamps: true,
    underscored: true
  });

  return TestQuestion;
};

