/**
 * ResumeParse Model
 * Stores parsed resume data from AI processing
 */
module.exports = (sequelize, DataTypes) => {
  const ResumeParse = sequelize.define('ResumeParse', {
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
    applicationId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'application_id',
      references: {
        model: 'applications',
        key: 'id'
      }
    },
    resumeUrl: {
      type: DataTypes.STRING(500),
      allowNull: false,
      field: 'resume_url'
    },
    // Parsed data - Personal Information
    extractedName: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'extracted_name',
      comment: 'Extracted name from resume'
    },
    extractedEmail: {
      type: DataTypes.STRING(255),
      allowNull: true,
      field: 'extracted_email',
      comment: 'Extracted email from resume'
    },
    extractedPhone: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'extracted_phone',
      comment: 'Extracted phone number from resume'
    },
    // Parsed data - Skills and Experience
    extractedSkills: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'extracted_skills',
      comment: 'Array of extracted skills'
    },
    extractedEducation: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'extracted_education',
      comment: 'Array of education entries'
    },
    extractedExperience: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'extracted_experience',
      comment: 'Array of work experience entries'
    },
    extractedCertifications: {
      type: DataTypes.JSONB,
      allowNull: true,
      field: 'extracted_certifications',
      comment: 'Array of certifications'
    },
    rawText: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'raw_text',
      comment: 'Raw extracted text from resume'
    },
    confidenceScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
      field: 'confidence_score',
      comment: 'AI confidence score (0-100)'
    },
    parseStatus: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'pending',
      field: 'parse_status',
      validate: {
        isIn: [['pending', 'processing', 'completed', 'failed']]
      }
    },
    parseError: {
      type: DataTypes.TEXT,
      allowNull: true,
      field: 'parse_error'
    },
    parsedAt: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'parsed_at'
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
    tableName: 'resume_parses',
    timestamps: true,
    underscored: true
  });

  return ResumeParse;
};

