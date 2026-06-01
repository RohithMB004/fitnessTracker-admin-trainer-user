const { Schema, model } = require("mongoose");

const EarningsSchema = new Schema({
  trainer: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  source: {
    type: String,
    enum: ["appointment", "program", "other"],
    default: "appointment"
  },
  transaction: {
    type: Schema.Types.ObjectId,
    ref: "Transaction"
  },
  status: {
    type: String,
    enum: ["pending", "released", "refunded"],
    default: "pending"
  },
  date: {
    type: Date,
    default: Date.now
  }
});

const Earnings = model("Earnings", EarningsSchema);
module.exports = Earnings;
