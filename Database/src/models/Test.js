/**
 * Test Model
 * Stores test configurations for jobs
 */
module.exports = (sequelize, DataTypes) => {
  const Test = sequelize.define('Test', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    jobId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'job_id',
      references: {
        model: 'jobs',
        key: 'id'
      }
    },
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      validate: {
        isIn: [['theory', 'coding', 'combined']]
      },
      comment: 'Type of test: theory, coding, or combined'
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    passingScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 75.00,
      field: 'passing_score',
      comment: 'Minimum score percentage to pass (default 75%)'
    },
    timeLimit: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'time_limit',
      comment: 'Total time limit in minutes (null = no limit)'
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
      field: 'is_active'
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
    tableName: 'tests',
    timestamps: true,
    underscored: true
  });

  return Test;
};

