const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

async function ensureUserAuditColumns() {
  const queryInterface = sequelize.getQueryInterface();
  let table;

  try {
    table = await queryInterface.describeTable("users");
  } catch (error) {
    return;
  }

  if (!table.created_by) {
    await queryInterface.addColumn("users", "created_by", {
      type: DataTypes.INTEGER,
      allowNull: true
    });
    console.log("Added users.created_by column");
  }

  if (!table.updated_by) {
    await queryInterface.addColumn("users", "updated_by", {
      type: DataTypes.INTEGER,
      allowNull: true
    });
    console.log("Added users.updated_by column");
  }
}

module.exports = {
  ensureUserAuditColumns
};
