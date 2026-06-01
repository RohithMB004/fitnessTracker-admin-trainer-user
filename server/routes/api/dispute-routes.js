const router = require("express").Router();
const { fileDispute, getUserDisputes } = require("../../controllers/dispute-controller");
const { authMiddleware } = require("../../utils/auth");

router.use(authMiddleware);

router.route("/")
  .get(getUserDisputes)
  .post(fileDispute);

module.exports = router;
