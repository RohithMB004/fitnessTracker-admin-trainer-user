const { User, WorkoutProgram, TrainerProfile, Appointment } = require("../models");

module.exports = {
  async getClients(req, res) {
    try {
      const trainerProfile = await TrainerProfile.findOne({ user: req.user._id })
        .populate({
          path: 'clients',
          select: '-__v -password',
          populate: {
            path: 'userProfile'
          }
        });
      if (!trainerProfile) {
        return res.status(404).json({ message: "Trainer profile not found" });
      }
      res.json(trainerProfile.clients);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async createProgram(req, res) {
    try {
      const { clientId, title, description, instructions } = req.body;
      const program = await WorkoutProgram.create({
        trainer: req.user._id,
        client: clientId,
        title,
        description,
        instructions
      });
      res.json(program);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async getPrograms(req, res) {
    try {
      const programs = await WorkoutProgram.find({ trainer: req.user._id })
        .populate("client", "username email");
      res.json(programs);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async getAppointments(req, res) {
    try {
      const appointments = await Appointment.find({ trainer: req.user._id })
        .populate("user", "username email");
      res.json(appointments);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  },

  async updateAppointmentStatus(req, res) {
    try {
      const { appointmentId } = req.params;
      const { status } = req.body;

      const appointment = await Appointment.findOneAndUpdate(
        { _id: appointmentId, trainer: req.user._id },
        { status },
        { new: true }
      ).populate("user", "username email");

      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }

      if (status === "confirmed") {
        await TrainerProfile.findOneAndUpdate(
          { user: req.user._id },
          { $addToSet: { clients: appointment.user._id } }
        );
      }

      if (status === "completed") {
        const { Transaction, Earnings } = require("../models");
        const transactions = await Transaction.find({
          user: appointment.user._id,
          trainer: req.user._id,
          status: "held"
        });
        for (const txn of transactions) {
          txn.status = "released";
          txn.releaseDate = new Date();
          await txn.save();
          await Earnings.findOneAndUpdate(
            { transaction: txn._id },
            { status: "released" }
          );
        }
      }

      res.json(appointment);
    } catch (err) {
      console.error(err);
      res.status(500).json({ message: err.message || "Server error" });
    }
  }
};
