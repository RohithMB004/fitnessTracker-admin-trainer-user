const { User, UserProfile, TrainerProfile } = require("../models");

const seedDatabase = async () => {
  try {
    console.log("Seeding database...");

    const existingAdmin = await User.findOne({ email: "admin@gmail.com" });
    if (existingAdmin) {
      console.log("Admin account already exists, skipping creation.");
      const adminCount = await User.countDocuments({ role: "admin" });
      if (adminCount === 0) {
        await User.findByIdAndUpdate(existingAdmin._id, { role: "admin", status: "approved" });
      }
    } else {
      const adminUser = await User.create({
        username: "admin",
        email: "admin@gmail.com",
        password: "admin123",
        role: "admin",
        status: "approved"
      });
      console.log("Admin account created: admin@gmail.com / admin123");
    }

    const existingTrainer = await User.findOne({ email: "trainer@gmail.com" });
    if (existingTrainer) {
      console.log("Trainer account already exists.");
      if (existingTrainer.role !== "trainer") {
        await User.findByIdAndUpdate(existingTrainer._id, { role: "trainer", status: "approved" });
      }
      const tp = await TrainerProfile.findOne({ user: existingTrainer._id });
      if (!tp) {
        const trainerProfile = await TrainerProfile.create({ user: existingTrainer._id });
        existingTrainer.trainerProfile = trainerProfile._id;
        await existingTrainer.save();
      }
    } else {
      const trainerUser = await User.create({
        username: "trainer",
        email: "trainer@gmail.com",
        password: "trainer123",
        role: "trainer",
        status: "approved"
      });
      const trainerProfile = await TrainerProfile.create({ user: trainerUser._id });
      trainerUser.trainerProfile = trainerProfile._id;
      await trainerUser.save();
      console.log("Trainer account created: trainer@gmail.com / trainer123");
    }

    const existingUser = await User.findOne({ email: "user@test.com" });
    if (!existingUser) {
      const testUser = await User.create({
        username: "testuser",
        email: "user@test.com",
        password: "test123",
        role: "user",
        status: "approved"
      });
      const userProfile = await UserProfile.create({ user: testUser._id });
      testUser.userProfile = userProfile._id;
      await testUser.save();
      console.log("Sample user created: user@test.com / test123");
    }

    console.log("Seed completed successfully!");
  } catch (err) {
    console.error("Seed failed:", err.message);
  }
};

module.exports = seedDatabase;

if (require.main === module) {
  const mongoose = require("mongoose");
  mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/fitness-tracker");
  mongoose.connection.once("open", async () => {
    await seedDatabase();
    process.exit(0);
  });
}
