const router = require("express").Router();
const { getNotifications, markRead, createNotification } = require("../../controllers/notification-controller");
const { authMiddleware } = require("../../utils/auth");

router.use(authMiddleware);

router.route("/")
  .get(getNotifications)
  .post(createNotification);

router.route("/:id/read")
  .put(markRead);

module.exports = router;
