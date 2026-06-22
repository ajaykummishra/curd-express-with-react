const { Role, Permission, User } = require("../models");
const { SUPER_ADMIN_ROLE } = require("../constants/roles");
const { getCreatableRoleIds } = require("../utils/roleAccess");

const roleInclude = {
  model: Permission,
  attributes: ["id", "name"],
  through: { attributes: [] }
};

exports.list = async (req, res) => {
  try {
    const roles = await Role.findAll({
      attributes: ["id", "name"],
      include: [roleInclude],
      order: [["id", "ASC"]]
    });

    return res.status(200).json({
      success: true,
      data: roles
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.options = async (req, res) => {
  try {
    const creatableRoleIds = await getCreatableRoleIds(req.user.role_id);

    const roles = await Role.findAll({
      where: { id: creatableRoleIds },
      attributes: ["id", "name", "level"],
      order: [["level", "ASC"], ["name", "ASC"]]
    });

    return res.status(200).json({
      success: true,
      data: roles
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.getById = async (req, res) => {
  try {
    const role = await Role.findByPk(req.params.id, {
      attributes: ["id", "name"],
      include: [roleInclude]
    });

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    return res.status(200).json({
      success: true,
      data: role
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, permission_ids = [] } = req.body;

    const existing = await Role.findOne({
      where: { name }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Role already exists"
      });
    }

    if (name === SUPER_ADMIN_ROLE) {
      return res.status(400).json({
        success: false,
        message: "Super Admin role cannot be created"
      });
    }

    const role = await Role.create({ name });

    if (permission_ids.length) {
      const permissions = await Permission.findAll({
        where: { id: permission_ids }
      });
      await role.setPermissions(permissions);
    }

    const createdRole = await Role.findByPk(role.id, {
      attributes: ["id", "name"],
      include: [roleInclude]
    });

    return res.status(201).json({
      success: true,
      message: "Role created successfully",
      data: createdRole
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.update = async (req, res) => {
  try {
    const role = await Role.findByPk(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    const { name, permission_ids } = req.body;

    const existing = await Role.findOne({
      where: { name }
    });

    if (existing && existing.id !== role.id) {
      return res.status(400).json({
        success: false,
        message: "Role name already exists"
      });
    }

    await role.update({ name });

    if (permission_ids !== undefined && role.name !== SUPER_ADMIN_ROLE) {
      const permissions = await Permission.findAll({
        where: { id: permission_ids }
      });
      await role.setPermissions(permissions);
    }

    const updatedRole = await Role.findByPk(role.id, {
      attributes: ["id", "name"],
      include: [roleInclude]
    });

    return res.status(200).json({
      success: true,
      message: "Role updated successfully",
      data: updatedRole
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.delete = async (req, res) => {
  try {
    const role = await Role.findByPk(req.params.id);

    if (!role) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    if (role.name === SUPER_ADMIN_ROLE) {
      return res.status(400).json({
        success: false,
        message: "Super Admin role cannot be deleted"
      });
    }

    const usersWithRole = await User.count({
      where: { role_id: role.id }
    });

    if (usersWithRole > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete role assigned to users"
      });
    }

    await role.destroy();

    return res.status(200).json({
      success: true,
      message: "Role deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
