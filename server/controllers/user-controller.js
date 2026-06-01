const { User, UserProfile, TrainerProfile, Appointment, Review, Nutrition, WorkoutProgram } = require("../models");
const { signToken } = require("../utils/auth");

module.exports = {
  async getSingleUser({ user = null, params }, res) {
    try {
      const foundUser = await User.findOne({
        $or: [{ _id: user ? user._id : params.id }, { username: params.username }],
      })
        .select("-__v")
        .populate("cardio")
        .populate("resistance");

      if (!foundUser) {
        return res.status(400).json({ message: 'Cannot find a user with this id!' });
      }

      res.json(foundUser);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || 'Server error' });
    }
  },

  async createUser({ body }, res) {
    try {
      if (body.role === 'admin') {
         body.role = 'user';
      }

      if (body.role === 'trainer') {
         body.status = 'pending_approval';
      }

      const user = await User.create(body);

      if (!user) {
        return res.status(400).json({ message: "Something is wrong!" });
      }

      if (user.role === 'trainer') {
        const trainerProfile = await TrainerProfile.create({ user: user._id });
        user.trainerProfile = trainerProfile._id;
        await user.save();
      } else if (user.role === 'user') {
        const userProfile = await UserProfile.create({ user: user._id });
        user.userProfile = userProfile._id;
        await user.save();
      }

      const token = signToken(user);
      res.json({ token, user });
    } catch (err) {
      console.error(err);
      if (err.code === 11000) {
        return res.status(400).json({ message: 'Username or email already exists' });
      }
      if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map(e => e.message);
        return res.status(400).json({ message: messages.join('. ') });
      }
      res.status(500).json({ message: err.message || 'Server error' });
    }
  },

  async login({ body }, res) {
    try {
      const user = await User.findOne({
        $or: [{ username: body.username }, { email: body.email }],
      });
      if (!user) {
        return res.status(400).json({ message: "Can't find this user" });
      }

      const correctPw = await user.isCorrectPassword(body.password);

      if (!correctPw) {
        return res.status(400).json({ message: "Wrong password!" });
      }

      const token = signToken(user);
      res.json({ token, user });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || 'Server error' });
    }
  },

  async getApprovedTrainers(req, res) {
    try {
      const trainers = await User.find({ role: "trainer", status: "approved" })
        .select("-__v -password")
        .populate("trainerProfile");
      res.json(trainers);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async bookAppointment(req, res) {
    try {
      const { trainerId, date, notes } = req.body;
      const appointment = await Appointment.create({
        user: req.user._id,
        trainer: trainerId,
        date,
        notes
      });
      res.json(appointment);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async getUserAppointments(req, res) {
    try {
      const appointments = await Appointment.find({ user: req.user._id })
        .populate("trainer", "username email");
      res.json(appointments);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async getMyPrograms(req, res) {
    try {
      const programs = await WorkoutProgram.find({ client: req.user._id })
        .populate("trainer", "username email");
      res.json(programs);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async leaveReview(req, res) {
    try {
      const { trainerId, rating, comment } = req.body;
      const review = await Review.create({
        user: req.user._id,
        trainer: trainerId,
        rating,
        comment
      });
      res.json(review);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async logNutrition(req, res) {
    try {
      const nutrition = await Nutrition.create({ ...req.body, user: req.user._id });
      res.json(nutrition);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async getNutritionLogs(req, res) {
    try {
      const logs = await Nutrition.find({ user: req.user._id }).sort({ date: -1 });
      res.json(logs);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
};
