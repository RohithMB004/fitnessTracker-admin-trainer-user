const schedule = require("node-schedule");
const { Reminder, Notification } = require("../models");

const startReminderScheduler = () => {
  console.log("Reminder scheduler started");
  schedule.scheduleJob("* * * * *", async () => {
    try {
      const now = new Date();
      const dueReminders = await Reminder.find({
        active: true,
        scheduledDate: { $lte: now }
      });

      for (const reminder of dueReminders) {
        await Notification.create({
          user: reminder.user,
          message: reminder.message || reminder.title,
          type: "reminder"
        });

        if (reminder.recurring === "none") {
          reminder.active = false;
          await reminder.save();
        } else if (reminder.recurring === "daily") {
          const nextDate = new Date(reminder.scheduledDate);
          nextDate.setDate(nextDate.getDate() + 1);
          reminder.scheduledDate = nextDate;
          await reminder.save();
        } else if (reminder.recurring === "weekly") {
          const nextDate = new Date(reminder.scheduledDate);
          nextDate.setDate(nextDate.getDate() + 7);
          reminder.scheduledDate = nextDate;
          await reminder.save();
        }
      }
    } catch (err) {
      console.error("Reminder scheduler error:", err.message);
    }
  });
};

module.exports = startReminderScheduler;
