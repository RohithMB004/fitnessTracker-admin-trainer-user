const router = require("express").Router();
const { checkout, releaseEscrow, getTransactions } = require("../../controllers/payment-controller");
const { authMiddleware, requireRole } = require("../../utils/auth");

router.use(authMiddleware);

router.route("/checkout").post(checkout);
router.route("/release/:transactionId").put(authMiddleware, requireRole(["trainer"]), releaseEscrow);
router.route("/transactions").get(getTransactions);

module.exports = router;
