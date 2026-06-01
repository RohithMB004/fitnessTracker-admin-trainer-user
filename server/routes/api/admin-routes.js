const router = require("express").Router();
const {
  getAllUsers,
  approveTrainer,
  rejectTrainer,
  deleteUser,
  getAllPrograms,
  deleteProgram,
  getUserActivities,
  getAllTransactions,
  updateTransactionStatus,
  getAdminStats,
  getAllTrainerAssignments,
  approveTrainerAssignment,
  rejectTrainerAssignment
} = require("../../controllers/admin-controller");
const { getAllWithdrawals, updateWithdrawalStatus } = require("../../controllers/earnings-controller");
const { getAllDisputes, updateDisputeStatus } = require("../../controllers/dispute-controller");
const { authMiddleware, requireRole } = require("../../utils/auth");

router.use(authMiddleware);
router.use(requireRole(["admin"]));

router.route("/stats").get(getAdminStats);
router.route("/users").get(getAllUsers);
router.route("/users/:userId").delete(deleteUser);
router.route("/users/:userId/activities").get(getUserActivities);
router.route("/trainers/:userId/approve").put(approveTrainer);
router.route("/trainers/:userId/reject").put(rejectTrainer);
router.route("/programs").get(getAllPrograms);
router.route("/programs/:programId").delete(deleteProgram);
router.route("/transactions").get(getAllTransactions);
router.route("/transactions/:transactionId/status").put(updateTransactionStatus);
router.route("/assignments").get(getAllTrainerAssignments);
router.route("/assignments/:profileId/approve").put(approveTrainerAssignment);
router.route("/assignments/:profileId/reject").put(rejectTrainerAssignment);

router.route("/withdrawals").get(getAllWithdrawals);
router.route("/withdrawals/:withdrawalId/status").put(updateWithdrawalStatus);
router.route("/disputes").get(getAllDisputes);
router.route("/disputes/:disputeId/status").put(updateDisputeStatus);

module.exports = router;
