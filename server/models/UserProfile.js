const { Schema, model } = require("mongoose");

const UserProfileSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  goals: {
    type: String
  },
  fitnessLevel: {
    type: String,
    enum: ["beginner", "intermediate", "advanced"],
    default: "beginner"
  },
  assignedTrainer: {
    type: Schema.Types.ObjectId,
    ref: "User" // Refers to the trainer's User document
  },
  assignedTrainerStatus: {
    type: String,
    enum: ["pending", "approved", "rejected", "none"],
    default: "none"
  }
});

const UserProfile = model("UserProfile", UserProfileSchema);

module.exports = UserProfile;
