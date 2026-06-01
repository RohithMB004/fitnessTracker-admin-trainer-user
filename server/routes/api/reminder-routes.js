const router = require("express").Router();
const { createReminder, getReminders, deleteReminder, toggleReminder } = require("../../controllers/reminder-controller");
const { authMiddleware } = require("../../utils/auth");

router.use(authMiddleware);

router.route("/")
  .get(getReminders)
  .post(createReminder);
router.route("/:id")
  .delete(deleteReminder);
router.route("/:id/toggle")
  .put(toggleReminder);

module.exports = router;
