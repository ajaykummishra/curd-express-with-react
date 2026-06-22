const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const RoleCanCreateRole = sequelize.define(
  "role_can_create_roles",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    role_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    can_create_role_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    }
  },
  {
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ["role_id", "can_create_role_id"]
      }
    ]
  }
);

module.exports = RoleCanCreateRole;
