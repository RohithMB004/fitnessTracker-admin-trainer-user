const router = require("express").Router();
const { getRecommendations } = require("../../controllers/recommendation-controller");
const { authMiddleware } = require("../../utils/auth");

router.use(authMiddleware);
router.route("/").get(getRecommendations);

module.exports = router;
