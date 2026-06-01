const { Schema, model } = require("mongoose");

const DisputeSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  transaction: {
    type: Schema.Types.ObjectId,
    ref: "Transaction",
    required: true
  },
  trainer: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  reason: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  status: {
    type: String,
    enum: ["open", "investigating", "resolved", "closed"],
    default: "open"
  },
  resolution: {
    type: String
  },
  resolvedBy: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  resolvedAt: {
    type: Date
  }
});

const Dispute = model("Dispute", DisputeSchema);
module.exports = Dispute;
