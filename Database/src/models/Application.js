/**
 * Application Model
 * Stores job applications from candidates
 */

module.exports = (sequelize, DataTypes) => {
  const Application = sequelize.define('Application', {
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
    candidateId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'candidate_id',
      references: {
        model: 'candidate_profiles',
        key: 'id'
      }
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'reviewed', 'shortlisted', 'rejected', 'accepted']]
      }
    },
    coverLetter: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'cover_letter'
    },
    resumeSnapshot: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'resume_snapshot',
      comment: 'Snapshot of resume data at time of application'
    },
    resumeMatchScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'resume_match_score',
      comment: 'Resume match score percentage (0-100)'
    },
    isEligibleForTest: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_eligible_for_test',
      comment: 'True if resume match score >= 80%'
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
    tableName: 'applications',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        unique: true,
        fields: ['job_id', 'candidate_id'],
        name: 'unique_job_candidate'
      }
    ]
  });

  return Application;
};

