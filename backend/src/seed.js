const bcrypt = require("bcryptjs");
const {
  User,
  Role,
  Permission
} = require("./models");

const PERMISSIONS = [
  "user.view",
  "user.create",
  "user.update",
  "user.delete"
];

async function seedDatabase() {
  for (const name of PERMISSIONS) {
    await Permission.findOrCreate({
      where: { name },
      defaults: { name }
    });
  }

  const allPermissions = await Permission.findAll();

  const [adminRole] = await Role.findOrCreate({
    where: { name: "Admin" },
    defaults: { name: "Admin" }
  });

  const [userRole] = await Role.findOrCreate({
    where: { name: "User" },
    defaults: { name: "User" }
  });

  await adminRole.setPermissions(allPermissions);

  const viewPermission = await Permission.findOne({
    where: { name: "user.view" }
  });

  if (viewPermission) {
    await userRole.setPermissions([viewPermission]);
  }

  const adminExists = await User.findOne({
    where: { email: "admin@test.com" }
  });

  if (!adminExists) {
    const hashedPassword = await bcrypt.hash("123456", 10);

    await User.create({
      name: "Admin",
      email: "admin@test.com",
      password: hashedPassword,
      role_id: adminRole.id
    });

    console.log("Default admin user created");
  }

  console.log("Database seeded");
}

module.exports = seedDatabase;
