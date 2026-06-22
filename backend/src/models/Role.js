const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Role = sequelize.define("roles", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  level: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 99
  }
});

module.exports = Role;