const sequelize = require("../config/db");
const { User, Role } = require("../models");
const {
  getActorRole,
  getVisibilityRoleWhere
} = require("../utils/roleAccess");

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function buildDateRange(days) {
  const dates = [];

  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - i);
    dates.push(formatLocalDate(date));
  }

  return dates;
}

function normalizeDateKey(value) {
  if (value instanceof Date) {
    return formatLocalDate(value);
  }

  return String(value).slice(0, 10);
}

function buildUserInclude(roleWhere) {
  return {
    model: Role,
    attributes: [],
    ...(roleWhere ? { where: roleWhere, required: true } : { required: true })
  };
}

exports.stats = async (req, res) => {
  try {
    const days = 30;
    const dateRange = buildDateRange(days);
    const actorRole = await getActorRole(req.user.role_id);
    const roleWhere = getVisibilityRoleWhere(actorRole);
    const userInclude = buildUserInclude(roleWhere);

    const [totalUsers, totalRoles, dailyRows] = await Promise.all([
      User.count({ include: [userInclude] }),
      roleWhere
        ? Role.count({ where: roleWhere })
        : Role.count(),
      User.findAll({
        attributes: [
          [sequelize.fn("DATE", sequelize.col("users.createdAt")), "date"],
          [sequelize.fn("COUNT", sequelize.col("users.id")), "count"]
        ],
        include: [userInclude],
        where: sequelize.where(
          sequelize.fn("DATE", sequelize.col("users.createdAt")),
          ">=",
          dateRange[0]
        ),
        group: [sequelize.fn("DATE", sequelize.col("users.createdAt"))],
        order: [[sequelize.fn("DATE", sequelize.col("users.createdAt")), "ASC"]],
        raw: true
      })
    ]);

    const countByDate = dailyRows.reduce((acc, row) => {
      acc[normalizeDateKey(row.date)] = Number(row.count);
      return acc;
    }, {});

    const newUsersInRange = dateRange.reduce(
      (sum, date) => sum + (countByDate[date] || 0),
      0
    );

    let cumulative = totalUsers - newUsersInRange;

    const userGrowth = dateRange.map((date) => {
      const newUsers = countByDate[date] || 0;
      cumulative += newUsers;

      return {
        date,
        newUsers,
        totalUsers: cumulative
      };
    });

    const usersThisWeek = userGrowth
      .slice(-7)
      .reduce((sum, item) => sum + item.newUsers, 0);

    return res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalRoles,
        usersThisWeek,
        userGrowth
      }
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
