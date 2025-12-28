/**
 * Role Model
 * Defines user roles (admin, employer, candidate)
 */

module.exports = (sequelize, DataTypes) => {
  const Role = sequelize.define('Role', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      validate: {
        notEmpty: true,
        isIn: [['admin', 'employer', 'candidate']]
      }
    }
  }, {
    tableName: 'roles',
    timestamps: false,
    underscored: true
  });

  return Role;
};

