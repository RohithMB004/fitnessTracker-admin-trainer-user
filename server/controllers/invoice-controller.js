const { Invoice } = require("../models");

module.exports = {
  async getUserInvoices(req, res) {
    try {
      const invoices = await Invoice.find({ user: req.user._id })
        .populate("trainer", "username email")
        .populate("transaction")
        .sort({ date: -1 });
      res.json(invoices);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  async getTrainerInvoices(req, res) {
    try {
      const invoices = await Invoice.find({ trainer: req.user._id })
        .populate("user", "username email")
        .populate("transaction")
        .sort({ date: -1 });
      res.json(invoices);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
};
