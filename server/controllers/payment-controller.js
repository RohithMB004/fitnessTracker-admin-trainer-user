const { Transaction, Invoice, Earnings, TrainerProfile, UserProfile } = require("../models");

let invoiceCounter = 1;

const generateInvoiceNumber = () => {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "");
  const num = String(invoiceCounter++).padStart(4, "0");
  return `INV-${dateStr}-${num}`;
};

module.exports = {
  async checkout(req, res) {
    try {
      const { trainerId, amount } = req.body;

      const sessionId = "mock_session_" + Math.random().toString(36).substring(7);

      const escrowUntil = new Date();
      escrowUntil.setDate(escrowUntil.getDate() + 30);

      const transaction = await Transaction.create({
        user: req.user._id,
        trainer: trainerId,
        amount,
        status: "held",
        stripeSessionId: sessionId,
        escrowUntil
      });

      const invoiceNumber = generateInvoiceNumber();
      transaction.invoiceNumber = invoiceNumber;
      await transaction.save();

      await Invoice.create({
        invoiceNumber,
        user: req.user._id,
        trainer: trainerId,
        transaction: transaction._id,
        amount,
        status: "paid"
      });

      await Earnings.create({
        trainer: trainerId,
        amount,
        source: "appointment",
        transaction: transaction._id,
        status: "pending"
      });

      await UserProfile.findOneAndUpdate(
        { user: req.user._id },
        { assignedTrainer: trainerId, assignedTrainerStatus: "pending" },
        { new: true, upsert: true }
      );

      await TrainerProfile.findOneAndUpdate(
        { user: trainerId },
        { $addToSet: { clients: req.user._id } },
        { new: true, upsert: true }
      );

      res.json({ message: "Payment held in escrow", transaction, invoiceNumber });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async releaseEscrow(req, res) {
    try {
      const { transactionId } = req.params;
      const transaction = await Transaction.findById(transactionId);
      if (!transaction) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      if (transaction.status !== "held") {
        return res.status(400).json({ message: "Transaction is not in escrow" });
      }
      transaction.status = "released";
      transaction.releaseDate = new Date();
      await transaction.save();

      await Earnings.findOneAndUpdate(
        { transaction: transaction._id },
        { status: "released" }
      );

      await Invoice.findOneAndUpdate(
        { transaction: transaction._id },
        { status: "paid" }
      );

      res.json({ message: "Payment released", transaction });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async getTransactions(req, res) {
    try {
      const transactions = await Transaction.find({
        $or: [{ user: req.user._id }, { trainer: req.user._id }]
      })
      .populate("user", "username email")
      .populate("trainer", "username email")
      .sort({ date: -1 });
      res.json(transactions);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
};
