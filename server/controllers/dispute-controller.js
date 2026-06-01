const { Dispute } = require("../models");

module.exports = {
  async fileDispute(req, res) {
    try {
      const { transactionId, trainerId, reason, description } = req.body;
      const existing = await Dispute.findOne({ transaction: transactionId, user: req.user._id });
      if (existing) {
        return res.status(400).json({ message: "A dispute already exists for this transaction" });
      }
      const dispute = await Dispute.create({
        user: req.user._id,
        transaction: transactionId,
        trainer: trainerId,
        reason,
        description
      });
      res.json(dispute);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async getUserDisputes(req, res) {
    try {
      const disputes = await Dispute.find({ user: req.user._id })
        .populate("transaction")
        .populate("trainer", "username email")
        .sort({ createdAt: -1 });
      res.json(disputes);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async getAllDisputes(req, res) {
    try {
      const disputes = await Dispute.find()
        .populate("user", "username email")
        .populate("trainer", "username email")
        .populate("transaction")
        .populate("resolvedBy", "username email")
        .sort({ createdAt: -1 });
      res.json(disputes);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async updateDisputeStatus(req, res) {
    try {
      const { disputeId } = req.params;
      const { status, resolution } = req.body;
      const update = { status };
      if (resolution) update.resolution = resolution;
      if (status === "resolved" || status === "closed") {
        update.resolvedBy = req.user._id;
        update.resolvedAt = new Date();
      }
      const dispute = await Dispute.findByIdAndUpdate(disputeId, update, { new: true })
        .populate("user", "username email")
        .populate("trainer", "username email")
        .populate("transaction");
      if (!dispute) {
        return res.status(404).json({ message: "Dispute not found" });
      }
      res.json(dispute);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
};
