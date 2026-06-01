const router = require("express").Router();
const { createUser, login, getSingleUser, getApprovedTrainers, bookAppointment, getUserAppointments, getMyPrograms, leaveReview, logNutrition, getNutritionLogs } = require("../../controllers/user-controller");

// import middleware
const { authMiddleware } = require("../../utils/auth");

// put authMiddleware anywhere we need to send a token for verification of user
// /api/user for user signup
router.route("/").post(createUser)

// /api/user/login for user login
router.route("/login").post(login);

// /api/user/me to get single user data
router.route('/me').get(authMiddleware, getSingleUser);

// /api/user/trainers
router.route("/trainers").get(authMiddleware, getApprovedTrainers);

// /api/user/appointments
router.route("/appointments")
  .get(authMiddleware, getUserAppointments)
  .post(authMiddleware, bookAppointment);

// /api/user/programs
router.route("/programs").get(authMiddleware, getMyPrograms);

// /api/user/reviews
router.route("/reviews").post(authMiddleware, leaveReview);

// /api/user/nutrition
router.route("/nutrition")
  .get(authMiddleware, getNutritionLogs)
  .post(authMiddleware, logNutrition);

module.exports = router;
