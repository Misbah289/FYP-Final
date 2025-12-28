/**
 * Job Model
 * Stores job postings by employers
 */

module.exports = (sequelize, DataTypes) => {
  const Job = sequelize.define('Job', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    employerId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'employer_id',
      references: {
        model: 'employer_profiles',
        key: 'id'
      }
    },
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
      validate: {
        notEmpty: true
      }
    },
    location: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    salaryRange: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'salary_range',
      comment: 'e.g., "$50,000 - $70,000" or "Negotiable"'
    },
    type: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'full-time',
      validate: {
        isIn: [['full-time', 'part-time', 'contract', 'internship', 'remote']]
      }
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    experienceLevel: {
      type: DataTypes.STRING(50),
      allowNull: true,
      field: 'experience_level'
    },
    requiredEducation: {
      type: DataTypes.STRING(100),
      allowNull: true,
      field: 'required_education',
      comment: 'Required education level: Bachelor, Master, PhD, etc.'
    },
    applicationDeadline: {
      type: DataTypes.DATE,
      allowNull: true,
      field: 'application_deadline'
    },
    status: {
      type: DataTypes.STRING(50),
      allowNull: false,
      defaultValue: 'active',
      validate: {
        isIn: [['active', 'closed', 'draft']]
      }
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
    tableName: 'jobs',
    timestamps: true,
    underscored: true
  });

  return Job;
};

