// models/DiscussionForum.js
const mongoose = require('mongoose');

const replySchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: String,
  role: {
    type: String,
    enum: ['student', 'teacher', 'admin'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
}, { _id: true });

const discussionForumSchema = new mongoose.Schema({
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: String,
  role: {
    type: String,
    enum: ['student', 'teacher', 'admin'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  replies: [replySchema]
});

// 👇 Forces collection name to 'discussion_forum'
module.exports = mongoose.model('Discussion_Forum', discussionForumSchema, 'discussion_forum');
