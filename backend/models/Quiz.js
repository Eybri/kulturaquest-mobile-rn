const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true
  },
  choices: {
    type: [String],
    validate: [(val) => val.length >= 2, 'At least two choices required']
  },
  answer: {
    type: String,
    required: true
  }
}, { _id: false });

const quizSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: false
  },
  category: {
    type: String,
    enum: ['modern', 'classical', 'contemporary'], // update as needed
    required: true
  },
  questions: {
    type: [questionSchema],
    required: true,
    validate: [(val) => val.length > 0, 'At least one question required']
  },
  uploaded_by: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User', // assuming you have a User model
    required: true
  },
  created_at: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Quiz', quizSchema);
