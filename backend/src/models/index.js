const User = require("./User");
const Role = require("./Role");
const Permission = require("./Permission");
const RolePermission = require("./RolePermission");
const RoleCanCreateRole = require("./RoleCanCreateRole");
const UserRole = require("./UserRole");

User.belongsTo(Role, {
  foreignKey: "role_id"
});

Role.hasMany(User, {
  foreignKey: "role_id"
});

User.belongsToMany(Role, {
  through: UserRole,
  foreignKey: "user_id",
  otherKey: "role_id",
  as: "roles"
});

User.belongsTo(User, {
  as: "creator",
  foreignKey: "created_by"
});

User.belongsTo(User, {
  as: "updater",
  foreignKey: "updated_by"
});

Role.belongsToMany(Permission, {
  through: RolePermission,
  foreignKey: "role_id"
});

Permission.belongsToMany(Role, {
  through: RolePermission,
  foreignKey: "permission_id"
});

RoleCanCreateRole.belongsTo(Role, {
  as: "creatorRole",
  foreignKey: "role_id"
});

RoleCanCreateRole.belongsTo(Role, {
  as: "creatableRole",
  foreignKey: "can_create_role_id"
});

Role.hasMany(RoleCanCreateRole, {
  as: "creatableRoles",
  foreignKey: "role_id"
});

module.exports = {
  User,
  Role,
  Permission,
  RolePermission,
  RoleCanCreateRole,
  UserRole
};
