// models/Lesson.model.js
const mongoose = require('mongoose');

const LessonSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  category: {
    type: String,
    default: 'Uncategorized',
  },
  image: {
    type: String, // image URL or Cloudinary ID
    default: null,
  },
  uploaded_by: {
    type: String, // or mongoose.Schema.Types.ObjectId if linking to user
    required: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model('Lesson', LessonSchema);
