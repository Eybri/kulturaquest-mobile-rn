const mongoose = require('mongoose');

const questSchema = new mongoose.Schema({
  teacher_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    maxLength: 100
  },
  description: {
    type: String,
    default: ''
  },
  deadline: {
    type: Date,
    required: true
  },
  duration: {
    type: Number,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'intermediate', 'hard'],
    default: 'easy'
  },
  quest_type: {
    type: String,
    enum: ['individual', 'group'],
    required: true
  },
  max_points: {
    type: Number,
    required: true
  },
  learning_objectives: {
    type: String,
    default: ''
  },
  art_mediums: {
    type: [String],
    default: []
  },
  materials_needed: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    default: ''
  },
  color_palette: {
    type: String,
    default: ''
  },
  reference_images: {
    type: [String],
    default: []
  }
}, {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
});

module.exports = mongoose.model('Quest', questSchema);
