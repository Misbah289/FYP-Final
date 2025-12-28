/**
 * CandidateProfile Model
 * Stores candidate/job seeker information
 */

module.exports = (sequelize, DataTypes) => {
  const CandidateProfile = sequelize.define('CandidateProfile', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
      field: 'user_id',
      references: {
        model: 'users',
        key: 'id'
      }
    },
    phone: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    currentPosition: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'current_position'
    },
    totalExperience: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      defaultValue: 0,
      field: 'total_experience',
      comment: 'Total years of experience'
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Candidate bio/summary'
    },
    skills: {
      type: DataTypes.TEXT,
      allowNull: true,
      comment: 'Comma-separated or JSON string of skills'
    },
    education: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      comment: 'JSON array of education history'
    },
    experience: {
      type: DataTypes.JSONB,
      allowNull: true,
      defaultValue: [],
      comment: 'JSON array of work experience'
    },
    resumeUrl: {
      type: DataTypes.STRING(500),
      allowNull: true,
      field: 'resume_url'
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
    tableName: 'candidate_profiles',
    timestamps: true,
    underscored: true
  });

  return CandidateProfile;
};
