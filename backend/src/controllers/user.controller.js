const bcrypt = require("bcryptjs");
const { Op } = require("sequelize");
const { User, Role } = require("../models");
const { sendCredentialsEmail } = require("../utils/mail");
const {
  getActorRole,
  getVisibilityRoleWhere,
  canAssignRoles,
  resolvePrimaryRoleId,
  getListUserWhere,
  assertCanManageUser,
  roleInclude
} = require("../utils/roleAccess");

const userListInclude = [
  roleInclude,
  {
    model: Role,
    attributes: ["id", "name", "level"]
  },
  {
    model: User,
    as: "creator",
    attributes: ["id", "name", "email"],
    required: false
  },
  {
    model: User,
    as: "updater",
    attributes: ["id", "name", "email"],
    required: false
  }
];

exports.list = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );
    const search = req.query.search?.trim() || "";

    const actorRole = await getActorRole(req.user.role_id);
    const roleWhere = getVisibilityRoleWhere(actorRole);
    const listWhere = await getListUserWhere(req.user.id);
    const where = { ...listWhere };

    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    const roleIncludeConfig = {
      ...roleInclude,
      ...(roleWhere ? { where: roleWhere, required: true } : {})
    };

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: {
        exclude: ["password"]
      },
      include: [
        roleIncludeConfig,
        userListInclude[1],
        userListInclude[2],
        userListInclude[3]
      ],
      order: [["id", "DESC"]],
      limit,
      offset: (page - 1) * limit,
      distinct: true
    });

    return res.status(200).json({
      success: true,
      data: rows,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit) || 1
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.checkEmail = async (req, res) => {
  try {
    const email = req.query.email?.trim().toLowerCase();

    const existingUser = await User.findOne({
      where: { email }
    });

    return res.status(200).json({
      success: true,
      available: !existingUser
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
    const access = await assertCanManageUser(req.user.id, req.params.id);

    if (!access.allowed) {
      return res.status(access.status).json({
        success: false,
        message: access.message
      });
    }

    const user = await User.findByPk(req.params.id, {
      attributes: {
        exclude: ["password"]
      },
      include: userListInclude
    });

    return res.status(200).json({
      success: true,
      data: user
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
    const {
      name,
      password,
      role_ids,
      status = "active",
      confirmed = false,
      send_credentials = false
    } = req.body;
    const email = req.body.email?.trim().toLowerCase();

    const normalizedRoleIds = [...new Set(role_ids.map(Number))];

    const canAssign = await canAssignRoles(
      req.user.role_id,
      normalizedRoleIds
    );

    if (!canAssign) {
      return res.status(403).json({
        success: false,
        message: "You cannot assign one or more selected roles"
      });
    }

    const existingUser = await User.findOne({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists"
      });
    }

    const primaryRoleId = await resolvePrimaryRoleId(normalizedRoleIds);

    if (!primaryRoleId) {
      return res.status(400).json({
        success: false,
        message: "Invalid roles selected"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role_id: primaryRoleId,
      status,
      confirmed: Boolean(confirmed),
      created_by: req.user.id,
      updated_by: req.user.id
    });

    await user.setRoles(normalizedRoleIds);

    let emailResult = { sent: false };

    if (send_credentials) {
      emailResult = await sendCredentialsEmail({
        to: email,
        name,
        email,
        password
      });
    }

    const createdUser = await User.findByPk(user.id, {
      attributes: { exclude: ["password"] },
      include: userListInclude
    });

    return res.status(201).json({
      success: true,
      message: emailResult.sent
        ? "User created and credentials email sent"
        : "User created successfully",
      data: createdUser,
      emailSent: emailResult.sent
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
    const access = await assertCanManageUser(req.user.id, req.params.id);

    if (!access.allowed) {
      return res.status(access.status).json({
        success: false,
        message: access.message
      });
    }

    const user = access.target;

    if (Number(req.user.id) === Number(user.id)) {
      return res.status(403).json({
        success: false,
        message: "Use profile page to update your own account"
      });
    }

    const {
      name,
      role_ids,
      status,
      confirmed
    } = req.body;

    const normalizedRoleIds = [...new Set(role_ids.map(Number))];

    const canAssign = await canAssignRoles(
      req.user.role_id,
      normalizedRoleIds
    );

    if (!canAssign) {
      return res.status(403).json({
        success: false,
        message: "You cannot assign one or more selected roles"
      });
    }

    const primaryRoleId = await resolvePrimaryRoleId(normalizedRoleIds);

    if (!primaryRoleId) {
      return res.status(400).json({
        success: false,
        message: "Invalid roles selected"
      });
    }

    await user.update({
      name,
      role_id: primaryRoleId,
      status,
      confirmed: Boolean(confirmed),
      updated_by: req.user.id
    });

    await user.setRoles(normalizedRoleIds);

    const updatedUser = await User.findByPk(user.id, {
      attributes: { exclude: ["password"] },
      include: userListInclude
    });

    return res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser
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
    const access = await assertCanManageUser(req.user.id, req.params.id);

    if (!access.allowed) {
      return res.status(access.status).json({
        success: false,
        message: access.message
      });
    }

    if (Number(req.params.id) === Number(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account"
      });
    }

    await access.target.destroy();

    return res.status(200).json({
      success: true,
      message: "User deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
