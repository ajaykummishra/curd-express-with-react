const bcrypt = require("bcryptjs");
const { User, Role } = require("../models");

/*
|--------------------------------------------------------------------------
| Get All Users
|--------------------------------------------------------------------------
*/

exports.list = async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: {
        exclude: ["password"]
      },
      include: [
        {
          model: Role,
          attributes: ["id", "name"]
        }
      ],
      order: [["id", "DESC"]]
    });

    return res.status(200).json({
      success: true,
      data: users
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

/*
|--------------------------------------------------------------------------
| Get Single User
|--------------------------------------------------------------------------
*/

exports.getById = async (req, res) => {
  try {

    const user = await User.findByPk(
      req.params.id,
      {
        attributes: {
          exclude: ["password"]
        },
        include: [
          {
            model: Role,
            attributes: ["id", "name"]
          }
        ]
      }
    );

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

/*
|--------------------------------------------------------------------------
| Create User
|--------------------------------------------------------------------------
*/

exports.create = async (req, res) => {
  try {

    const {
      name,
      email,
      password,
      role_id
    } = req.body;

    const existingUser =
      await User.findOne({
        where: { email }
      });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists"
      });
    }

    const hashedPassword =
      await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role_id
    });

    return res.status(201).json({
      success: true,
      message: "User created successfully",
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        role_id: user.role_id
      }
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

/*
|--------------------------------------------------------------------------
| Update User
|--------------------------------------------------------------------------
*/

exports.update = async (req, res) => {
  try {

    const { id } = req.params;

    const user =
      await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const {
      name,
      email,
      role_id
    } = req.body;

    await user.update({
      name,
      email,
      role_id
    });

    return res.status(200).json({
      success: true,
      message: "User updated successfully"
    });

  } catch (error) {

    return res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

/*
|--------------------------------------------------------------------------
| Delete User
|--------------------------------------------------------------------------
*/

exports.delete = async (req, res) => {
  try {

    const { id } = req.params;

    const user =
      await User.findByPk(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    await user.destroy();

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