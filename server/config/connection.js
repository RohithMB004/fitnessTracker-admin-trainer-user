const mongoose = require("mongoose");

mongoose.set("strictQuery", false);

mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/fitness-tracker");

module.exports = mongoose.connection;
