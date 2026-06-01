const { Schema, model } = require("mongoose");

const TransactionSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  trainer: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ["pending", "held", "released", "refunded", "disputed"],
    default: "held"
  },
  invoiceNumber: {
    type: String
  },
  stripeSessionId: {
    type: String
  },
  escrowUntil: {
    type: Date
  },
  releaseDate: {
    type: Date
  },
  date: {
    type: Date,
    default: Date.now
  }
});

const Transaction = model("Transaction", TransactionSchema);
module.exports = Transaction;
