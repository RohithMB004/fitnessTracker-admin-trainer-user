const router = require("express").Router();
const { getMessages, sendMessage } = require("../../controllers/message-controller");
const { authMiddleware } = require("../../utils/auth");

router.use(authMiddleware);

router.route("/")
  .get(getMessages)
  .post(sendMessage);

module.exports = router;
