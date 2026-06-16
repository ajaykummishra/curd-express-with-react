const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Permission = sequelize.define("permissions", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  }
});

module.exports = Permission;