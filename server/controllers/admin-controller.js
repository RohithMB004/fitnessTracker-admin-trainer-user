const { User, WorkoutProgram, Transaction, Cardio, Resistance, Nutrition, Withdrawal, Dispute } = require("../models");

module.exports = {
  async getAllUsers(req, res) {
    try {
      const users = await User.find()
        .select("-__v -password")
        .populate("trainerProfile")
        .populate("userProfile");
      res.json(users);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async approveTrainer(req, res) {
    try {
      const { userId } = req.params;
      const user = await User.findOneAndUpdate(
        { _id: userId, role: "trainer" },
        { status: "approved" },
        { new: true }
      ).select("-__v -password");
      if (!user) {
        return res.status(404).json({ message: "Trainer not found" });
      }
      res.json(user);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async rejectTrainer(req, res) {
    try {
      const { userId } = req.params;
      const user = await User.findOneAndUpdate(
        { _id: userId, role: "trainer" },
        { status: "rejected" },
        { new: true }
      ).select("-__v -password");
      if (!user) {
        return res.status(404).json({ message: "Trainer not found" });
      }
      res.json(user);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async deleteUser(req, res) {
    try {
      const { userId } = req.params;
      const { Appointment, WorkoutProgram, Transaction, Nutrition, Message, Notification, Cardio, Resistance } = require("../models");
      await Appointment.deleteMany({ $or: [{ user: userId }, { trainer: userId }] });
      await WorkoutProgram.deleteMany({ $or: [{ client: userId }, { trainer: userId }] });
      await Transaction.deleteMany({ $or: [{ user: userId }, { trainer: userId }] });
      await Nutrition.deleteMany({ user: userId });
      await Message.deleteMany({ $or: [{ sender: userId }, { receiver: userId }] });
      await Notification.deleteMany({ user: userId });
      await Cardio.deleteMany({ userId });
      await Resistance.deleteMany({ userId });
      const user = await User.findByIdAndDelete(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json({ message: "User and all related data deleted successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async getAllPrograms(req, res) {
    try {
      const programs = await WorkoutProgram.find()
        .populate("client", "username email")
        .populate("trainer", "username email")
        .sort({ dateAssigned: -1 });
      res.json(programs);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async deleteProgram(req, res) {
    try {
      const { programId } = req.params;
      const program = await WorkoutProgram.findByIdAndDelete(programId);
      if (!program) {
        return res.status(404).json({ message: "Program not found" });
      }
      res.json({ message: "Workout program deleted successfully" });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async getUserActivities(req, res) {
    try {
      const { userId } = req.params;
      const cardio = await Cardio.find({ userId }).sort({ date: -1 }).limit(10);
      const resistance = await Resistance.find({ userId }).sort({ date: -1 }).limit(10);
      const nutrition = await Nutrition.find({ userId }).sort({ date: -1 }).limit(10);
      res.json({ cardio, resistance, nutrition });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async getAllTransactions(req, res) {
    try {
      const transactions = await Transaction.find()
        .populate("user", "username email")
        .populate("trainer", "username email")
        .sort({ date: -1 });
      res.json(transactions);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async updateTransactionStatus(req, res) {
    try {
      const { transactionId } = req.params;
      const { status } = req.body;
      const transaction = await Transaction.findByIdAndUpdate(
        transactionId,
        { status },
        { new: true }
      ).populate("user", "username email").populate("trainer", "username email");
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      res.json(transaction);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async getAdminStats(req, res) {
    try {
      const totalUsers = await User.countDocuments({ role: "user" });
      const totalTrainers = await User.countDocuments({ role: "trainer" });
      const pendingTrainers = await User.countDocuments({ role: "trainer", status: "pending_approval" });
      const totalAdmins = await User.countDocuments({ role: "admin" });
      const totalPrograms = await WorkoutProgram.countDocuments();
      const transactions = await Transaction.find();
      const totalVolume = transactions.reduce((acc, t) => acc + (t.status !== 'refunded' ? t.amount : 0), 0);
      const refundedVolume = transactions.reduce((acc, t) => acc + (t.status === 'refunded' ? t.amount : 0), 0);
      const totalCount = transactions.length;
      const disputedCount = transactions.filter(t => t.status === 'disputed').length;
      const heldCount = transactions.filter(t => t.status === 'held').length;
      const releasedCount = transactions.filter(t => t.status === 'released').length;
      const totalCardio = await Cardio.countDocuments();
      const totalResistance = await Resistance.countDocuments();
      const totalNutrition = await Nutrition.countDocuments();
      const pendingWithdrawals = await Withdrawal.countDocuments({ status: "pending" });
      const openDisputes = await Dispute.countDocuments({ status: { $in: ["open", "investigating"] } });

      res.json({
        users: { totalUsers, totalTrainers, pendingTrainers, totalAdmins },
        programs: { totalPrograms },
        payments: { totalVolume, refundedVolume, totalCount, disputedCount, heldCount, releasedCount },
        activities: { totalCardio, totalResistance, totalNutrition },
        pendingWithdrawals,
        openDisputes
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async getAllTrainerAssignments(req, res) {
    try {
      const { UserProfile } = require("../models");
      const assignments = await UserProfile.find({ assignedTrainer: { $ne: null } })
        .populate("user", "username email")
        .populate("assignedTrainer", "username email");
      res.json(assignments);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async approveTrainerAssignment(req, res) {
    try {
      const { profileId } = req.params;
      const { UserProfile } = require("../models");
      const profile = await UserProfile.findByIdAndUpdate(
        profileId,
        { assignedTrainerStatus: "approved" },
        { new: true }
      ).populate("user", "username email").populate("assignedTrainer", "username email");
      if (!profile) {
        return res.status(404).json({ message: "Assignment profile not found" });
      }
      res.json(profile);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async rejectTrainerAssignment(req, res) {
    try {
      const { profileId } = req.params;
      const { UserProfile } = require("../models");
      const profile = await UserProfile.findByIdAndUpdate(
        profileId,
        { assignedTrainerStatus: "rejected" },
        { new: true }
      ).populate("user", "username email").populate("assignedTrainer", "username email");
      if (!profile) {
        return res.status(404).json({ message: "Assignment profile not found" });
      }
      res.json(profile);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  }
};
