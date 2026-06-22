const { Op } = require("sequelize");
const { Permission } = require("../models");

exports.list = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );
    const search = req.query.search?.trim() || "";

    const where = search
      ? { name: { [Op.like]: `%${search}%` } }
      : {};

    const { count, rows } = await Permission.findAndCountAll({
      where,
      attributes: ["id", "name"],
      order: [["name", "ASC"]],
      limit,
      offset: (page - 1) * limit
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

exports.listAll = async (req, res) => {
  try {
    const permissions = await Permission.findAll({
      attributes: ["id", "name"],
      order: [["name", "ASC"]]
    });

    return res.status(200).json({
      success: true,
      data: permissions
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
    const { name } = req.body;

    const existing = await Permission.findOne({
      where: { name }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: "Permission already exists"
      });
    }

    const permission = await Permission.create({ name });

    return res.status(201).json({
      success: true,
      message: "Permission created successfully",
      data: permission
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
    const permission = await Permission.findByPk(req.params.id);

    if (!permission) {
      return res.status(404).json({
        success: false,
        message: "Permission not found"
      });
    }

    await permission.destroy();

    return res.status(200).json({
      success: true,
      message: "Permission deleted successfully"
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
