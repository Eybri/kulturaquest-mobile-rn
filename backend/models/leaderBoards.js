const mongoose = require('mongoose');
const { Schema } = mongoose;

const RecentActivitiesSchema = new Schema({
  date: {
    type: String, // or use Date if needed
    required: true,
  },
  awarded: {
    type: Boolean,
    default: false,
  },
  awarded_users: [
    {
      type: Schema.Types.ObjectId,
      ref: 'User', // Adjust if your user collection is named differently
    },
  ],
  last_updated: {
    type: Date,
    default: Date.now,
  },
  top_3_ids: [
    {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
  top_3_points: {
    type: Map,
    of: [Number], // A map with keys like "1", "2", "3", each pointing to an array of numbers
    default: {},
  }, 
});

module.exports = mongoose.model('Recent_Activities', RecentActivitiesSchema);
