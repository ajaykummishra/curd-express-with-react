const bcrypt = require("bcryptjs");
const {
  User,
  Role,
  Permission,
  RoleCanCreateRole,
  UserRole
} = require("./models");
const { SUPER_ADMIN_ROLE } = require("./constants/roles");
const { ensureUserAuditColumns } = require("./utils/dbMigrations");

const PERMISSIONS = [
  "user.view",
  "user.create",
  "user.update",
  "user.delete",
  "role.view",
  "role.create",
  "role.update",
  "role.delete",
  "permission.view",
  "permission.create",
  "permission.delete"
];

async function seedPermissions() {
  for (const name of PERMISSIONS) {
    await Permission.findOrCreate({
      where: { name },
      defaults: { name }
    });
  }

  return Permission.findAll();
}

async function seedRoles(allPermissions) {
  const [superAdminRole] = await Role.findOrCreate({
    where: { name: SUPER_ADMIN_ROLE },
    defaults: { name: SUPER_ADMIN_ROLE, level: 1 }
  });

  const [adminRole] = await Role.findOrCreate({
    where: { name: "Admin" },
    defaults: { name: "Admin", level: 2 }
  });

  const [userRole] = await Role.findOrCreate({
    where: { name: "User" },
    defaults: { name: "User", level: 3 }
  });

  await superAdminRole.update({ level: 1 });
  await adminRole.update({ level: 2 });
  await userRole.update({ level: 3 });

  await superAdminRole.setPermissions(allPermissions);
  await adminRole.setPermissions(allPermissions);

  const viewPermission = await Permission.findOne({
    where: { name: "user.view" }
  });

  if (viewPermission) {
    await userRole.setPermissions([viewPermission]);
  }

  for (const creatableRole of [adminRole, userRole]) {
    await RoleCanCreateRole.findOrCreate({
      where: {
        role_id: superAdminRole.id,
        can_create_role_id: creatableRole.id
      },
      defaults: {
        role_id: superAdminRole.id,
        can_create_role_id: creatableRole.id
      }
    });
  }

  await RoleCanCreateRole.findOrCreate({
    where: {
      role_id: adminRole.id,
      can_create_role_id: userRole.id
    },
    defaults: {
      role_id: adminRole.id,
      can_create_role_id: userRole.id
    }
  });

  return { superAdminRole, adminRole, userRole };
}

async function createSuperAdminUser(superAdminRole) {
  const hashedPassword = await bcrypt.hash("123456", 10);

  const superAdminUser = await User.create({
    name: "Super Admin",
    email: "superadmin@test.com",
    password: hashedPassword,
    role_id: superAdminRole.id,
    status: "active",
    confirmed: true
  });

  await superAdminUser.setRoles([superAdminRole.id]);

  await superAdminUser.update({
    created_by: superAdminUser.id,
    updated_by: superAdminUser.id
  });

  return superAdminUser;
}

async function syncUserRolesFromPrimaryRole() {
  const users = await User.findAll({
    attributes: ["id", "role_id"]
  });

  for (const user of users) {
    if (!user.role_id) {
      continue;
    }

    await UserRole.findOrCreate({
      where: {
        user_id: user.id,
        role_id: user.role_id
      },
      defaults: {
        user_id: user.id,
        role_id: user.role_id
      }
    });
  }
}

async function seedDatabase() {
  await ensureUserAuditColumns();

  const allPermissions = await seedPermissions();
  const { superAdminRole } = await seedRoles(allPermissions);

  const superAdminExists = await User.findOne({
    where: { email: "superadmin@test.com" }
  });

  if (!superAdminExists) {
    await createSuperAdminUser(superAdminRole);
    console.log("Default super admin user created");
  }

  await syncUserRolesFromPrimaryRole();

  console.log("Database seeded");
}

module.exports = seedDatabase;
module.exports.seedPermissions = seedPermissions;
module.exports.seedRoles = seedRoles;
module.exports.createSuperAdminUser = createSuperAdminUser;
