const { Notification } = require("../models");

module.exports = {
  // Get notifications for a user
  async getNotifications(req, res) {
    try {
      const notifications = await Notification.find({ user: req.user._id }).sort({ timestamp: -1 });
      res.json(notifications);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Mark notification as read
  async markRead(req, res) {
    try {
      const notification = await Notification.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        { read: true },
        { new: true }
      );
      res.json(notification);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // Create a reminder/notification
  async createNotification(req, res) {
    try {
      const { message, type } = req.body;
      const notification = await Notification.create({
        user: req.user._id,
        message,
        type
      });
      res.json(notification);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
};
