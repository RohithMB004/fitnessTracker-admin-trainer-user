const { Schema, model } = require("mongoose");

const WorkoutProgramSchema = new Schema({
  trainer: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  client: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  instructions: {
    type: String,
    required: true
  },
  dateAssigned: {
    type: Date,
    default: Date.now
  }
});

const WorkoutProgram = model("WorkoutProgram", WorkoutProgramSchema);

module.exports = WorkoutProgram;
