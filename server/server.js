const express = require("express");
const path = require("path");
const fs = require("fs");
const routes = require("./routes");
const db = require("./config/connection");
const rateLimit = require("express-rate-limit");
const startReminderScheduler = require("./utils/reminderScheduler");
const seedDatabase = require("./seed/seed");
require("dotenv").config();

const PORT = process.env.PORT || 3001;
const app = express();

const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { message: "Too many requests, please try again later." }
});

app.use(limiter);
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

app.use("/uploads", express.static(uploadsDir));
app.use(express.static(path.join(__dirname, "../client/build")));

app.use(routes);

db.once("open", async () => {
  await seedDatabase();
  startReminderScheduler();
  app.listen(PORT, () => {
    console.log(`API server running on port ${PORT}!`);
  });
});
