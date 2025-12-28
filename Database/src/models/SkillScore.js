/**
 * SkillScore Model
 * Stores per-skill test scores for candidates
 */
module.exports = (sequelize, DataTypes) => {
  const SkillScore = sequelize.define('SkillScore', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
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
    skillName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      field: 'skill_name'
    },
    scorePercentage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      field: 'score_percentage'
    },
    testDate: {
      type: DataTypes.DATE,
      allowNull: false,
      field: 'test_date',
      defaultValue: DataTypes.NOW
    },
    attemptNumber: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'attempt_number'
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
    tableName: 'skill_scores',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['candidate_id', 'skill_name'], name: 'idx_candidate_skill' }
    ]
  });

  return SkillScore;
};

