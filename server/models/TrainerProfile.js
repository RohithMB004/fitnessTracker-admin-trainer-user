const { Schema, model } = require("mongoose");

const TrainerProfileSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  specializations: [{
    type: String
  }],
  certifications: [{
    type: String // We can store URLs to uploaded documents here
  }],
  hourlyRate: {
    type: Number,
    default: 0
  },
  rating: {
    type: Number,
    default: 0
  },
  reviewsCount: {
    type: Number,
    default: 0
  },
  clients: [{
    type: Schema.Types.ObjectId,
    ref: "User"
  }]
});

const TrainerProfile = model("TrainerProfile", TrainerProfileSchema);

module.exports = TrainerProfile;
