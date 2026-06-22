const { Role, Permission, User } = require("../models");
const { SUPER_ADMIN_ROLE } = require("../constants/roles");
const { roleInclude, userHasSuperAdminRole } = require("../utils/roleAccess");

module.exports = (...permissions) => {
  return async (req, res, next) => {
    try {
      const user = await User.findByPk(req.user.id, {
        include: [
          {
            ...roleInclude,
            include: [
              {
                model: Permission,
                attributes: ["name"],
                through: { attributes: [] }
              }
            ]
          }
        ]
      });

      if (userHasSuperAdminRole(user)) {
        return next();
      }

      const userPermissions = new Set();

      for (const role of user?.roles || []) {
        for (const permission of role.permissions || []) {
          userPermissions.add(permission.name);
        }
      }

      const allowed = permissions.some((permission) =>
        userPermissions.has(permission)
      );

      if (!allowed) {
        return res.status(403).json({
          success: false,
          message: "Permission denied"
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  };
};
