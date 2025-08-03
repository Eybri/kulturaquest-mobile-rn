const mongoose = require('mongoose');

const questParticipationSchema = new mongoose.Schema({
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
  joined_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Quest_Participation', questParticipationSchema);
