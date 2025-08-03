const mongoose = require('mongoose');

const questSubmissionSchema = new mongoose.Schema({
  quest_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quest',
    required: true
  },
  student_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  first_name: {
    type: String,
    default: ''
  },
  last_name: {
    type: String,
    default: ''
  },
  filename: {
    type: String,
    required: true
  },
  submitted_at: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  points_awarded: {
    type: Number,
    default: 0
  }
});

module.exports = mongoose.model('Quest_Submission', questSubmissionSchema);

