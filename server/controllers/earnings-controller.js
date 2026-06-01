const { Earnings, Withdrawal } = require("../models");

module.exports = {
  async getEarnings(req, res) {
    try {
      const earnings = await Earnings.find({ trainer: req.user._id })
        .populate("transaction")
        .sort({ date: -1 });
      const totalEarned = earnings.reduce((sum, e) => sum + (e.status === "released" ? e.amount : 0), 0);
      const pendingAmount = earnings.reduce((sum, e) => sum + (e.status === "pending" ? e.amount : 0), 0);
      res.json({ earnings, totalEarned, pendingAmount });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async requestWithdrawal(req, res) {
    try {
      const { amount } = req.body;
      const earnings = await Earnings.find({ trainer: req.user._id, status: "released" });
      const totalAvailable = earnings.reduce((sum, e) => sum + e.amount, 0);
      if (amount > totalAvailable) {
        return res.status(400).json({ message: "Insufficient balance" });
      }
      const withdrawal = await Withdrawal.create({
        trainer: req.user._id,
        amount
      });
      res.json(withdrawal);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async getWithdrawals(req, res) {
    try {
      const withdrawals = await Withdrawal.find({ trainer: req.user._id }).sort({ requestedDate: -1 });
      res.json(withdrawals);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async getAllWithdrawals(req, res) {
    try {
      const withdrawals = await Withdrawal.find()
        .populate("trainer", "username email")
        .sort({ requestedDate: -1 });
      res.json(withdrawals);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async updateWithdrawalStatus(req, res) {
    try {
      const { withdrawalId } = req.params;
      const { status, adminNotes } = req.body;
      const update = { status };
      if (adminNotes) update.adminNotes = adminNotes;
      if (status === "processed" || status === "approved") {
        update.processedDate = new Date();
      }
      const withdrawal = await Withdrawal.findByIdAndUpdate(
        withdrawalId,
        update,
        { new: true }
      ).populate("trainer", "username email");
      if (!withdrawal) {
        return res.status(404).json({ message: "Withdrawal not found" });
      }
      res.json(withdrawal);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
};
