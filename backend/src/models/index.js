const User = require("./User");
const Role = require("./Role");
const Permission = require("./Permission");
const RolePermission = require("./RolePermission");

User.belongsTo(Role, {
  foreignKey: "role_id"
});

Role.hasMany(User, {
  foreignKey: "role_id"
});

Role.belongsToMany(Permission, {
  through: RolePermission,
  foreignKey: "role_id"
});

Permission.belongsToMany(Role, {
  through: RolePermission,
  foreignKey: "permission_id"
});

module.exports = {
  User,
  Role,
  Permission,
  RolePermission
};