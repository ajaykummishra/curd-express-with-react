const { Role, Permission } = require("../models");

module.exports = (...permissions) => {
  return async (req, res, next) => {
    try {
      const role = await Role.findByPk(req.user.role_id, {
        include: [
          {
            model: Permission,
            attributes: ["name"],
            through: { attributes: [] }
          }
        ]
      });

      const userPermissions =
        role?.permissions?.map((p) => p.name) || [];

      const allowed = permissions.some((permission) =>
        userPermissions.includes(permission)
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
