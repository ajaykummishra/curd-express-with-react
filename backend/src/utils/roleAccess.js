const { Op } = require("sequelize");
const { Role, RoleCanCreateRole, User, UserRole } = require("../models");
const { SUPER_ADMIN_ROLE } = require("../constants/roles");

const roleInclude = {
  model: Role,
  as: "roles",
  attributes: ["id", "name", "level"],
  through: { attributes: [] }
};

async function getActorRole(roleId) {
  return Role.findByPk(roleId);
}

async function getUserWithRole(userId) {
  return User.findByPk(userId, {
    include: [roleInclude, { model: Role, attributes: ["id", "name", "level"] }]
  });
}

function isSuperAdminRoleName(roleName) {
  return roleName === SUPER_ADMIN_ROLE;
}

function userHasSuperAdminRole(user) {
  return (
    user?.roles?.some((role) => isSuperAdminRoleName(role.name)) ||
    isSuperAdminRoleName(user?.role?.name)
  );
}

function getHighestPrivilegeLevel(roles = []) {
  if (!roles.length) {
    return 999;
  }

  return Math.min(...roles.map((role) => role.level));
}

async function isSuperAdminUser(userId) {
  const user = await getUserWithRole(userId);
  return userHasSuperAdminRole(user);
}

async function getCreatableRoleIds(actorRoleId) {
  const actorRole = await getActorRole(actorRoleId);

  if (!actorRole) {
    return [];
  }

  if (isSuperAdminRoleName(actorRole.name)) {
    const roles = await Role.findAll({
      where: { name: { [Op.ne]: SUPER_ADMIN_ROLE } },
      attributes: ["id"]
    });

    return roles.map((role) => role.id);
  }

  const mappings = await RoleCanCreateRole.findAll({
    where: { role_id: actorRoleId },
    attributes: ["can_create_role_id"]
  });

  return mappings.map((mapping) => mapping.can_create_role_id);
}

async function canAssignRole(actorRoleId, targetRoleId) {
  const creatableRoleIds = await getCreatableRoleIds(actorRoleId);
  return creatableRoleIds.includes(Number(targetRoleId));
}

async function canAssignRoles(actorRoleId, roleIds = []) {
  if (!Array.isArray(roleIds) || roleIds.length === 0) {
    return false;
  }

  for (const roleId of roleIds) {
    const allowed = await canAssignRole(actorRoleId, roleId);

    if (!allowed) {
      return false;
    }
  }

  return true;
}

async function resolvePrimaryRoleId(roleIds = []) {
  const roles = await Role.findAll({
    where: { id: roleIds },
    attributes: ["id", "level"]
  });

  if (!roles.length) {
    return null;
  }

  roles.sort((a, b) => a.level - b.level);
  return roles[0].id;
}

function getVisibilityRoleWhere(actorRole) {
  if (!actorRole || isSuperAdminRoleName(actorRole.name)) {
    return null;
  }

  return {
    level: { [Op.gte]: actorRole.level }
  };
}

async function getSuperAdminUserIds() {
  const superAdminRole = await Role.findOne({
    where: { name: SUPER_ADMIN_ROLE },
    attributes: ["id"]
  });

  if (!superAdminRole) {
    return [];
  }

  const rows = await UserRole.findAll({
    where: { role_id: superAdminRole.id },
    attributes: ["user_id"]
  });

  return rows.map((row) => row.user_id);
}

async function getListUserWhere(actorUserId) {
  const superAdminUserIds = await getSuperAdminUserIds();
  const excludeIds = new Set([Number(actorUserId), ...superAdminUserIds]);

  return {
    id: { [Op.notIn]: [...excludeIds] }
  };
}

async function canViewUser(actorUserId, targetUserId) {
  if (Number(actorUserId) === Number(targetUserId)) {
    return true;
  }

  const actor = await getUserWithRole(actorUserId);
  const target = await getUserWithRole(targetUserId);

  if (!actor || !target) {
    return false;
  }

  if (userHasSuperAdminRole(actor)) {
    return true;
  }

  const actorLevel = getHighestPrivilegeLevel(actor.roles || []);
  const targetLevel = getHighestPrivilegeLevel(target.roles || []);

  return targetLevel >= actorLevel;
}

async function assertCanManageUser(actorUserId, targetUserId) {
  const target = await getUserWithRole(targetUserId);

  if (!target) {
    return { allowed: false, status: 404, message: "User not found" };
  }

  if (
    userHasSuperAdminRole(target) &&
    Number(actorUserId) !== Number(targetUserId)
  ) {
    return {
      allowed: false,
      status: 403,
      message: "Super Admin users cannot be edited"
    };
  }

  const canView = await canViewUser(actorUserId, targetUserId);

  if (!canView) {
    return {
      allowed: false,
      status: 403,
      message: "You do not have access to this user"
    };
  }

  return { allowed: true, target };
}

module.exports = {
  getActorRole,
  getUserWithRole,
  isSuperAdminRoleName,
  userHasSuperAdminRole,
  getHighestPrivilegeLevel,
  isSuperAdminUser,
  getCreatableRoleIds,
  canAssignRole,
  canAssignRoles,
  resolvePrimaryRoleId,
  getVisibilityRoleWhere,
  getListUserWhere,
  canViewUser,
  assertCanManageUser,
  roleInclude
};
