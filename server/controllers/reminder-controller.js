const { Reminder, Notification } = require("../models");

module.exports = {
  async createReminder(req, res) {
    try {
      const { type, title, message, scheduledDate, recurring } = req.body;
      const reminder = await Reminder.create({
        user: req.user._id,
        type,
        title,
        message,
        scheduledDate,
        recurring: recurring || "none"
      });
      res.json(reminder);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async getReminders(req, res) {
    try {
      const reminders = await Reminder.find({ user: req.user._id }).sort({ scheduledDate: -1 });
      res.json(reminders);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async deleteReminder(req, res) {
    try {
      const reminder = await Reminder.findOneAndDelete({ _id: req.params.id, user: req.user._id });
      if (!reminder) {
        return res.status(404).json({ message: "Reminder not found" });
      }
      res.json({ message: "Reminder deleted" });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async toggleReminder(req, res) {
    try {
      const reminder = await Reminder.findOneAndUpdate(
        { _id: req.params.id, user: req.user._id },
        [{ $set: { active: { $not: "$active" } } }],
        { new: true }
      );
      if (!reminder) {
        return res.status(404).json({ message: "Reminder not found" });
      }
      res.json(reminder);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
};
