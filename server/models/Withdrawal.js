const { Schema, model } = require("mongoose");

const WithdrawalSchema = new Schema({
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
    enum: ["pending", "approved", "processed", "rejected"],
    default: "pending"
  },
  adminNotes: {
    type: String
  },
  requestedDate: {
    type: Date,
    default: Date.now
  },
  processedDate: {
    type: Date
  }
});

const Withdrawal = model("Withdrawal", WithdrawalSchema);
module.exports = Withdrawal;
