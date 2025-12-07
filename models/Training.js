const mongoose = require("mongoose");

const trainingSchema = new mongoose.Schema({
  studentName: String,
  studentId: String,
  level: String,
  faculty: String,
  phone: String,
  email: String,
  gender: String,
  startDate: String,
  endDate: String,
  duration: String,
  entity: String,
  trainingType: String,
  location: String,
  hours: Number,
  certificateUrl: String,
  certificateType: String,
  isValid: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Training", trainingSchema);