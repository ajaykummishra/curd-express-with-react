require("dotenv").config();

const bcrypt = require("bcryptjs");
const sequelize = require("../config/db");
require("../models");

const { User, Role } = require("../models");

const FIRST_NAMES = [
  "Aarav", "Vivaan", "Aditya", "Vihaan", "Arjun", "Sai", "Reyansh", "Ayaan",
  "Krishna", "Ishaan", "Shaurya", "Atharv", "Advik", "Pranav", "Kabir", "Ritvik",
  "Aadhya", "Anaya", "Diya", "Pari", "Anika", "Navya", "Sara", "Myra", "Aanya",
  "James", "John", "Robert", "Michael", "David", "Emma", "Olivia", "Sophia",
  "Liam", "Noah", "Ethan", "Mason", "Lucas", "Mia", "Charlotte", "Amelia"
];

const LAST_NAMES = [
  "Sharma", "Patel", "Singh", "Kumar", "Gupta", "Reddy", "Mehta", "Joshi",
  "Kapoor", "Malhotra", "Chopra", "Verma", "Iyer", "Nair", "Desai", "Shah",
  "Smith", "Johnson", "Williams", "Brown", "Jones", "Garcia", "Miller", "Davis",
  "Rodriguez", "Martinez", "Anderson", "Taylor", "Thomas", "Moore"
];

const TOTAL_USERS = 50;
const ADMIN_COUNT = 3;
const DEFAULT_PASSWORD = "123456";

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function buildRandomName(usedNames) {
  let name;

  do {
    name = `${pickRandom(FIRST_NAMES)} ${pickRandom(LAST_NAMES)}`;
  } while (usedNames.has(name));

  usedNames.add(name);
  return name;
}

function buildEmail(name, index) {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/^\.|\.$/g, "");

  return `${slug}.${index}@demo.test`;
}

async function seedRandomUsers() {
  try {
    await sequelize.authenticate();
    console.log("MySQL connected");

    const superAdmin = await User.findOne({
      where: { email: "superadmin@test.com" }
    });

    if (!superAdmin) {
      throw new Error("Super admin not found. Run npm run db:reset first.");
    }

    const adminRole = await Role.findOne({ where: { name: "Admin" } });
    const userRole = await Role.findOne({ where: { name: "User" } });

    if (!adminRole || !userRole) {
      throw new Error("Admin/User roles not found. Run npm run db:reset first.");
    }

    const hashedPassword = await bcrypt.hash(DEFAULT_PASSWORD, 10);
    const usedNames = new Set();
    const adminIndexes = new Set();

    while (adminIndexes.size < ADMIN_COUNT) {
      adminIndexes.add(Math.floor(Math.random() * TOTAL_USERS) + 1);
    }

    let adminCreated = 0;
    let userCreated = 0;

    for (let index = 1; index <= TOTAL_USERS; index += 1) {
      const name = buildRandomName(usedNames);
      const email = buildEmail(name, index);
      const isAdmin = adminIndexes.has(index);
      const role = isAdmin ? adminRole : userRole;

      const createdUser = await User.create({
        name,
        email,
        password: hashedPassword,
        role_id: role.id,
        status: "active",
        confirmed: true,
        created_by: superAdmin.id,
        updated_by: superAdmin.id
      });

      await createdUser.setRoles([role.id]);

      if (isAdmin) {
        adminCreated += 1;
      } else {
        userCreated += 1;
      }
    }

    console.log("");
    console.log("Random users created");
    console.log("--------------------");
    console.log(`Total:  ${TOTAL_USERS}`);
    console.log(`Admin:  ${adminCreated}`);
    console.log(`User:   ${userCreated}`);
    console.log(`Password for all: ${DEFAULT_PASSWORD}`);
    console.log("--------------------");

    process.exit(0);
  } catch (error) {
    console.error("Seed users failed:", error.message);
    process.exit(1);
  }
}

seedRandomUsers();
