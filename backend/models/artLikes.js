// models/artLike.js
const mongoose = require('mongoose');

const artLikeSchema = new mongoose.Schema({
  artId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Art_Gallery',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

// Prevent duplicate likes
artLikeSchema.index({ artId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('Art_Like', artLikeSchema);
