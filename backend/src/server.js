require("dotenv").config();

const express = require("express");
const cors = require("cors");

const sequelize = require("./config/db");
const seedDatabase = require("./seed");

require("./models");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "RBAC API Running"
  });
});

app.use(
  "/api/auth",
  require("./routes/auth.routes")
);

app.use(
  "/api/users",
  require("./routes/user.routes")
);

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log("MySQL Connected");

    await sequelize.sync({
      alter: true
    });
    console.log("Tables Synced");

    await seedDatabase();

    app.listen(process.env.PORT, () => {
      console.log(
        `Server running on port ${process.env.PORT}`
      );
    });
  } catch (error) {
    console.error(
      "Server Start Error:",
      error
    );
  }
}

startServer();
