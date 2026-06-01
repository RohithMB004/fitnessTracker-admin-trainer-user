const { Schema, model } = require("mongoose");

const InvoiceSchema = new Schema({
  invoiceNumber: {
    type: String,
    required: true,
    unique: true
  },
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
  transaction: {
    type: Schema.Types.ObjectId,
    ref: "Transaction",
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ["paid", "pending", "refunded"],
    default: "paid"
  },
  date: {
    type: Date,
    default: Date.now
  }
});

const Invoice = model("Invoice", InvoiceSchema);
module.exports = Invoice;
