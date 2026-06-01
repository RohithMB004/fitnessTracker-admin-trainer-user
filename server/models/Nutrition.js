const { Schema, model } = require("mongoose");

const NutritionSchema = new Schema({
  user: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  foodItem: {
    type: String,
    required: true
  },
  calories: {
    type: Number,
    required: true
  },
  protein: {
    type: Number
  },
  carbs: {
    type: Number
  },
  fat: {
    type: Number
  },
  date: {
    type: Date,
    default: Date.now
  }
});

const Nutrition = model("Nutrition", NutritionSchema);
module.exports = Nutrition;
