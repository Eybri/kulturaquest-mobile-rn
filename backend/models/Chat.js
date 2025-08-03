const mongoose = require('mongoose');

const ChatSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  chatType: {
    type: String,
    enum: ['artExplanation', 'quizReview', 'trivia'],
    required: true
  },
  userMessage: {
    type: String,
    required: true
  },
  botResponse: {
    type: String,
    required: true
  },
  imageUrl: {
    type: String,
    default: null // Cloudinary URL for uploaded images
  },
  context: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Chat_History'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Chat_History', ChatSchema);