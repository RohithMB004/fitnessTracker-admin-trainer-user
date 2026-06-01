const router = require("express").Router();
const multer = require("multer");
const path = require("path");
const {
  getClients,
  createProgram,
  getPrograms,
  getAppointments,
  updateAppointmentStatus
} = require("../../controllers/trainer-controller");
const { getEarnings, requestWithdrawal, getWithdrawals } = require("../../controllers/earnings-controller");
const { uploadDocument, getDocuments, deleteDocument } = require("../../controllers/document-controller");
const { authMiddleware, requireRole } = require("../../utils/auth");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "../../../uploads"));
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

router.use(authMiddleware);
router.use(requireRole(["trainer"]));

router.route("/clients").get(getClients);
router.route("/programs")
  .get(getPrograms)
  .post(createProgram);
router.route("/appointments").get(getAppointments);
router.route("/appointments/:appointmentId/status").put(updateAppointmentStatus);

router.route("/earnings").get(getEarnings);
router.route("/withdrawals")
  .get(getWithdrawals)
  .post(requestWithdrawal);
router.route("/documents")
  .get(getDocuments)
  .post(upload.single("document"), uploadDocument);
router.route("/documents/:fileName").delete(deleteDocument);

module.exports = router;
