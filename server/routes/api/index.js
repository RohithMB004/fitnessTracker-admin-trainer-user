const router = require("express").Router();
const userRoutes = require("./user-routes");
const exerciseRoutes = require("./exercise-routes");
const adminRoutes = require("./admin-routes");
const trainerRoutes = require("./trainer-routes");
const messageRoutes = require("./message-routes");
const notificationRoutes = require("./notification-routes");
const paymentRoutes = require("./payment-routes");
const recommendationRoutes = require("./recommendation-routes");
const invoiceRoutes = require("./invoice-routes");
const reminderRoutes = require("./reminder-routes");
const disputeRoutes = require("./dispute-routes");

router.use("/user", userRoutes);
router.use("/exercise", exerciseRoutes);
router.use("/admin", adminRoutes);
router.use("/trainer", trainerRoutes);
router.use("/messages", messageRoutes);
router.use("/notifications", notificationRoutes);
router.use("/payments", paymentRoutes);
router.use("/recommendations", recommendationRoutes);
router.use("/invoices", invoiceRoutes);
router.use("/reminders", reminderRoutes);
router.use("/disputes", disputeRoutes);

module.exports = router;
