// models/QuizResult.js
const mongoose = require('mongoose');

const QuizResultSchema = new mongoose.Schema(
  {
    quiz_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: true,
    },

    // plain e‑mail string, per your teammate’s choice
    student_email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      match: [
        // basic RFC‑5322 e‑mail regex
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please fill a valid email address',
      ],
    },

    // answers payload — keep it flexible
    answers: {
      type: mongoose.Schema.Types.Mixed, // store any JSON shape
      default: {},
    },

    // scoring summary
    score: {
      type: Number,
      required: true,
      min: 0,
    },
    total: {
      type: Number,
      required: true,
      min: 1,
    },

    submitted_at: {
      type: Date,
      default: Date.now,
    },
  },
  { collection: 'quiz_results' } // optional: explicit collection name
);

module.exports = mongoose.model('Quiz_Result', QuizResultSchema);
