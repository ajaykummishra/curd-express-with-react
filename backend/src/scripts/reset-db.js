require("dotenv").config();

const sequelize = require("../config/db");
require("../models");

const {
  seedPermissions,
  seedRoles,
  createSuperAdminUser
} = require("../seed");

async function resetDatabase() {
  try {
    await sequelize.authenticate();
    console.log("MySQL connected");

    console.log("Dropping and recreating all tables...");
    await sequelize.sync({ force: true });
    console.log("Tables migrated");

    const allPermissions = await seedPermissions();
    const { superAdminRole } = await seedRoles(allPermissions);
    const superAdminUser = await createSuperAdminUser(superAdminRole);

    console.log("");
    console.log("Database reset complete");
    console.log("----------------------");
    console.log(`Super Admin ID:    ${superAdminUser.id}`);
    console.log("Super Admin Email: superadmin@test.com");
    console.log("Super Admin Pass:  123456");
    console.log("----------------------");

    process.exit(0);
  } catch (error) {
    console.error("Database reset failed:", error.message);
    process.exit(1);
  }
}

resetDatabase();
