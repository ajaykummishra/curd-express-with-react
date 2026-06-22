const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const { User, Role, Permission } = require("../models");
const { SUPER_ADMIN_ROLE } = require("../constants/roles");
const { roleInclude, userHasSuperAdminRole } = require("../utils/roleAccess");

async function getUserPermissions(userId) {
  const user = await User.findByPk(userId, {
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

  if (!user) {
    return [];
  }

  if (userHasSuperAdminRole(user)) {
    const allPermissions = await Permission.findAll({
      attributes: ["name"]
    });

    return allPermissions.map((permission) => permission.name);
  }

  const permissionSet = new Set();

  for (const role of user.roles || []) {
    for (const permission of role.permissions || []) {
      permissionSet.add(permission.name);
    }
  }

  return [...permissionSet];
}

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existingUser = await User.findOne({
      where: { email }
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists"
      });
    }

    const defaultRole = await Role.findOne({
      where: { name: "User" }
    });

    if (!defaultRole) {
      return res.status(500).json({
        success: false,
        message: "Default user role not configured"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role_id: defaultRole.id,
      status: "active",
      confirmed: false
    });

    await user.setRoles([defaultRole.id]);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role_id: user.role_id
      }
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error"
    });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      where: { email },
      include: [roleInclude, { model: Role, attributes: ["id", "name"] }]
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password"
      });
    }

    if (user.status === "inactive") {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive"
      });
    }

    if (!user.confirmed) {
      return res.status(403).json({
        success: false,
        message: "Your account is not confirmed yet"
      });
    }

    const permissions = await getUserPermissions(user.id);
    const roleNames = (user.roles || []).map((role) => role.name);

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role_id: user.role_id
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d"
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role_id: user.role_id,
        role: user.role?.name || roleNames[0],
        roles: roleNames,
        permissions
      }
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Internal Server Error"
    });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ["password"] },
      include: [roleInclude, { model: Role, attributes: ["id", "name", "level"] }]
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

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

exports.updateProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const { name, email } = req.body;

    const existingUser = await User.findOne({ where: { email } });

    if (existingUser && existingUser.id !== user.id) {
      return res.status(400).json({
        success: false,
        message: "Email already exists"
      });
    }

    await user.update({ name, email });

    const updatedUser = await User.findByPk(user.id, {
      attributes: { exclude: ["password"] },
      include: [roleInclude, { model: Role, attributes: ["id", "name", "level"] }]
    });

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedUser
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

exports.changePassword = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const { currentPassword, newPassword } = req.body;

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await user.update({ password: hashedPassword });

    return res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
