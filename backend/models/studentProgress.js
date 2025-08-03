const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lesson_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Lesson',
    required: true
  },
  completed_at: {
    type: Date,
    default: null
  },
  status: {
    type: String,
    enum: ['completed', 'in_progress'],
    default: 'in_progress'
  },
  points: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model('Student_Progress', progressSchema);
