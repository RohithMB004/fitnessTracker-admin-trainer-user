const router = require("express").Router();
const { getUserInvoices, getTrainerInvoices } = require("../../controllers/invoice-controller");
const { authMiddleware } = require("../../utils/auth");

router.use(authMiddleware);

router.route("/").get(getUserInvoices);
router.route("/trainer").get(getTrainerInvoices);

module.exports = router;
