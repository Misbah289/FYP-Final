/**
 * CategoryConfig Model
 * Stores default config per job category (passing score, time limit)
 */
module.exports = (sequelize, DataTypes) => {
  const CategoryConfig = sequelize.define('CategoryConfig', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    category: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    passingScore: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: false,
      defaultValue: 70.00,
      field: 'passing_score'
    },
    timeLimit: {
      type: DataTypes.INTEGER,
      allowNull: true,
      field: 'time_limit',
      comment: 'Total minutes'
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
    tableName: 'category_configs',
    timestamps: true,
    underscored: true
  });

  return CategoryConfig;
};

