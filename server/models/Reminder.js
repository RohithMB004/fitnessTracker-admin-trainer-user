const { Schema, model } = require("mongoose");

const ReminderSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  type: {
    type: String,
    enum: ["workout", "meal", "general"],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String
  },
  scheduledDate: {
    type: Date,
    required: true
  },
  recurring: {
    type: String,
    enum: ["none", "daily", "weekly"],
    default: "none"
  },
  active: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Reminder = model("Reminder", ReminderSchema);
module.exports = Reminder;
