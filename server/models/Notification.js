const { Schema, model } = require("mongoose");

const NotificationSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  message: {
    type: String,
    required: true
  },
  read: {
    type: Boolean,
    default: false
  },
  type: {
    type: String, // 'appointment', 'reminder', 'system'
    default: "system"
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

const Notification = model("Notification", NotificationSchema);
module.exports = Notification;
