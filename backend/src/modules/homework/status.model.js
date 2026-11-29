const mongoose = require('mongoose');

const statusSchema = new mongoose.Schema(
  {
    homeworkId: { type: mongoose.Schema.Types.ObjectId, ref: 'Homework', required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// one record per student per homework
statusSchema.index({ homeworkId: 1, studentId: 1 }, { unique: true });

module.exports = mongoose.model('HomeworkStatus', statusSchema);