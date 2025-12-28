/**
 * ScreeningResult Model
 * Stores AI screening and ranking results for candidates
 */
module.exports = (sequelize, DataTypes) => {
  const ScreeningResult = sequelize.define('ScreeningResult', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    applicationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'application_id',
      references: {
        model: 'applications',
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
    jobId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'job_id',
      references: {
        model: 'jobs',
        key: 'id'
      }
    },
    // Scores
    testScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'test_score',
      comment: 'Test score percentage'
    },
    resumeScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'resume_score',
      comment: 'Resume match score percentage'
    },
    overallScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      field: 'overall_score',
      comment: 'Combined overall score percentage'
    },
    rank: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'Ranking position among all candidates'
    },
    // Status
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'pending',
      validate: {
        isIn: [['pending', 'screening', 'qualified', 'shortlisted', 'rejected']]
      }
    },
    isQualified: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_qualified',
      comment: 'True if overall score >= 80%'
    },
    isShortlisted: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      field: 'is_shortlisted'
    },
    // AI Analysis
    skillsMatch: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'skills_match',
      comment: 'Skills match percentage'
    },
    experienceMatch: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'experience_match',
      comment: 'Experience match percentage'
    },
    educationMatch: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'education_match',
      comment: 'Education match percentage'
    },
    aiNotes: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'ai_notes',
      comment: 'AI-generated notes about the candidate'
    },
    screeningDate: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'screening_date'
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
    tableName: 'screening_results',
    timestamps: true,
    underscored: true,
    indexes: [
      {
        fields: ['job_id', 'overall_score'],
        name: 'idx_job_score'
      },
      {
        fields: ['job_id', 'is_qualified'],
        name: 'idx_job_qualified'
      }
    ]
  });

  return ScreeningResult;
};

