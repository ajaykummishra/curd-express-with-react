const { Role, RoleCanCreateRole } = require("../models");
const { isSuperAdminUser } = require("../utils/roleAccess");
const { SUPER_ADMIN_ROLE } = require("../constants/roles");

exports.list = async (req, res) => {
  try {
    const isSuperAdmin = await isSuperAdminUser(req.user.id);

    if (!isSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only Super Admin can manage role creation rules"
      });
    }

    const mappings = await RoleCanCreateRole.findAll({
      include: [
        {
          model: Role,
          as: "creatorRole",
          attributes: ["id", "name", "level"]
        },
        {
          model: Role,
          as: "creatableRole",
          attributes: ["id", "name", "level"]
        }
      ],
      order: [["id", "ASC"]]
    });

    return res.status(200).json({
      success: true,
      data: mappings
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
    const isSuperAdmin = await isSuperAdminUser(req.user.id);

    if (!isSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only Super Admin can manage role creation rules"
      });
    }

    const { role_id, can_create_role_id } = req.body;

    const creatorRole = await Role.findByPk(role_id);
    const creatableRole = await Role.findByPk(can_create_role_id);

    if (!creatorRole || !creatableRole) {
      return res.status(404).json({
        success: false,
        message: "Role not found"
      });
    }

    if (creatableRole.name === SUPER_ADMIN_ROLE) {
      return res.status(400).json({
        success: false,
        message: "Super Admin role cannot be assigned through rules"
      });
    }

    if (Number(role_id) === Number(can_create_role_id)) {
      return res.status(400).json({
        success: false,
        message: "A role cannot create itself"
      });
    }

    const existing = await RoleCanCreateRole.findOne({
      where: { role_id, can_create_role_id }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "This rule already exists"
      });
    }

    const mapping = await RoleCanCreateRole.create({
      role_id,
      can_create_role_id
    });

    const created = await RoleCanCreateRole.findByPk(mapping.id, {
      include: [
        {
          model: Role,
          as: "creatorRole",
          attributes: ["id", "name", "level"]
        },
        {
          model: Role,
          as: "creatableRole",
          attributes: ["id", "name", "level"]
        }
      ]
    });

    return res.status(201).json({
      success: true,
      message: "Rule created successfully",
      data: created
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
    const isSuperAdmin = await isSuperAdminUser(req.user.id);

    if (!isSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: "Only Super Admin can manage role creation rules"
      });
    }

    const mapping = await RoleCanCreateRole.findByPk(req.params.id);

    if (!mapping) {
      return res.status(404).json({
        success: false,
        message: "Rule not found"
      });
    }

    await mapping.destroy();

    return res.status(200).json({
      success: true,
      message: "Rule deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
